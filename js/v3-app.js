/* ═══════════════════════════════════════════════════════════════
   💎 DIAMOND EDITION v3 — Main App
   Galaxy BG · Custom Cursor · Typewriter · Countdown · Wishes ·
   Fortune · Reactions · Share Card · Theme Toggle · Realtime
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ── globals ── */
let currentUserName = '';
let musicPlaying = false;
let currentSong = 0;
const songs = ['bg-music-0','bg-music-1','bg-music-2'];
let _allWishes = [], _currentCat = 'all';
let realtimeChannel = null;
let _reactions = {};

/* ════════════════════════════════════════════
   GALAXY CANVAS
════════════════════════════════════════════ */
(function initGalaxy() {
  const c = document.getElementById('galaxy-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const resize = () => { c.width = innerWidth; c.height = innerHeight; };
  resize(); window.addEventListener('resize', resize);

  // Stars
  const stars = Array.from({length:280}, () => ({
    x: Math.random()*3000, y: Math.random()*2000,
    r: Math.random()*1.6+.2, a:0,
    sp: Math.random()*.004+.001,
    ph: Math.random()*Math.PI*2,
    col: Math.random()>.7?'gold':Math.random()>.5?'rose':'white'
  }));

  // Nebula wisps
  const wisps = Array.from({length:5}, () => ({
    x: Math.random()*innerWidth, y:Math.random()*innerHeight,
    r: 200+Math.random()*300,
    col: ['rgba(126,47,181,','rgba(204,45,86,','rgba(200,168,75,','rgba(16,185,129,'][Math.floor(Math.random()*4)],
    ph: Math.random()*Math.PI*2
  }));

  // Shooting stars
  let shooters = [];
  function spawnShooter() {
    shooters.push({
      x: Math.random()*innerWidth*1.5-innerWidth*.25,
      y: Math.random()*innerHeight*.5,
      vx: 6+Math.random()*8, vy: 3+Math.random()*5,
      life: 1, decay: .015+Math.random()*.01, len: 80+Math.random()*120
    });
  }
  setInterval(spawnShooter, 3500);

  // Petals
  const petalColors=['#a8183a','#cc2d56','#c8a84b','#e2c87a','#f4a0b4','#7e2fb5','#e8607e'];
  class Petal {
    constructor(init=false) { this.reset(init); }
    reset(init=false) {
      this.x=Math.random()*c.width; this.y=init?Math.random()*c.height:-30;
      this.size=5+Math.random()*12; this.vy=.4+Math.random()*1.2; this.vx=(Math.random()-.5)*.8;
      this.rot=Math.random()*360; this.rv=(Math.random()-.5)*2.5;
      this.alpha=.1+Math.random()*.4; this.color=petalColors[Math.floor(Math.random()*petalColors.length)];
      this.wave=Math.random()*Math.PI*2; this.type=Math.floor(Math.random()*3);
    }
    update() { this.y+=this.vy; this.x+=this.vx+Math.sin(this.wave)*.5; this.rot+=this.rv; this.wave+=.02; if(this.y>c.height+50) this.reset(); }
    draw() {
      ctx.save(); ctx.globalAlpha=this.alpha; ctx.translate(this.x,this.y); ctx.rotate(this.rot*Math.PI/180);
      ctx.fillStyle=this.color;
      if(this.type===0) { const s=this.size*.55; ctx.beginPath(); ctx.moveTo(0,-s*.3); ctx.bezierCurveTo(s,-s*1.2,s*1.6,s*.4,0,s); ctx.bezierCurveTo(-s*1.6,s*.4,-s,-s*1.2,0,-s*.3); ctx.closePath(); }
      else if(this.type===1) { ctx.beginPath(); ctx.ellipse(0,0,this.size*.3,this.size*.5,0,0,Math.PI*2); }
      else { const s=this.size*.5,n=4; ctx.beginPath(); for(let i=0;i<n*2;i++){const r=i%2===0?s:s*.4;const a=(i*Math.PI)/n-Math.PI/2; i===0?ctx.moveTo(r*Math.cos(a),r*Math.sin(a)):ctx.lineTo(r*Math.cos(a),r*Math.sin(a));} ctx.closePath(); }
      ctx.fill(); ctx.restore();
    }
  }
  const petals = Array.from({length:45}, (_,i)=>new Petal(i<30));

  function frame(t) {
    ctx.clearRect(0,0,c.width,c.height);
    // Nebula
    wisps.forEach(w => {
      const pulse = .04+.04*Math.sin(t*.0004+w.ph);
      const g = ctx.createRadialGradient(w.x,w.y,0,w.x,w.y,w.r);
      g.addColorStop(0,w.col+pulse+')');
      g.addColorStop(1,w.col+'0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(w.x,w.y,w.r,0,Math.PI*2); ctx.fill();
    });
    // Stars
    stars.forEach(s => {
      s.a=.05+.55*Math.abs(Math.sin(t*.001*s.sp*1000+s.ph));
      ctx.beginPath(); ctx.arc(s.x%c.width,s.y%c.height,s.r,0,Math.PI*2);
      const ca=s.col==='gold'?`rgba(200,168,75,${s.a})`:s.col==='rose'?`rgba(204,45,86,${s.a*.7})`:`rgba(210,200,240,${s.a*.5})`;
      ctx.fillStyle=ca; ctx.fill();
    });
    // Shooters
    shooters=shooters.filter(s=>s.life>0);
    shooters.forEach(s => {
      const g=ctx.createLinearGradient(s.x,s.y,s.x-s.vx*s.len/s.vx,s.y-s.vy*s.len/s.vx);
      g.addColorStop(0,`rgba(255,255,220,${s.life})`); g.addColorStop(1,'rgba(255,255,220,0)');
      ctx.strokeStyle=g; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x-s.len,s.y-s.len*s.vy/s.vx); ctx.stroke();
      s.x+=s.vx; s.y+=s.vy; s.life-=s.decay;
    });
    // Petals
    petals.forEach(p=>{p.update();p.draw();});
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ════════════════════════════════════════════
   CUSTOM CURSOR
════════════════════════════════════════════ */
// [v4] Custom cursor removed for cleaner UX

/* ════════════════════════════════════════════
   TYPEWRITER
════════════════════════════════════════════ */
const TW_PHRASES = [
  'Những lời chúc từ trái tim 💕',
  'Kính gửi những người phụ nữ tuyệt vời ✨',
  'Lớp 10A4 yêu bạn rất nhiều 🌹',
  'Chúc bạn luôn tỏa sáng như sao ⭐',
  'Ngày đặc biệt dành cho bạn 👑',
];
let twIdx=0,twChar=0,twDel=false,twTimeout;
function typewriterStep(){
  const el=document.getElementById('typewriter-text'); if(!el) return;
  const phrase=TW_PHRASES[twIdx%TW_PHRASES.length];
  if(!twDel){ el.textContent=phrase.slice(0,++twChar); if(twChar>=phrase.length){twDel=true;twTimeout=setTimeout(typewriterStep,2200);return;} }
  else { el.textContent=phrase.slice(0,--twChar); if(twChar<=0){twDel=false;twIdx++;twTimeout=setTimeout(typewriterStep,400);return;} }
  twTimeout=setTimeout(typewriterStep,twDel?40:80);
}
setTimeout(typewriterStep,800);

/* ════════════════════════════════════════════
   COUNTDOWN
════════════════════════════════════════════ */
function updateCountdown(){
  const grid=document.getElementById('cd-grid'); if(!grid) return;
  const target=new Date('2026-03-08T00:00:00+07:00');
  const diff=target-new Date();
  if(diff<=0){ grid.innerHTML='<div style="color:#c8a84b;font-family:Cinzel,serif;font-size:.9rem">🌹 Ngày 8/3 đã đến!</div>'; return; }
  const parts=[
    {n:Math.floor(diff/864e5),l:'Ngày'},
    {n:Math.floor(diff/36e5)%24,l:'Giờ'},
    {n:Math.floor(diff/60e3)%60,l:'Phút'},
    {n:Math.floor(diff/1e3)%60,l:'Giây'},
  ];
  grid.innerHTML=parts.map(p=>`<div class="cd-box"><div class="cd-num">${String(p.n).padStart(2,'0')}</div><div class="cd-unit">${p.l}</div></div>`).join('');
}
updateCountdown(); setInterval(updateCountdown,1000);

/* ════════════════════════════════════════════
   FLOATING HEARTS (entry page)
════════════════════════════════════════════ */
function spawnFloatingHeart(){
  const c=document.querySelector('.entry-cosmos'); if(!c) return;
  const el=document.createElement('div');
  el.style.cssText=`position:fixed;left:${Math.random()*100}vw;bottom:-30px;font-size:${.8+Math.random()*1.2}rem;pointer-events:none;z-index:3;opacity:.5;animation:heartRise ${3+Math.random()*4}s ease forwards;`;
  el.textContent=['🌹','💕','✨','🌸','💫','💖','🦋'][Math.floor(Math.random()*7)];
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),(7)*1000);
}
if(!document.querySelector('#heart-rise-style')){
  const s=document.createElement('style'); s.id='heart-rise-style';
  s.textContent='@keyframes heartRise{0%{opacity:.5;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-100vh) scale(.5)}}';
  document.head.appendChild(s);
}
setInterval(spawnFloatingHeart,1200);

/* ════════════════════════════════════════════
   CONFETTI + FIREWORKS
════════════════════════════════════════════ */
const confCanvas=document.getElementById('confetti-canvas');
const confCtx=confCanvas?confCanvas.getContext('2d'):null;
let confParticles=[];

function launchConfetti(){
  if(!confCanvas||!confCtx) return;
  confCanvas.width=innerWidth; confCanvas.height=innerHeight;
  const colors=['#c8a84b','#e2c87a','#cc2d56','#f4a0b4','#7e2fb5','#fff3cc','#10b981'];
  for(let i=0;i<150;i++) confParticles.push({
    x:Math.random()*innerWidth, y:Math.random()*innerHeight*.3-innerHeight*.2,
    vx:(Math.random()-.5)*12, vy:Math.random()*7+2,
    color:colors[Math.floor(Math.random()*colors.length)],
    w:5+Math.random()*9, h:3+Math.random()*5,
    rot:Math.random()*360, rv:(Math.random()-.5)*14,
    alpha:1, life:.015+Math.random()*.012
  });
  animateConf();
}
function animateConf(){
  if(!confCtx) return;
  confCtx.clearRect(0,0,confCanvas.width,confCanvas.height);
  confParticles=confParticles.filter(p=>p.alpha>0);
  confParticles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy+=.2; p.rot+=p.rv; p.alpha-=p.life;
    confCtx.save(); confCtx.globalAlpha=Math.max(0,p.alpha);
    confCtx.translate(p.x,p.y); confCtx.rotate(p.rot*Math.PI/180);
    confCtx.fillStyle=p.color; confCtx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
    confCtx.restore();
  });
  if(confParticles.length) requestAnimationFrame(animateConf);
}

