/* ═══ ULTRA DIAMOND v4 EXTRAS ═══ */


/* ═══ ULTRA DIAMOND v4 NEW FEATURES ═══ */

/* COLOR THEME SWITCHER */
function setColorTheme(name, dotEl) {
  document.body.classList.remove('theme-ocean','theme-forest','theme-sakura');
  if(name !== 'default') document.body.classList.add('theme-' + name);
  document.querySelectorAll('.theme-dot').forEach(d => d.classList.remove('active'));
  if(dotEl) dotEl.classList.add('active');
  const names = {default:'💎 Diamond', ocean:'🌊 Ocean', forest:'🌿 Forest', sakura:'🌸 Sakura'};
  showToast(names[name] + ' Theme Activated!', '🎨');
}

/* MOOD BOARD */
const MOOD_MSGS = {
  happy:    {t:'Vui vẻ tươi sáng! 😊', txt:'Tâm trạng của bạn hôm nay thật tuyệt! Sự vui vẻ của bạn lan tỏa sang tất cả mọi người. Hãy tiếp tục tỏa sáng nhé! ✨'},
  love:     {t:'Tràn ngập yêu thương! 🥰', txt:'Trái tim bạn đầy ắp tình yêu — thứ quý giá nhất trên đời. Hôm nay là ngày chia sẻ tình cảm với những người bạn yêu quý! 💕'},
  excited:  {t:'Phấn khích rực rỡ! 🤩', txt:'Năng lượng của bạn thật tuyệt vời! Sự phấn khích đó chứng tỏ bạn đang sống hết mình. Hãy tận hưởng khoảnh khắc này! 🌟'},
  grateful: {t:'Biết ơn — điều tuyệt đẹp! 🙏', txt:'Lòng biết ơn là chìa khóa hạnh phúc. Bạn thật đặc biệt vì biết trân trọng những điều nhỏ bé. Mọi người yêu quý bạn rất nhiều! 🌹'},
  blessed:  {t:'Vô cùng may mắn! ✨', txt:'Bạn được sinh ra dưới ngôi sao may mắn! Hôm nay và mỗi ngày đều mang đến cho bạn những điều tốt đẹp nhất! 💎'},
  queen:    {t:'Nữ hoàng tuyệt đối! 👑', txt:'Bạn không chỉ là một cô gái — bạn là một nữ hoàng! Sự tự tin và bản lĩnh của bạn khiến tất cả ngưỡng mộ. Hãy đội vương miện và tỏa sáng! 🌟'},
};
function selectMood(mood, card) {
  document.querySelectorAll('.mood-card').forEach(c => c.classList.remove('mood-active'));
  card.classList.add('mood-active');
  const m = MOOD_MSGS[mood];
  const result = document.getElementById('mood-result');
  if(result && m) {
    result.innerHTML = '<strong style="color:var(--gold);font-family:Cinzel,serif">' + m.t + '</strong><br><br>' + m.txt;
    result.classList.add('show');
    launchConfetti();
    showToast('🌈 ' + m.t, '✨');
  }
}

/* WISH COMPOSER */
const WISH_TEMPLATES = [
  'Chúc bạn luôn xinh đẹp và hạnh phúc mỗi ngày! 🌹',
  'Bạn là người tuyệt vời nhất 10A4 biết! Chúc 8/3 vui vẻ! 💕',
  'Tỏa sáng nhé! Bạn xứng đáng được yêu thương 🌟',
  'Chúc bạn mãi mãi như nụ hồng rực rỡ 🌸',
  'Cảm ơn vì luôn mỉm cười làm sáng cả lớp ✨',
];
let _localWishes = JSON.parse(localStorage.getItem('wishes83') || '[]');
function randomWishTemplate() {
  const el = document.getElementById('wc-content');
  if(el) el.value = WISH_TEMPLATES[Math.floor(Math.random()*WISH_TEMPLATES.length)];
}
function sendUserWish() {
  const author = (document.getElementById('wc-author')?.value||'').trim();
  const to     = (document.getElementById('wc-to')?.value||'').trim();
  const content= (document.getElementById('wc-content')?.value||'').trim();
  if(!content){showToast('✦ Hãy viết lời chúc nhé!','💌');return;}
  const wish = {id:Date.now(), author:author||'Bạn bè', to:to||'Tất cả', content, category:'general', color_theme:'rose', likes:0, views:0, is_pinned:false};
  _localWishes.push(wish);
  try{localStorage.setItem('wishes83', JSON.stringify(_localWishes));}catch(_){}
  _allWishes.push({...wish, status:'active'});
  renderWishes();
  const sent = document.getElementById('wc-sent-msg');
  if(sent){sent.style.display='block';setTimeout(()=>sent.style.display='none',3000);}
  document.getElementById('wc-content').value='';
  launchConfetti();
  showToast('💌 Lời chúc đã gửi! 🌹','🌹');
}