const fwCanvas=document.getElementById('fireworks-canvas');
const fwCtx=fwCanvas?fwCanvas.getContext('2d'):null;
let fwParticles=[];

function spawnFirework(cx,cy){
  const cols=['#c8a84b','#e2c87a','#cc2d56','#f4a0b4','#fff3cc','#7e2fb5','#10b981'];
  const c=cols[Math.floor(Math.random()*cols.length)];
  for(let i=0;i<60;i++){
    const a=(i/60)*Math.PI*2, sp=2+Math.random()*6;
    fwParticles.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,color:c,alpha:1,life:.018+Math.random()*.01,r:2+Math.random()*2});
  }
}
function multiFireworks(){
  if(!fwCanvas) return;
  fwCanvas.width=innerWidth; fwCanvas.height=innerHeight;
  [[.2,.3],[.8,.3],[.5,.2],[.3,.4],[.7,.4]].forEach(([x,y],i)=>setTimeout(()=>spawnFirework(innerWidth*x,innerHeight*y),i*200));
  animateFW();
}
function animateFW(){
  if(!fwCtx) return;
  fwCtx.clearRect(0,0,fwCanvas.width,fwCanvas.height);
  fwParticles=fwParticles.filter(p=>p.alpha>0);
  fwParticles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy+=.06; p.alpha-=p.life;
    fwCtx.save(); fwCtx.globalAlpha=Math.max(0,p.alpha);
    fwCtx.fillStyle=p.color; fwCtx.beginPath(); fwCtx.arc(p.x,p.y,p.r,0,Math.PI*2); fwCtx.fill();
    fwCtx.restore();
  });
  if(fwParticles.length) requestAnimationFrame(animateFW);
}

/* ════════════════════════════════════════════
   MUSIC PLAYER
════════════════════════════════════════════ */
const trackNames=['Nhạc 8/3 Romantic 🌹','Giai điệu mùa xuân 🌸','Love Symphony 💕'];
function toggleMusic(){
  const el=document.getElementById('bg-music-'+currentSong);
  const dock=document.getElementById('music-dock');
  const playBtn=document.getElementById('mc-play');
  const icon=document.getElementById('sound-btn');
  if(musicPlaying){
    el.pause(); musicPlaying=false;
    if(dock) dock.classList.remove('playing');
    if(playBtn) playBtn.textContent='▶';
    if(icon) icon.textContent='🔇';
  } else {
    el.play().catch(()=>{}); musicPlaying=true;
    if(dock) dock.classList.add('playing');
    if(playBtn) playBtn.textContent='⏸';
    if(icon) icon.textContent='🎵';
    updateTrackName();
  }
}
function nextSong(){
  const prev=document.getElementById('bg-music-'+currentSong);
  if(prev){prev.pause();prev.currentTime=0;}
  currentSong=(currentSong+1)%3;
  if(musicPlaying){const next=document.getElementById('bg-music-'+currentSong);if(next)next.play().catch(()=>{});}
  updateTrackName();
}
function prevSong(){
  const prev=document.getElementById('bg-music-'+currentSong);
  if(prev){prev.pause();prev.currentTime=0;}
  currentSong=(currentSong+2)%3;
  if(musicPlaying){const next=document.getElementById('bg-music-'+currentSong);if(next)next.play().catch(()=>{});}
  updateTrackName();
}
function setVolume(v){
  songs.forEach(id=>{const el=document.getElementById(id);if(el)el.volume=v/100;});
}
function updateTrackName(){
  const el=document.getElementById('music-track-name'); if(el) el.textContent=trackNames[currentSong]||'Nhạc 8/3';
}

/* ════════════════════════════════════════════
   THEME TOGGLE
════════════════════════════════════════════ */
function toggleTheme(){
  document.body.classList.toggle('light-theme');
  const btn=document.getElementById('theme-toggle');
  if(btn) btn.textContent=document.body.classList.contains('light-theme')?'☀️':'🌙';
  showToast(document.body.classList.contains('light-theme')?'☀️ Giao diện sáng':'🌙 Giao diện tối','✨');
}

/* ════════════════════════════════════════════
   PAGE NAVIGATION
════════════════════════════════════════════ */
function goPage(id){
  document.querySelectorAll('.v3-page').forEach(p=>p.classList.remove('active'));
  const p=document.getElementById(id); if(p) p.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
}

/* ════════════════════════════════════════════
   HANDLE ENTER
════════════════════════════════════════════ */
async function handleEnter(){
  const input=document.getElementById('name-input');
  const err=document.getElementById('entry-err');
  const btn=document.getElementById('btn-enter');
  const name=(input?.value||'').trim();
  if(!name){if(err)err.textContent='✦ Bạn ơi, cho mình biết tên của bạn nhé!';input?.focus();return;}
  if(name.length<2){if(err)err.textContent='✦ Tên cần ít nhất 2 ký tự nhé!';return;}
  if(err) err.textContent='';
  currentUserName=name;
  if(btn){btn.classList.add('loading');btn.disabled=true;}
  launchConfetti();
  setTimeout(()=>multiFireworks(),400);

  // Update display
  const nameEl=document.getElementById('wish-name-display');
  if(nameEl) nameEl.textContent=name;
  setVipBadge(name);

  goPage('page-wish');

  // Reset envelope
  const envScene=document.getElementById('envelope-scene');
  const wishContent=document.getElementById('wish-content');
  const envEl=document.getElementById('v3-env');
  if(envScene){envScene.style.display='block';}
  if(wishContent){wishContent.style.display='none';}
  if(envEl){envEl.classList.remove('opening');}

  await loadWishes();
  setTimeout(()=>drawFortune(),600);
  setTimeout(()=>drawShareCard(),800);
  spawnHeroParticles();

  try { await sb.from('visits').insert({name,page:'main'}); } catch(_){}

  if(btn){btn.classList.remove('loading');btn.disabled=false;}
  loadStatsV3();
  setupRealtime();
  setTimeout(()=>loadPersonalMessages(name),1000);
  loadLeaderboard('overall');
}