/* MESSAGE PANEL */
function sendMsgPanel() {
  const to   = (document.getElementById('msg-to')?.value||'').trim();
  const from = (document.getElementById('msg-from')?.value||'').trim();
  const body = (document.getElementById('msg-body')?.value||'').trim();
  if(!body){showToast('Hãy viết nội dung thư nhé!','💌');return;}
  const inbox = document.getElementById('msg-inbox');
  if(inbox){
    const div=document.createElement('div');
    div.style.cssText='background:rgba(200,168,75,.07);border:1px solid rgba(200,168,75,.2);border-radius:14px;padding:12px;margin-bottom:10px';
    div.innerHTML='<div style="font-family:Cinzel,serif;font-size:.7rem;color:var(--gold);margin-bottom:5px">💌 Gửi đến: '+esc(to||'Tất cả')+'</div><div style="font-size:.85rem;color:var(--text-dim)">'+esc(body)+'</div>';
    inbox.prepend(div);
  }
  const sent = document.getElementById('msg-sent');
  if(sent){sent.style.display='block';setTimeout(()=>sent.style.display='none',3000);}
  document.getElementById('msg-body').value='';
  showToast('💌 Thư đã gửi!','💌');
  // Save to local wishes so loadPersonalMessages can see
  const wish = {author:from||'Bạn bè', to, content:body, category:'general', color_theme:'gold'};
  _localWishes.push(wish);
  try{localStorage.setItem('wishes83', JSON.stringify(_localWishes));}catch(_){}
}

/* LOCAL STATS */
function loadStatsLocal() {
  let visits = parseInt(localStorage.getItem('visits83')||'0') + 1;
  try{localStorage.setItem('visits83', String(visits));}catch(_){}
  const totalLocalWishes = _allWishes.length || 6;
  if(document.getElementById('stat-wishes')) document.getElementById('stat-wishes').textContent = totalLocalWishes;
  if(document.getElementById('stat-visits')) document.getElementById('stat-visits').textContent = visits;
  if(document.getElementById('stat-likes'))  document.getElementById('stat-likes').textContent  = (_localScores||[]).filter(s=>s.completed).length + 68;
  if(document.getElementById('stat-games'))  document.getElementById('stat-games').textContent  = (_localScores||[]).length + 24;
}

/* LOCAL SCORES */
let _localScores = JSON.parse(localStorage.getItem('scores83')||'[]');
function saveGameScore(type, score, completed=true, timeSpent=0) {
  const name = currentUserName || 'Khách';
  _localScores.push({user_name:name, game_type:type, score, completed, time_spent:timeSpent});
  _localScores = _localScores.slice(-100);
  try{localStorage.setItem('scores83', JSON.stringify(_localScores));}catch(_){}
  loadLeaderboard(_currentLbTab||'overall');
}