function setVipBadge(name){
  const badge=document.getElementById('wh-badge'); if(!badge) return;
  const lower=name.toLowerCase();
  const vipNames=['admin','cô','thầy','giáo'];
  if(vipNames.some(v=>lower.includes(v))){
    badge.textContent='👑 SUPER VIP — Chào mừng!';
    badge.style.background='linear-gradient(135deg,rgba(245,158,11,.3),rgba(245,158,11,.08))';
    badge.style.borderColor='rgba(245,158,11,.5)';
    badge.style.color='#fcd34d';
  } else {
    badge.textContent='💎 Diamond Member';
  }
}

function spawnHeroParticles(){
  const container=document.getElementById('wh-particles'); if(!container) return;
  container.innerHTML='';
  for(let i=0;i<20;i++){
    const el=document.createElement('div');
    const size=4+Math.random()*8;
    el.style.cssText=`position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:${['#c8a84b','#cc2d56','#e8607e','#7e2fb5'][Math.floor(Math.random()*4)]};left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:.4;animation:heroParticle ${2+Math.random()*3}s ease-in-out infinite;animation-delay:${Math.random()*2}s;`;
    container.appendChild(el);
  }
  if(!document.getElementById('hp-style')){
    const s=document.createElement('style'); s.id='hp-style';
    s.textContent='@keyframes heroParticle{0%,100%{transform:translateY(0) scale(1);opacity:.4}50%{transform:translateY(-15px) scale(1.3);opacity:.8}}';
    document.head.appendChild(s);
  }
}

/* ════════════════════════════════════════════
   ENVELOPE OPEN
════════════════════════════════════════════ */
function openEnvelope(){
  const envEl=document.getElementById('v3-env');
  const envScene=document.getElementById('envelope-scene');
  const wishContent=document.getElementById('wish-content');
  if(envEl) envEl.classList.add('opening');
  launchConfetti();
  for(let i=0;i<12;i++) setTimeout(()=>spawnFloatEmoji(['💌','💕','🌹','✨','🌸','💖','👑','🎉'][i%8],innerWidth/2+(Math.random()-.5)*300,innerHeight/2),i*80);
  setTimeout(()=>{
    if(envScene) envScene.style.display='none';
    if(wishContent){
      wishContent.style.display='block';
      wishContent.style.animation='none'; void wishContent.offsetWidth;
      wishContent.style.animation='fadeInUp .8s cubic-bezier(.22,1,.36,1) both';
    }
    multiFireworks();
    attachCursorHover();
  },900);
}

function spawnFloatEmoji(emoji,x,y){
  const el=document.createElement('div');
  el.style.cssText=`position:fixed;left:${x}px;top:${y}px;font-size:1.8rem;pointer-events:none;z-index:9999;animation:reactFloat 1.8s ease forwards;`;
  el.textContent=emoji; document.body.appendChild(el); setTimeout(()=>el.remove(),1900);
}
if(!document.getElementById('fade-in-up-style')){
  const s=document.createElement('style'); s.id='fade-in-up-style';
  s.textContent='@keyframes fadeInUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}';
  document.head.appendChild(s);
}

/* ════════════════════════════════════════════
   LOAD WISHES
════════════════════════════════════════════ */
const FALLBACK_WISHES = [
  {id:1,author:'Các bạn nam 10A4',content:'Chúc bạn luôn tỏa sáng như những vì sao trên bầu trời đêm — rực rỡ, lung linh và không bao giờ tắt. Ngày 8/3 thật đặc biệt vì có bạn! 🌟',status:'active',category:'special',color_theme:'rose',likes:12,views:45,is_pinned:true,created_at:null},
  {id:2,author:'Nhóm bạn thân 10A4',content:'Bạn không chỉ xinh đẹp bên ngoài mà còn có một trái tim vàng. Chúc bạn mãi hạnh phúc, luôn mỉm cười và được yêu thương mỗi ngày nhé! 💕',status:'active',category:'general',color_theme:'pink',likes:8,views:32,is_pinned:false,created_at:null},
  {id:3,author:'Cả lớp 10A4',content:'Ngày 8/3 là ngày của những người phụ nữ tuyệt vời — và bạn chắc chắn là một trong số đó! Chúc bạn mọi điều tốt đẹp nhất. 🌹',status:'active',category:'general',color_theme:'gold',likes:15,views:60,is_pinned:false,created_at:null},
  {id:4,author:'Tập thể 10A4',content:'Cảm ơn bạn đã làm cho lớp 10A4 thêm sinh động và ý nghĩa hơn. Chúc bạn luôn vui vẻ, tự tin và tỏa sáng mỗi ngày! ✨',status:'active',category:'vip',color_theme:'violet',likes:20,views:75,is_pinned:true,created_at:null},
  {id:5,author:'Các bạn nam 10A4',content:'Mỗi nụ cười của bạn là nguồn năng lượng tích cực cho cả lớp. Chúc bạn một ngày 8/3 tràn đầy yêu thương và hạnh phúc! 🌸',status:'active',category:'general',color_theme:'rose',likes:6,views:28,is_pinned:false,created_at:null},
  {id:6,author:'Nhóm bạn 10A4',content:'✨ Đây là lời chúc bí mật chỉ dành riêng cho bạn. Bạn là người đặc biệt và quý giá nhất trong mắt chúng mình. Luôn yêu quý bạn! 💎',status:'active',category:'secret',color_theme:'emerald',likes:9,views:18,is_pinned:false,created_at:null},
];

async function loadWishes(){
  const grid=document.getElementById('v3-wishes-grid'); if(!grid) return;
  grid.innerHTML='<div style="grid-column:1/-1;height:200px;background:rgba(10,5,20,.5);border-radius:24px;border:1px solid rgba(200,168,75,.1);"></div>';
  try {
    const {data,error}=await sb.from('wishes').select('*').eq('status','active').order('is_pinned',{ascending:false});
    if(error) throw error;
    _allWishes=(data&&data.length)?data:FALLBACK_WISHES;
  } catch(_){ _allWishes=FALLBACK_WISHES; }
  renderWishes();
  const cats=new Set(_allWishes.map(w=>w.category));
  const fb=document.getElementById('v3-filter-bar');
  if(fb) fb.style.display=cats.size>1?'flex':'none';
}

function filterWishes(cat,btn){
  _currentCat=cat;
  document.querySelectorAll('.v3-filter').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  renderWishes();
}

const THEME_COLORS={
  rose:   ['#cc2d56','#9a1e3e'],
  gold:   ['#c8a84b','#8a6e2a'],
  violet: ['#7e2fb5','#5a1a8a'],
  pink:   ['#e8607e','#c84060'],
  emerald:['#10b981','#059669'],
};

function renderWishes(){
  const grid=document.getElementById('v3-wishes-grid'); if(!grid) return;
  const pool=_currentCat==='all'?_allWishes:_allWishes.filter(w=>w.category===_currentCat);
  if(!pool.length){grid.innerHTML='<div class="wc-empty" style="color:rgba(200,168,75,.5);text-align:center;padding:30px;grid-column:1/-1">🌸 Không có lời chúc nào trong danh mục này.</div>';return;}

  const badgeHTML={
    vip:'<span class="wc-badge wc-badge-vip">💎 VIP</span>',
    special:'<span class="wc-badge wc-badge-special">⭐ Đặc biệt</span>',
    secret:'<span class="wc-badge wc-badge-secret">🔮 Bí mật</span>',
    general:'',
  };

  grid.innerHTML=pool.map(w=>{
    const [c1,c2]=THEME_COLORS[w.color_theme||'rose']||THEME_COLORS.rose;
    const timeHtml=w.created_at?`<div class="wc-time">${fmtDate(w.created_at)}</div>`:'';
    const greeting=currentUserName?`<div class="wc-greeting">Kính gửi ${esc(currentUserName)} 🌹</div>`:'';
    return `
      <div class="v3-wish-card" data-id="${w.id}" style="--wc1:${c1};--wc2:${c2}">
        ${(badgeHTML[w.category]||'')}
        ${w.is_pinned?'<span class="wc-pin">📌</span>':''}
        <div class="wc-quote-mark">"</div>
        ${greeting}
        <div class="wc-text">${esc(w.content)}</div>
        <div class="wc-footer">
          <div class="wc-avatar" style="background:linear-gradient(135deg,${c1},${c2})">${w.author.charAt(0).toUpperCase()}</div>
          <div><div class="wc-author">${esc(w.author)}</div>${timeHtml}</div>
        </div>
        <div class="wc-actions">
          <button class="wc-like" onclick="likeWish(this,${w.id})">🤍 ${w.likes||0}</button>
          <span class="wc-views">👁 ${w.views||0}</span>
        </div>
      </div>`;
  }).join('');

  // 3D tilt
  grid.querySelectorAll('.v3-wish-card').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      card.style.transform=`perspective(900px) rotateX(${(py-.5)*-10}deg) rotateY(${(px-.5)*10}deg) translateZ(10px) translateY(-6px)`;
    });
    card.addEventListener('mouseleave',()=>{card.style.transform='';});
  });
  attachCursorHover();
}

async function likeWish(btn,id){
  if(!id) return;
  const name=currentUserName||'Khách';
  const isLiked=btn.classList.contains('liked');
  if(isLiked){
    btn.classList.remove('liked');
    const cur=parseInt(btn.textContent.replace(/[^0-9]/g,''))||0;
    btn.textContent=`🤍 ${Math.max(0,cur-1)}`;
    try{await sb.from('wish_likes').delete().eq('wish_id',id).eq('user_name',name);}catch(_){}
  } else {
    btn.classList.add('liked');
    const cur=parseInt(btn.textContent.replace(/[^0-9]/g,''))||0;
    btn.textContent=`❤️ ${cur+1}`;
    try{await sb.from('wish_likes').insert({wish_id:id,user_name:name});}catch(_){}
    const r=btn.getBoundingClientRect();
    for(let i=0;i<8;i++){const s=document.createElement('div');s.style.cssText=`position:fixed;left:${r.left+r.width/2+(Math.random()-.5)*60}px;top:${r.top-10}px;font-size:.9rem;pointer-events:none;z-index:9999;animation:reactFloat 1.4s ease forwards;`;s.textContent=['❤️','🌹','✨','💕','🌸'][i%5];document.body.appendChild(s);setTimeout(()=>s.remove(),1500);}
  }
}