/* LEADERBOARD (local fallback) */
let _currentLbTab = 'overall';
function switchLbTab(type, btn) {
  _currentLbTab = type;
  document.querySelectorAll('.sp-tab').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  loadLeaderboard(type);
}
async function loadLeaderboard(type='overall') {
  const el = document.getElementById('lb-v3-list') || document.getElementById('lb-list');
  if(!el) return;
  // Try Supabase first, fall back to local
  let data = [];
  try {
    let q = sb.from('game_scores').select('user_name,game_type,score').eq('completed',true).order('score',{ascending:false}).limit(15);
    if(type && type!=='overall') q = q.eq('game_type',type);
    const {data:d} = await q;
    if(d && d.length) data = d;
  } catch(_) {}
  if(!data.length) {
    data = _localScores.slice();
    if(type && type!=='overall') data = data.filter(r=>r.game_type===type);
    data.sort((a,b)=>b.score-a.score);
    data = data.slice(0,15);
  }
  if(!data.length){el.innerHTML='<div style="color:var(--text-dim);font-size:.85rem;text-align:center;padding:30px">Chưa có điểm nào. Hãy chơi đầu tiên! 🎮</div>';return;}
  const medals=['🥇','🥈','🥉'];
  const gameIcon={quiz:'🧠',spin:'🎡',scratch:'🎰',flower:'🌸',memory:'🃏',typing:'⌨️',piano:'🎹',draw:'🎨',snake:'🐍',bubble:'🫧'};
  el.innerHTML = data.map((r,i)=>`<div class="lb-v3-row"><span class="lb-v3-rank">${medals[i]||i+1}</span><span class="lb-v3-name">${esc(r.user_name)}</span><span class="lb-v3-game">${gameIcon[r.game_type]||'🎮'}</span><span class="lb-v3-score">${r.score}pt</span></div>`).join('');
}

/* ═══ SNAKE GAME ═══ */
let snakeGame=null, snakeLoopId=null, snakeBest=parseInt(localStorage.getItem('snakeBest83')||'0');
document.getElementById('snake-best') && (document.getElementById('snake-best').textContent = snakeBest);
function initSnakeCanvas() {
  const el = document.getElementById('snake-best');
  if(el) el.textContent = snakeBest;
  const canvas = document.getElementById('snake-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#04010d'; ctx.fillRect(0,0,280,280);
  ctx.fillStyle='rgba(200,168,75,.35)'; ctx.font='15px Cinzel,serif'; ctx.textAlign='center';
  ctx.fillText('🐍 Nhấn Bắt đầu!', 140, 140);
}
function startSnake() {
  if(snakeLoopId) clearInterval(snakeLoopId);
  const CELL=20, COLS=14, ROWS=14;
  snakeGame = {snake:[{x:7,y:7}], dir:{x:1,y:0}, nextDir:{x:1,y:0}, food:null, score:0, alive:true, CELL, COLS, ROWS};
  placeFood();
  document.getElementById('snake-score').textContent = '0';
  document.getElementById('snake-status').textContent = '🐍 Đang chơi!';
  const kmap = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  document.onkeydown = e => {
    if(kmap[e.key]) {
      e.preventDefault();
      const [dx,dy] = kmap[e.key];
      if(!(snakeGame.dir.x===-dx && snakeGame.dir.y===-dy)) snakeGame.nextDir={x:dx,y:dy};
    }
  };
  snakeLoopId = setInterval(snakeTick, 150);
}
function placeFood() {
  if(!snakeGame) return;
  let x,y,ok;
  do { x=Math.floor(Math.random()*snakeGame.COLS); y=Math.floor(Math.random()*snakeGame.ROWS); ok=!snakeGame.snake.some(s=>s.x===x&&s.y===y); } while(!ok);
  snakeGame.food = {x,y};
}
function snakeTick() {
  if(!snakeGame||!snakeGame.alive) return;
  snakeGame.dir = snakeGame.nextDir;
  const head = {x: snakeGame.snake[0].x+snakeGame.dir.x, y: snakeGame.snake[0].y+snakeGame.dir.y};
  if(head.x<0||head.x>=snakeGame.COLS||head.y<0||head.y>=snakeGame.ROWS||snakeGame.snake.some(s=>s.x===head.x&&s.y===head.y)) {
    snakeGameOver(); return;
  }
  snakeGame.snake.unshift(head);
  if(head.x===snakeGame.food.x && head.y===snakeGame.food.y) {
    snakeGame.score += 10;
    document.getElementById('snake-score').textContent = snakeGame.score;
    launchConfetti();
    placeFood();
  } else snakeGame.snake.pop();
  drawSnake();
}
function drawSnake() {
  const canvas=document.getElementById('snake-canvas'); if(!canvas||!snakeGame) return;
  const ctx=canvas.getContext('2d'); const C=snakeGame.CELL;
  ctx.fillStyle='#04010d'; ctx.fillRect(0,0,280,280);
  // grid lines
  ctx.strokeStyle='rgba(200,168,75,.05)'; ctx.lineWidth=.5;
  for(let x=0;x<=280;x+=C){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,280);ctx.stroke();}
  for(let y=0;y<=280;y+=C){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(280,y);ctx.stroke();}
  // food
  if(snakeGame.food){ctx.font=(C-2)+'px serif';ctx.textAlign='center';ctx.fillText('💕',snakeGame.food.x*C+C/2,snakeGame.food.y*C+C-2);}
  // snake
  snakeGame.snake.forEach((seg,i)=>{
    const g=ctx.createRadialGradient(seg.x*C+C/2,seg.y*C+C/2,1,seg.x*C+C/2,seg.y*C+C/2,C/2);
    if(i===0){g.addColorStop(0,'#e2c87a');g.addColorStop(1,'#c8a84b');}
    else{g.addColorStop(0,'#cc2d56');g.addColorStop(1,'#9a1e3e');}
    ctx.fillStyle=g; ctx.beginPath(); ctx.roundRect(seg.x*C+1,seg.y*C+1,C-2,C-2,4); ctx.fill();
    if(i===0){ctx.fillStyle='#04010d';ctx.font='7px serif';ctx.fillText('👀',seg.x*C+C*.3,seg.y*C+C*.75);}
  });
}
function snakeGameOver() {
  if(!snakeGame) return;
  snakeGame.alive = false;
  clearInterval(snakeLoopId); snakeLoopId=null;
  document.getElementById('snake-status').textContent = '💔 Game Over!';
  const s = snakeGame.score;
  if(s > snakeBest){ snakeBest=s; localStorage.setItem('snakeBest83',String(s)); document.getElementById('snake-best').textContent=s; }
  saveGameScore('snake',s,true);
  showToast('🐍 Game Over! '+s+' điểm','🐍');
}
function snakeDir(dx,dy){if(snakeGame&&snakeGame.alive&&!(snakeGame.dir.x===-dx&&snakeGame.dir.y===-dy))snakeGame.nextDir={x:dx,y:dy};}
function snakePause(){if(snakeLoopId){clearInterval(snakeLoopId);snakeLoopId=null;document.getElementById('snake-status').textContent='⏸ Tạm dừng';}else if(snakeGame&&snakeGame.alive){snakeLoopId=setInterval(snakeTick,150);document.getElementById('snake-status').textContent='🐍 Đang chơi!';}}