/* ════════════════════════════════════════════
   FORTUNE
════════════════════════════════════════════ */
const FORTUNES=[
  {emoji:'🌹',title:'Ngôi Sao Rực Rỡ',text:'Hôm nay bạn tỏa sáng hơn bao giờ hết. Những điều tốt đẹp đang đến!',sign:'★ VẬN MAY ★'},
  {emoji:'💎',title:'Kim Cương Quý Giá',text:'Bạn là người đặc biệt và quý giá. Hôm nay có bất ngờ thú vị đang chờ!',sign:'★ ĐIỀM LÀNH ★'},
  {emoji:'🌸',title:'Hoa Anh Đào',text:'Mọi điều đẹp đẽ đều dành cho bạn. Hãy mỉm cười và đón nhận yêu thương!',sign:'★ PHÚC LỘC ★'},
  {emoji:'✨',title:'Ánh Sao Lung Linh',text:'Sự duyên dáng và thông minh của bạn khiến tất cả ngưỡng mộ!',sign:'★ THĂNG HOA ★'},
  {emoji:'💕',title:'Tình Yêu Vô Hạn',text:'Trái tim bạn đầy yêu thương. Hôm nay là ngày chia sẻ niềm vui!',sign:'★ AN KHANG ★'},
  {emoji:'🌺',title:'Đóa Hoa Rực Rỡ',text:'Bạn đang ở đỉnh cao phong độ. Mọi ước mơ đều trong tầm tay!',sign:'★ THỊNH VƯỢNG ★'},
  {emoji:'👑',title:'Vương Miện Hoàng Gia',text:'Hôm nay bạn là nữ hoàng! Mọi người đều yêu quý và trân trọng bạn!',sign:'★ DIAMOND VIP ★'},
  {emoji:'🦋',title:'Bướm Xinh Bay Cao',text:'Bạn đang bước vào giai đoạn mới tươi đẹp. Hãy tự tin bay cao nhé!',sign:'★ ĐỈNH CAO ★'},
  {emoji:'🌟',title:'Sao Băng Kỳ Diệu',text:'Điều ước của bạn đang thành hiện thực. Tin tưởng vào bản thân nhé!',sign:'★ THẦN KỲ ★'},
  {emoji:'🎀',title:'Nơ Hồng May Mắn',text:'Ngày hôm nay mang đến cho bạn những điều ngọt ngào nhất cuộc đời!',sign:'★ HỒNG VẬN ★'},
];

function drawFortune(){
  const card=document.getElementById('fortune-v3'); if(!card) return;
  const f=FORTUNES[Math.floor(Math.random()*FORTUNES.length)];
  card.innerHTML=`
    <div class="fv3-emoji">${f.emoji}</div>
    <div class="fv3-body">
      <div class="fv3-title">${f.title}</div>
      <div class="fv3-text">${f.text}</div>
      <div class="fv3-sign">${f.sign}</div>
    </div>`;
  card.style.animation='none'; void card.offsetWidth;
  card.style.animation='fadeInUp .6s cubic-bezier(.22,1,.36,1) both';
}

/* ════════════════════════════════════════════
   REACTIONS
════════════════════════════════════════════ */
function sendReaction(emoji){
  _reactions[emoji]=(_reactions[emoji]||0)+1;
  document.querySelectorAll('.rh-btn').forEach(b=>{
    if(b.querySelector('span')?.textContent===emoji){b.classList.add('reacted');setTimeout(()=>b.classList.remove('reacted'),600);}
  });
  const fr=document.getElementById('float-reactions');
  if(fr){const el=document.createElement('div');el.className='float-react-item';el.textContent=emoji;el.style.animationDuration=(2+Math.random())+'s';el.style.left=(20+Math.random()*40)+'px';fr.appendChild(el);setTimeout(()=>el.remove(),3500);}
  const total=Object.values(_reactions).reduce((a,b)=>a+b,0);
  const top=Object.entries(_reactions).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const el=document.getElementById('rh-total');
  if(el) el.textContent=`${total} phản ứng · ${top.map(([e,n])=>e+' ×'+n).join('  ')}`;
  broadcastReaction(emoji);
  launchConfetti();
  showToast(emoji+' Cảm ơn bạn! 💕',emoji);
  try{sb.from('reactions').insert({emoji,user_name:currentUserName||null});}catch(_){}
}