/* ═══ BUBBLE POP ═══ */
let bubbleScore=0, bubbleTimer=30, bubbleInt=null, bubbleSpawn=null, bubbleCombo=1, bubbleLastPop=0;
function initBubbleCanvas() {
  document.getElementById('bubble-score').textContent='0';
  document.getElementById('bubble-timer').textContent='30';
  document.getElementById('bubble-combo').textContent='×1';
  const arena=document.getElementById('bubble-arena');
  if(arena) arena.innerHTML='<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-dim);font-size:.85rem">Nhấn Bắt đầu!</div>';
}
function startBubble() {
  bubbleScore=0; bubbleTimer=30; bubbleCombo=1; bubbleLastPop=0;
  clearInterval(bubbleInt); clearInterval(bubbleSpawn);
  document.getElementById('bubble-score').textContent='0';
  document.getElementById('bubble-timer').textContent='30';
  document.getElementById('bubble-combo').textContent='×1';
  const arena=document.getElementById('bubble-arena'); if(arena) arena.innerHTML='';
  bubbleInt = setInterval(()=>{
    bubbleTimer--; document.getElementById('bubble-timer').textContent=bubbleTimer;
    if(Date.now()-bubbleLastPop>2000){bubbleCombo=1;document.getElementById('bubble-combo').textContent='×1';}
    if(bubbleTimer<=0){clearInterval(bubbleInt);clearInterval(bubbleSpawn);endBubble();}
  },1000);
  bubbleSpawn = setInterval(spawnBubble, 700);
  spawnBubble(); spawnBubble(); spawnBubble();
}
function spawnBubble(){
  const arena=document.getElementById('bubble-arena'); if(!arena||bubbleTimer<=0) return;
  const emojis=['💕','🌹','✨','💎','🌸','👑','🦋','⭐','💖','🌺'];
  const colors=['rgba(204,45,86,.25)','rgba(200,168,75,.25)','rgba(126,47,181,.25)','rgba(16,185,129,.25)','rgba(232,96,126,.25)','rgba(6,182,212,.25)'];
  const size = 38 + Math.random()*26;
  const x = Math.random()*(300-size);
  const dur = 2.5 + Math.random()*3;
  const pts = Math.round(120 * (1 - dur/5.5) + 20);
  const bub = document.createElement('div');
  bub.className='bubble';
  bub.style.cssText=`left:${x}px;width:${size}px;height:${size}px;background:${colors[Math.floor(Math.random()*colors.length)]};animation-duration:${dur}s;font-size:${size*.55}px;`;
  bub.textContent=emojis[Math.floor(Math.random()*emojis.length)];
  bub.dataset.pts=pts;
  bub.onclick=e=>{e.stopPropagation();popBubble(bub,pts);};
  bub.addEventListener('animationend',()=>bub.remove());
  arena.appendChild(bub);
}
function popBubble(bub, pts) {
  bubbleLastPop = Date.now();
  bubbleCombo = Math.min(bubbleCombo+1, 8);
  document.getElementById('bubble-combo').textContent='×'+bubbleCombo;
  const earned = pts * bubbleCombo;
  bubbleScore += earned;
  document.getElementById('bubble-score').textContent = bubbleScore;
  // score popup
  const pop=document.createElement('div');
  pop.className='bubble-score-pop';
  pop.style.left=(bub.offsetLeft+bub.offsetWidth/2)+'px';
  pop.style.top=(bub.offsetTop)+'px';
  pop.textContent='+'+earned;
  bub.parentElement?.appendChild(pop);
  setTimeout(()=>pop.remove(),900);
  bub.style.transition='all .15s'; bub.style.transform='scale(1.6)'; bub.style.opacity='0';
  setTimeout(()=>bub.remove(),160);
  if(bubbleCombo>3) showToast('🔥 Combo ×'+bubbleCombo+'! +'+earned,'🔥');
}
function endBubble() {
  const arena=document.getElementById('bubble-arena');
  if(arena) arena.innerHTML='<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:8px"><div style="font-size:2.5rem">🫧</div><div style="font-family:Cinzel,serif;color:var(--gold);font-size:1rem">'+bubbleScore+' điểm</div></div>';
  saveGameScore('bubble',bubbleScore,true,30);
  if(bubbleScore>200) multiFireworks();
  showToast('🫧 Tuyệt! '+bubbleScore+' điểm','🏆');
}

/* Patch openGame to support new games */
const _origOpenGame = openGame;
function openGame(id) {
  const modal=document.getElementById(id); if(!modal) return;
  modal.classList.add('open');
  const inits = {
    'game-scratch': initScratch, 'game-spin': initSpin, 'game-flower': initFlower,
    'game-quiz': startQuiz, 'game-memory': startMemory, 'game-piano': initPiano,
    'game-draw': initDraw, 'game-snake': initSnakeCanvas, 'game-bubble': initBubbleCanvas,
  };
  if(inits[id]) inits[id]();
}

/* Patch closeModalById to stop loops */
const _origClose = closeModalById;
function closeModalById(id) {
  const m=document.getElementById(id); if(m) m.classList.remove('open');
  if(id==='game-snake'){clearInterval(snakeLoopId);snakeLoopId=null;}
  if(id==='game-bubble'){clearInterval(bubbleInt);clearInterval(bubbleSpawn);}
}

/* Personal messages with local data */
async function loadPersonalMessages(name) {
  const section=document.getElementById('personal-section');
  const msgs=document.getElementById('personal-msgs');
  if(!section||!msgs) return;
  const defaults=[
    {from_name:'Cả lớp 10A4',subject:'Chào mừng! 🌹',content:'Chào mừng bạn đến với trang 8/3 Ultra Diamond v4! Đây là nơi tụi mình gửi tất cả yêu thương đến bạn. Chúc một ngày 8/3 thật đặc biệt! 💎',priority:'high'},
    {from_name:'Các bạn nam 10A4',subject:'Lời chúc từ trái tim 💕',content:'Hôm nay là ngày của bạn! Chúng mình muốn gửi lời chúc: Luôn xinh đẹp, thông minh, hạnh phúc và tỏa sáng mỗi ngày! 🌟',priority:'normal'},
  ];
  const localForMe = _localWishes.filter(w=>(w.to||'').toLowerCase()===name.toLowerCase()).slice(-3);
  const all=[...defaults,...localForMe.map(w=>({from_name:w.author||'Bạn bè',subject:'Lời chúc từ bạn 💌',content:w.content,priority:'normal'}))];
  const icons={vip:'👑',high:'⭐',normal:'💌'};
  msgs.innerHTML = all.map(m=>`<div class="pm-v3 pm-v3-${m.priority}"><div class="pm-v3-header">${icons[m.priority]||'💌'} Từ: ${esc(m.from_name)} · <em>${esc(m.subject||'')}</em></div><div class="pm-v3-content">${esc(m.content)}</div></div>`).join('');
  section.style.display='block';
}