/* ════════════════════════════════════════════
   SHARE CARD (canvas preview)
════════════════════════════════════════════ */
function drawShareCard(){
  const canvas=document.getElementById('card-preview-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  canvas.width=400; canvas.height=250;
  const g=ctx.createLinearGradient(0,0,400,250);
  g.addColorStop(0,'#04010d'); g.addColorStop(.5,'#1a0828'); g.addColorStop(1,'#0a0415');
  ctx.fillStyle=g; ctx.fillRect(0,0,400,250);
  // Border
  ctx.strokeStyle='rgba(200,168,75,.5)'; ctx.lineWidth=2;
  ctx.strokeRect(10,10,380,230);
  ctx.strokeStyle='rgba(200,168,75,.15)'; ctx.lineWidth=1;
  ctx.strokeRect(16,16,368,218);
  // Stars decoration
  for(let i=0;i<40;i++){ctx.beginPath();ctx.arc(Math.random()*400,Math.random()*250,Math.random()*1.2+.3,0,Math.PI*2);ctx.fillStyle=`rgba(200,168,75,${Math.random()*.4+.1})`;ctx.fill();}
  // Main text
  ctx.fillStyle='#e2c87a'; ctx.font='bold 56px serif'; ctx.textAlign='center'; ctx.fillText('🌹 8/3 🌹',200,76);
  ctx.fillStyle='#f5e9b8'; ctx.font='600 26px serif'; ctx.fillText('Chúc Mừng Ngày Quốc Tế Phụ Nữ!',200,118);
  ctx.fillStyle='rgba(200,168,75,.6)'; ctx.font='500 16px sans-serif'; ctx.fillText('Lớp 10A4 · 2026 · Diamond Edition',200,148);
  if(currentUserName){ctx.fillStyle='#e8607e';ctx.font='italic 20px serif';ctx.fillText('Kính gửi: '+currentUserName+' 💕',200,178);}
  ctx.fillStyle='rgba(126,47,181,.6)'; ctx.font='24px serif'; ctx.fillText('✦ ✦ ✦ ✦ ✦ ✦ ✦ ✦',200,210);
  ctx.fillStyle='rgba(200,168,75,.35)'; ctx.font='12px sans-serif'; ctx.fillText('💎 Diamond Edition v3 · lop10a4.site',200,238);
}

function downloadCard(){
  drawShareCard();
  const canvas=document.getElementById('card-preview-canvas'); if(!canvas) return;
  const a=document.createElement('a'); a.download='thiep-8-3-diamond-v3.png'; a.href=canvas.toDataURL(); a.click();
  showToast('💾 Đã lưu thiệp Diamond! 🌹','💾');
}
function copyLink(){navigator.clipboard.writeText(location.href).then(()=>showToast('✅ Đã sao chép link!','📋')).catch(()=>showToast('📋 '+location.href,'📋'));}
function shareFb(){window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(location.href),'_blank');}
function shareTwitter(){window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent('🌹 Chúc Mừng 8/3! Lớp 10A4 gửi lời yêu thương! 💕')+'&url='+encodeURIComponent(location.href),'_blank');}
function shareZalo(){window.open('https://zalo.me/share?url='+encodeURIComponent(location.href),'_blank');showToast('🟦 Chia sẻ qua Zalo!','🟦');}

/* ════════════════════════════════════════════
   SLIDING PANELS
════════════════════════════════════════════ */
function openPanel(id){
  closeAllPanels();
  const p=document.getElementById(id); if(!p) return;
  p.classList.add('open');
  const bd=document.getElementById('panel-backdrop'); if(bd){bd.classList.add('open');}
  if(id==='panel-leaderboard') loadLeaderboard('overall');
}
function closePanel(id){const p=document.getElementById(id);if(p)p.classList.remove('open');const bd=document.getElementById('panel-backdrop');if(bd)bd.classList.remove('open');}
function closeAllPanels(){document.querySelectorAll('.slide-panel').forEach(p=>p.classList.remove('open'));const bd=document.getElementById('panel-backdrop');if(bd)bd.classList.remove('open');}

/* ════════════════════════════════════════════
   LEADERBOARD
════════════════════════════════════════════ */
let _currentLbTab='overall';
function switchLbTab(type,btn){
  _currentLbTab=type;
  document.querySelectorAll('.sp-tab').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  loadLeaderboard(type);
}

async function loadLeaderboard(type='overall'){
  const el=document.getElementById('lb-v3-list')||document.getElementById('lb-list');
  if(!el) return;
  el.innerHTML='<div class="lb-loading">⏳ Đang tải...</div>';
  try {
    let q=sb.from('game_scores').select('user_name,game_type,score').eq('completed',true).order('score',{ascending:false}).limit(15);
    if(type&&type!=='overall') q=q.eq('game_type',type);
    const {data}=await q;
    if(!data||!data.length){el.innerHTML='<div class="lb-empty">Chưa có điểm nào. Hãy chơi đầu tiên! 🎮</div>';return;}
    const medals=['🥇','🥈','🥉'];
    const gameIcon={quiz:'🧠',spin:'🎡',scratch:'🎰',flower:'🌸',memory:'🃏',typing:'⌨️',piano:'🎹',draw:'🎨'};
    el.innerHTML=data.map((r,i)=>`
      <div class="lb-v3-row">
        <span class="lb-v3-rank">${medals[i]||i+1}</span>
        <span class="lb-v3-name">${esc(r.user_name)}</span>
        <span class="lb-v3-game">${gameIcon[r.game_type]||'🎮'}</span>
        <span class="lb-v3-score">${r.score}pt</span>
      </div>`).join('');
  } catch(_){el.innerHTML='<div class="lb-empty">Kết nối Supabase để xem bảng xếp hạng!</div>';}
}

/* ════════════════════════════════════════════
   STATS v3
════════════════════════════════════════════ */
async function loadStatsV3(){
  try {
    const [wRes,vRes,gRes]=await Promise.all([
      sb.from('wishes').select('id,likes',{count:'exact'}).eq('status','active'),
      sb.from('visits').select('id',{count:'exact'}),
      sb.from('game_scores').select('id',{count:'exact'}),
    ]);
    if(wRes.count!=null){document.getElementById('stat-wishes').textContent=wRes.count;const tl=(wRes.data||[]).reduce((s,r)=>s+(r.likes||0),0);document.getElementById('stat-likes').textContent=tl;}
    if(vRes.count!=null) document.getElementById('stat-visits').textContent=vRes.count;
    if(gRes.count!=null) document.getElementById('stat-games').textContent=gRes.count;
  } catch(_){}
}