/* Override handleEnter to also call loadStatsLocal & loadPersonalMessages */
const _orig_handleEnter = handleEnter;
async function handleEnter() {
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
  const nameEl=document.getElementById('wish-name-display'); if(nameEl) nameEl.textContent=name;
  setVipBadge(name);
  goPage('page-wish');
  const envScene=document.getElementById('envelope-scene');
  const wishContent=document.getElementById('wish-content');
  const envEl=document.getElementById('v3-env');
  if(envScene) envScene.style.display='block';
  if(wishContent) wishContent.style.display='none';
  if(envEl) envEl.classList.remove('opening');
  await loadWishes();
  setTimeout(()=>drawFortune(),600);
  setTimeout(()=>drawShareCard(),800);
  spawnHeroParticles();
  try{await sb.from('visits').insert({name,page:'main'});}catch(_){}
  if(btn){btn.classList.remove('loading');btn.disabled=false;}
  loadStatsLocal();
  setupRealtime();
  setTimeout(()=>loadPersonalMessages(name),800);
  loadLeaderboard('overall');
}

/* Enhanced share card */
function drawShareCard() {
  const canvas=document.getElementById('card-preview-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  canvas.width=400; canvas.height=250;
  const g=ctx.createLinearGradient(0,0,400,250);
  g.addColorStop(0,'#04010d'); g.addColorStop(.5,'#1a0828'); g.addColorStop(1,'#0a0415');
  ctx.fillStyle=g; ctx.fillRect(0,0,400,250);
  ctx.strokeStyle='rgba(200,168,75,.5)'; ctx.lineWidth=2; ctx.strokeRect(10,10,380,230);
  ctx.strokeStyle='rgba(200,168,75,.15)'; ctx.lineWidth=1; ctx.strokeRect(16,16,368,218);
  for(let i=0;i<50;i++){ctx.beginPath();ctx.arc(Math.random()*400,Math.random()*250,Math.random()*1.2+.3,0,Math.PI*2);ctx.fillStyle=`rgba(200,168,75,${Math.random()*.4+.1})`;ctx.fill();}
  ctx.fillStyle='#e2c87a'; ctx.font='bold 56px serif'; ctx.textAlign='center'; ctx.fillText('🌹 8/3 🌹',200,76);
  ctx.fillStyle='#f5e9b8'; ctx.font='600 24px serif'; ctx.fillText('Chúc Mừng Ngày Quốc Tế Phụ Nữ!',200,116);
  ctx.fillStyle='rgba(200,168,75,.6)'; ctx.font='500 14px sans-serif'; ctx.fillText('Lớp 10A4 · 2026 · Ultra Diamond v4',200,146);
  if(currentUserName){ctx.fillStyle='#e8607e';ctx.font='italic 20px serif';ctx.fillText('Kính gửi: '+currentUserName+' 💕',200,174);}
  ctx.fillStyle='rgba(126,47,181,.6)'; ctx.font='22px serif'; ctx.fillText('✦ ✦ ✦ ✦ ✦ ✦ ✦ ✦',200,206);
  ctx.fillStyle='rgba(200,168,75,.35)'; ctx.font='11px sans-serif'; ctx.fillText('💎 Ultra Diamond v4 · lop10a4.site',200,236);
}