/* ════════════════════════════════════════════
   PERSONAL MESSAGES
════════════════════════════════════════════ */
async function loadPersonalMessages(name){
  try {
    const {data}=await sb.from('messages').select('*')
      .or(`to_name.eq.${name},to_name.eq.all`)
      .lte('scheduled_at',new Date().toISOString())
      .order('priority',{ascending:false}).limit(3);
    if(!data||!data.length) return;
    const section=document.getElementById('personal-section');
    const msgs=document.getElementById('personal-msgs');
    if(!section||!msgs) return;
    const icons={vip:'👑',high:'⭐',normal:'💌'};
    msgs.innerHTML=data.map(m=>`
      <div class="pm-v3 pm-v3-${m.priority}">
        <div class="pm-v3-header">${icons[m.priority]||'💌'} Từ: ${esc(m.from_name)} ${m.subject?`· <em>${esc(m.subject)}</em>`:''}
        </div>
        <div class="pm-v3-content">${esc(m.content)}</div>
      </div>`).join('');
    section.style.display='block';
    try{const ids=data.map(m=>m.id);await sb.from('messages').update({is_read:true}).in('id',ids);}catch(_){}
  } catch(_){}
}

/* ════════════════════════════════════════════
   REALTIME
════════════════════════════════════════════ */
function setupRealtime(){
  try {
    if(realtimeChannel) sb.removeChannel(realtimeChannel);
    realtimeChannel=sb.channel('diamond-v3-room')
      .on('broadcast',{event:'reaction'},({payload})=>showRealtimeFeed(payload.emoji,payload.name))
      .subscribe();
  } catch(_){}
}

function broadcastReaction(emoji){
  if(!realtimeChannel) return;
  try{realtimeChannel.send({type:'broadcast',event:'reaction',payload:{emoji,name:currentUserName||'Bạn'}});}catch(_){}
}

function showRealtimeFeed(emoji,name){
  const feed=document.getElementById('rh-live-feed'); if(!feed) return;
  const el=document.createElement('div'); el.className='rh-feed-item';
  el.innerHTML=`<span class="rh-feed-emoji">${emoji}</span><span class="rh-feed-name">${esc(name||'Bạn')} vừa gửi</span>`;
  feed.prepend(el);
  if(feed.children.length>5) feed.lastElementChild?.remove();
  setTimeout(()=>el.remove(),5000);
}

/* ════════════════════════════════════════════
   MODAL SYSTEM
════════════════════════════════════════════ */
function openGame(id){
  const modal=document.getElementById(id); if(!modal) return;
  modal.classList.add('open');
  if(id==='game-scratch') initScratch();
  if(id==='game-spin') initSpin();
  if(id==='game-flower') initFlower();
  if(id==='game-quiz') startQuiz();
  if(id==='game-memory') startMemory();
  if(id==='game-piano') initPiano();
  if(id==='game-draw') initDraw();
}
function closeModal(event,overlay){if(event.target===overlay)overlay.classList.remove('open');}
function closeModalById(id){const m=document.getElementById(id);if(m)m.classList.remove('open');}

/* ════════════════════════════════════════════
   TOAST
════════════════════════════════════════════ */
let _toastT;
function showToast(msg,icon='✨'){
  const t=document.getElementById('toast'),ti=document.getElementById('toast-icon'),tx=document.getElementById('toast-text');
  if(!t) return; if(ti)ti.textContent=icon; if(tx)tx.textContent=msg;
  t.classList.add('show'); clearTimeout(_toastT); _toastT=setTimeout(()=>t.classList.remove('show'),3500);
}

/* ════════════════════════════════════════════
   SAVE GAME SCORE
════════════════════════════════════════════ */
async function saveGameScore(type,score,completed=true,timeSpent=0){
  const name=currentUserName||'Khách';
  try{await sb.from('game_scores').insert({user_name:name,game_type:type,score,completed,time_spent:timeSpent});loadLeaderboard(_currentLbTab);}catch(_){}
}

/* ════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════ */
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function escHtml(s){return esc(s);}
function fmtDate(iso){if(!iso) return '';return new Date(iso).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});}

/* ════════════════════════════════════════════
   EASTER EGG (Konami Code)
════════════════════════════════════════════ */
let konamiSeq=[];
const KONAMI=[38,38,40,40,37,39,37,39,66,65];
document.addEventListener('keydown',e=>{
  konamiSeq.push(e.keyCode); konamiSeq=konamiSeq.slice(-10);
  if(konamiSeq.join(',')===KONAMI.join(',')){
    for(let i=0;i<10;i++) setTimeout(()=>multiFireworks(),i*250);
    launchConfetti(); showToast('🎆 KONAMI CODE! Diamond Activated! 💎','🎆');
  }
});

/* ════════════════════════════════════════════
   INIT
════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',()=>{
  loadStatsV3();
  setVolume(30);
  // Giftbox click
  const gbox=document.getElementById('giftbox-preview');
  if(gbox) gbox.onclick=()=>{launchConfetti();showToast('🎁 Nhập tên để mở quà nhé!','🎁');document.getElementById('name-input')?.focus();};
  // Input enter
  const inp=document.getElementById('name-input');
  if(inp) inp.addEventListener('keydown',e=>{if(e.key==='Enter') handleEnter();});
});
