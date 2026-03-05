/* ═══════════════════════════════════════════════════════════════
   🎮 DIAMOND EDITION v3 — All Games
   Scratch · Spin · Flower · Quiz · Memory · Typing · Piano · Draw
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════════
   🎰 SCRATCH CARD
════════════════════════════════════════════ */
let scratchDone=false;
function initScratch(){
  scratchDone=false;
  const canvas=document.getElementById('scratch-canvas');
  const reveal=document.getElementById('scratch-reveal');
  if(!canvas||!reveal) return;
  reveal.textContent=''; reveal.style.opacity='0';
  const ctx=canvas.getContext('2d');
  canvas.width=320; canvas.height=180;

  const msgs=[
    '🌹 Hôm nay bạn đặc biệt xinh đẹp!','✨ May mắn sẽ đến với bạn hôm nay!',
    '💕 Bạn là người tuyệt vời nhất!','🌸 Ngày 8/3 thật hạnh phúc!',
    '💎 Bạn sáng như viên kim cương!','🌺 Mọi điều tốt đẹp dành cho bạn!',
    '👑 Bạn là nữ hoàng hôm nay!','🎀 Tất cả yêu thương gửi đến bạn!',
    '🌟 Bạn là ngôi sao của lớp 10A4!','🦋 Bạn đẹp như bướm xinh bay cao!',
    '💐 Hoa thơm tặng người thơm!','🎉 Hôm nay là ngày của bạn!',
  ];
  const prize=msgs[Math.floor(Math.random()*msgs.length)];

  // BG
  const bg=ctx.createLinearGradient(0,0,320,180);
  bg.addColorStop(0,'#1a0828'); bg.addColorStop(1,'#2a1040');
  ctx.fillStyle=bg; ctx.fillRect(0,0,320,180);
  ctx.fillStyle='#e2c87a'; ctx.font='bold 17px serif'; ctx.textAlign='center';
  ctx.fillText(prize,160,80);
  ctx.fillStyle='rgba(200,168,75,.4)'; ctx.font='13px sans-serif';
  ctx.fillText('✦ Lớp 10A4 · Diamond Edition ✦',160,120);
  // Scatter stars
  for(let i=0;i<20;i++){ctx.beginPath();ctx.arc(Math.random()*320,Math.random()*180,Math.random()*2,0,Math.PI*2);ctx.fillStyle=`rgba(200,168,75,${Math.random()*.3+.1})`;ctx.fill();}

  // Silver overlay
  const sg=ctx.createLinearGradient(0,0,320,180);
  sg.addColorStop(0,'#c0c0c0'); sg.addColorStop(.3,'#e8e8e8'); sg.addColorStop(.7,'#a0a0a0'); sg.addColorStop(1,'#d0d0d0');
  ctx.fillStyle=sg; ctx.fillRect(0,0,320,180);
  ctx.fillStyle='rgba(80,80,80,.4)'; ctx.font='13px sans-serif'; ctx.textAlign='center';
  ctx.fillText('🎰 Cào để nhận lời chúc bí mật!',160,92);

  let drawing=false, scratched=0;
  function scratch(x,y){
    ctx.globalCompositeOperation='destination-out';
    ctx.beginPath(); ctx.arc(x,y,24,0,Math.PI*2); ctx.fill();
    scratched+=Math.PI*24*24;
    if(scratched>320*180*.3&&!scratchDone){
      scratchDone=true;
      ctx.globalCompositeOperation='destination-out'; ctx.fillRect(0,0,320,180);
      reveal.textContent=prize; reveal.style.opacity='0';
      setTimeout(()=>{reveal.style.transition='opacity .5s';reveal.style.opacity='1';},50);
      launchConfetti(); showToast('🎰 '+prize,'🎉');
      saveGameScore('scratch',50+Math.floor(Math.random()*50),true);
    }
  }
  function pos(e){const r=canvas.getBoundingClientRect();const t=e.touches?e.touches[0]:e;return{x:t.clientX-r.left,y:t.clientY-r.top};}
  canvas.onmousedown=e=>{drawing=true;const p=pos(e);scratch(p.x,p.y);};
  canvas.onmousemove=e=>{if(drawing){const p=pos(e);scratch(p.x,p.y);}};
  canvas.onmouseup=()=>drawing=false;
  canvas.ontouchstart=e=>{e.preventDefault();drawing=true;const p=pos(e);scratch(p.x,p.y);};
  canvas.ontouchmove=e=>{e.preventDefault();if(drawing){const p=pos(e);scratch(p.x,p.y);}};
  canvas.ontouchend=()=>drawing=false;
}
function resetScratch(){initScratch();}

/* ════════════════════════════════════════════
   🎡 SPIN WHEEL
════════════════════════════════════════════ */
const SPIN_ITEMS=[
  {label:'🌹 Xinh đẹp nhất',color:'#cc2d56'},{label:'💎 VIP hôm nay',color:'#7e2fb5'},
  {label:'⭐ Siêu may mắn',color:'#c8a84b'},{label:'🌸 Ngày hạnh phúc',color:'#e8607e'},
  {label:'💕 Được yêu thương',color:'#10b981'},{label:'👑 Nữ hoàng',color:'#6366f1'},
  {label:'✨ Tỏa sáng',color:'#f59e0b'},{label:'🦋 Tự do bay cao',color:'#06b6d4'},
];
let spinning=false,spinAngle=0;

function initSpin(){
  drawSpinWheel(0);
}

function drawSpinWheel(angle){
  const canvas=document.getElementById('spin-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const cx=140,cy=140,r=130,n=SPIN_ITEMS.length,arc=Math.PI*2/n;
  ctx.clearRect(0,0,280,280);
  SPIN_ITEMS.forEach((item,i)=>{
    const startAngle=i*arc+angle-Math.PI/2;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,startAngle,startAngle+arc); ctx.closePath();
    ctx.fillStyle=item.color+'cc'; ctx.fill();
    ctx.strokeStyle='rgba(200,168,75,.3)'; ctx.lineWidth=1.5; ctx.stroke();
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(startAngle+arc/2);
    ctx.textAlign='right'; ctx.fillStyle='#fff'; ctx.font='bold 11px Jost,sans-serif';
    ctx.shadowBlur=4; ctx.shadowColor='rgba(0,0,0,.8)';
    ctx.fillText(item.label,r-12,4); ctx.restore();
  });
  // Center circle
  const cg=ctx.createRadialGradient(cx,cy,0,cx,cy,22);
  cg.addColorStop(0,'#c8a84b'); cg.addColorStop(1,'#7a5520');
  ctx.beginPath(); ctx.arc(cx,cy,22,0,Math.PI*2);
  ctx.fillStyle=cg; ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.3)'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='bold 11px Cinzel,serif'; ctx.textAlign='center';
  ctx.fillText('8/3',cx,cy+4);
}

function spinWheel(){
  if(spinning) return;
  spinning=true;
  const btn=document.getElementById('btn-spin');
  const result=document.getElementById('spin-result');
  if(btn){btn.disabled=true; btn.textContent='⏳ Đang quay...';}
  if(result) result.textContent='';
  const totalRot=10*Math.PI*2+Math.random()*Math.PI*2;
  const dur=4000; const start=Date.now();
  const fromAngle=spinAngle;

  function easeOut(t){return 1-Math.pow(1-t,4);}
  function frame(){
    const elapsed=Date.now()-start, progress=Math.min(elapsed/dur,1);
    spinAngle=fromAngle+totalRot*easeOut(progress);
    drawSpinWheel(spinAngle);
    if(progress<1){requestAnimationFrame(frame);}
    else{
      spinning=false;
      if(btn){btn.disabled=false;btn.textContent='🎯 QUAY NGAY!';}
      const n=SPIN_ITEMS.length, arc=Math.PI*2/n;
      const normalized=(((-spinAngle%(Math.PI*2))+(Math.PI*2))%(Math.PI*2));
      const idx=Math.floor(((Math.PI/2+normalized)%(Math.PI*2))/arc)%n;
      const won=SPIN_ITEMS[idx];
      if(result) result.textContent='🎉 '+won.label;
      launchConfetti(); showToast('🎡 '+won.label,'🎉');
      saveGameScore('spin',100+idx*10,true);
    }
  }
  requestAnimationFrame(frame);
}

/* ════════════════════════════════════════════
   🌸 FLOWER
════════════════════════════════════════════ */
const FLOWER_ODD=['Yêu 💕','Yêu nhiều lắm 💖','Ngưỡng mộ 🌹','Thích thôi ✨'];
const FLOWER_EVEN=['Không thích 😅','Chỉ bạn thôi 😊','Thích bạn 🌸','Quý mến nhé 💛'];
let petalCount=0, petalTotal=0, flowerDone=false;

function initFlower(){
  const wrap=document.getElementById('flower-wrap');
  const center=document.getElementById('flower-center');
  const result=document.getElementById('flower-result');
  if(!wrap||!center) return;
  flowerDone=false;
  if(result) result.textContent='Hãy nhổ một cánh hoa...';
  center.textContent='💛';
  petalTotal=8+Math.floor(Math.random()*6);
  petalCount=0;
  wrap.querySelectorAll('.petal-btn').forEach(e=>e.remove());
  const angles=Array.from({length:petalTotal},(_,i)=>(i/petalTotal)*360);
  const r=65;
  angles.forEach((deg,i)=>{
    const rad=deg*Math.PI/180;
    const x=90+r*Math.cos(rad)-14, y=90+r*Math.sin(rad)-14;
    const btn=document.createElement('button');
    btn.className='petal-btn'; btn.style.left=x+'px'; btn.style.top=y+'px';
    const petals=['🌸','🌺','🌼','🌻','🏵️'];
    btn.textContent=petals[i%petals.length];
    btn.onclick=()=>pluckPetal(btn,i);
    wrap.appendChild(btn);
  });
}

function pluckPetal(btn,i){
  if(flowerDone||btn.classList.contains('plucked')) return;
  btn.classList.add('plucked');
  petalCount++;
  const result=document.getElementById('flower-result');
  const center=document.getElementById('flower-center');
  const isLast=petalCount>=petalTotal;
  const pool=isLast?(petalCount%2===0?FLOWER_EVEN:FLOWER_ODD):(petalCount%2===0?FLOWER_EVEN:FLOWER_ODD);
  const msg=pool[Math.floor(Math.random()*pool.length)];
  if(result) result.textContent=isLast?'🌟 Kết quả: '+msg:msg;
  if(center) center.textContent=isLast?'💝':'💛';
  if(isLast){
    flowerDone=true; launchConfetti(); showToast('🌸 '+msg,'🌸');
    saveGameScore('flower',petalTotal*10,true);
  }
}
function resetFlower(){initFlower();}

/* ════════════════════════════════════════════
   🧠 QUIZ
════════════════════════════════════════════ */
const QUIZ_QUESTIONS=[
  {q:'Ngày Quốc tế Phụ nữ là ngày mấy tháng mấy?',a:['8/3','8/4','3/8','3/4'],correct:0,explain:'Ngày 8 tháng 3 hàng năm!'},
  {q:'Hoa nào thường được tặng trong ngày 8/3?',a:['Hoa hồng 🌹','Hoa sen 🪷','Hoa cúc 🌼','Hoa lan'],correct:0,explain:'Hoa hồng là biểu tượng của tình yêu và vẻ đẹp!'},
  {q:'Lớp mấy đang tổ chức 8/3 này?',a:['10A4 🏆','10A1','10B2','10C3'],correct:0,explain:'Đương nhiên là lớp 10A4 rồi! 💎'},
  {q:'Câu nào thể hiện đúng tinh thần 8/3 nhất?',a:['Phụ nữ xứng đáng được tôn trọng 💕','Chỉ cần tiền thôi','Không cần kỷ niệm','Mọi ngày đều như nhau'],correct:0,explain:'Phụ nữ xứng đáng được tôn trọng và yêu thương mỗi ngày!'},
  {q:'Diamond Edition v3 của trang 8/3 có thêm gì mới?',a:['Piano & Vẽ tranh 🎹🎨','Chỉ có hoa','Không có gì','Chỉ đổi màu'],correct:0,explain:'Diamond Edition v3 thêm Piano Love và Drawing!'},
  {q:'Bướm là biểu tượng của điều gì trong ngày 8/3?',a:['Tự do & vẻ đẹp 🦋','Buồn bã','Sự im lặng','Mùa đông'],correct:0,explain:'Bướm tượng trưng cho sự tự do, vẻ đẹp và sự biến đổi!'},
  {q:'Màu sắc nào thường gắn với ngày 8/3?',a:['Hồng & Đỏ 🌹','Xám & Nâu','Đen & Trắng','Cam & Tím'],correct:0,explain:'Hồng và đỏ là màu của tình yêu và sự lãng mạn!'},
  {q:'Game nào MỚI trong Diamond Edition v3?',a:['Piano Love 🎹','Cào thưởng','Vòng quay','Hoa may mắn'],correct:0,explain:'Piano Love và Vẽ tặng hoa là 2 game hoàn toàn mới!'},
];

let quizIdx=0, quizScore=0, quizAnswered=false, quizTimer=null, quizTimeLeft=0;

function startQuiz(){
  quizIdx=0; quizScore=0; quizAnswered=false;
  document.getElementById('quiz-score').textContent='0';
  document.getElementById('quiz-total').textContent=QUIZ_QUESTIONS.length;
  document.getElementById('quiz-feedback').textContent='';
  document.getElementById('quiz-progress-bar').style.width='0%';
  showQuestion();
}

function showQuestion(){
  clearTimeout(quizTimer);
  if(quizIdx>=QUIZ_QUESTIONS.length){endQuiz();return;}
  const q=QUIZ_QUESTIONS[quizIdx]; quizAnswered=false;
  document.getElementById('quiz-question').textContent=q.q;
  document.getElementById('quiz-feedback').textContent='';
  const pct=(quizIdx/QUIZ_QUESTIONS.length)*100;
  document.getElementById('quiz-progress-bar').style.width=pct+'%';

  const choices=document.getElementById('quiz-choices');
  choices.innerHTML=q.a.map((ans,i)=>`<button class="quiz-choice" onclick="answerQuiz(${i})">${ans}</button>`).join('');

  // Timer 15s
  quizTimeLeft=15;
  const timerEl=document.getElementById('quiz-timer');
  if(timerEl) timerEl.textContent=`⏱ ${quizTimeLeft}s`;
  quizTimer=setInterval(()=>{
    quizTimeLeft--;
    if(timerEl) timerEl.textContent=`⏱ ${quizTimeLeft}s`;
    if(timerEl && quizTimeLeft<=5) timerEl.style.color='#cc2d56'; else if(timerEl) timerEl.style.color='';
    if(quizTimeLeft<=0){clearInterval(quizTimer);if(!quizAnswered) autoWrong();}
  },1000);
}

function autoWrong(){
  quizAnswered=true;
  const q=QUIZ_QUESTIONS[quizIdx];
  const choices=document.querySelectorAll('.quiz-choice');
  choices.forEach((b,i)=>{if(i===q.correct)b.classList.add('correct');});
  document.getElementById('quiz-feedback').textContent='⏰ Hết giờ! '+q.explain;
  document.getElementById('quiz-feedback').style.color='#fca5a5';
  setTimeout(()=>{quizIdx++;showQuestion();},2000);
}

function answerQuiz(idx){
  if(quizAnswered) return; quizAnswered=true;
  clearInterval(quizTimer);
  const q=QUIZ_QUESTIONS[quizIdx];
  const choices=document.querySelectorAll('.quiz-choice');
  choices.forEach((b,i)=>{b.classList.add(i===q.correct?'correct':'wrong');b.disabled=true;});
  const isCorrect=idx===q.correct;
  if(isCorrect){quizScore++;document.getElementById('quiz-score').textContent=quizScore;launchConfetti();showToast('✅ Đúng rồi! +10 điểm','✅');}
  else{showToast('❌ Sai rồi! '+q.explain,'❌');}
  document.getElementById('quiz-feedback').textContent=isCorrect?'🎉 Xuất sắc! '+q.explain:'💡 '+q.explain;
  document.getElementById('quiz-feedback').style.color=isCorrect?'#6ee7b7':'#fca5a5';
  setTimeout(()=>{quizIdx++;showQuestion();},2200);
}

function endQuiz(){
  const total=QUIZ_QUESTIONS.length, pct=Math.round(quizScore/total*100);
  const msg=pct===100?'🏆 Hoàn hảo! Thiên tài 10A4!':pct>=80?'🌟 Xuất sắc!':pct>=60?'💕 Khá tốt!':'🌸 Cố lên nhé!';
  document.getElementById('quiz-question').textContent=`${msg} Bạn đúng ${quizScore}/${total} câu (${pct}%)`;
  document.getElementById('quiz-choices').innerHTML='';
  document.getElementById('quiz-feedback').textContent='';
  document.getElementById('quiz-progress-bar').style.width='100%';
  if(quizScore>=6) multiFireworks();
  saveGameScore('quiz',quizScore*10,true);
  showToast(`🧠 Quiz xong! ${quizScore}/${total} câu · ${pct}%`,'🏆');
}

/* ════════════════════════════════════════════
   🃏 MEMORY CARD
════════════════════════════════════════════ */
const MEM_EMOJIS=['🌹','💎','👑','🌸','✨','💕','🎀','🦋'];
let memCards=[],memFlipped=[],memMatched=0,memMoves=0,memStart=null,memInterval=null;

function startMemory(){
  memFlipped=[]; memMatched=0; memMoves=0;
  clearInterval(memInterval);
  document.getElementById('memory-moves').textContent='0';
  document.getElementById('memory-pairs').textContent='0';
  document.getElementById('memory-timer').textContent='0';
  document.getElementById('memory-result').textContent='';

  const pairs=[...MEM_EMOJIS,...MEM_EMOJIS];
  for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]];}
  memCards=pairs;

  const grid=document.getElementById('memory-grid'); grid.innerHTML='';
  pairs.forEach((emoji,idx)=>{
    const card=document.createElement('div'); card.className='memory-card'; card.dataset.idx=idx; card.dataset.emoji=emoji;
    card.innerHTML=`<div class="mc-inner"><div class="mc-front">🌹</div><div class="mc-back">${emoji}</div></div>`;
    card.onclick=()=>flipMemCard(card); grid.appendChild(card);
  });

  memStart=Date.now();
  memInterval=setInterval(()=>{const el=document.getElementById('memory-timer');if(el)el.textContent=Math.floor((Date.now()-memStart)/1000);},1000);
}

function flipMemCard(card){
  if(card.classList.contains('flipped')||card.classList.contains('matched')||memFlipped.length>=2) return;
  card.classList.add('flipped'); memFlipped.push(card);
  if(memFlipped.length===2){
    memMoves++; document.getElementById('memory-moves').textContent=memMoves;
    const [a,b]=memFlipped;
    if(a.dataset.emoji===b.dataset.emoji){
      a.classList.add('matched'); b.classList.add('matched'); memMatched++;
      document.getElementById('memory-pairs').textContent=memMatched;
      memFlipped=[]; launchConfetti();
      if(memMatched===8){
        clearInterval(memInterval);
        const elapsed=Math.floor((Date.now()-memStart)/1000);
        const score=Math.max(100,1000-memMoves*20-elapsed*5);
        document.getElementById('memory-result').innerHTML=`🎉 Hoàn thành! ${elapsed}s · ${memMoves} lượt · <strong>+${score}pt</strong>`;
        saveGameScore('memory',score,true,elapsed); multiFireworks(); showToast(`🃏 Xuất sắc! +${score}pt`,'🏆');
      }
    } else {
      setTimeout(()=>{a.classList.remove('flipped');b.classList.remove('flipped');memFlipped=[];},900);
    }
  }
}

/* ════════════════════════════════════════════
   ⌨️ TYPING LOVE
════════════════════════════════════════════ */
const TYPING_PHRASES=[
  'Chúc mừng ngày tám tháng ba','Bạn thật sự rất đặc biệt',
  'Hạnh phúc mãi mãi nhé bạn ơi','Lớp mười A bốn yêu bạn rất nhiều',
  'Tỏa sáng như ngôi sao xinh đẹp','Ngày của bạn thật tuyệt vời',
  'Cảm ơn vì đã luôn mỉm cười','Kim cương quý giá chính là bạn',
  'Chúc bạn luôn vui vẻ yêu đời','Bay cao như cánh bướm mùa xuân',
  'Diamond edition ba phiên bản mới','Tình yêu gửi đến người phụ nữ đẹp',
];
let typingScore=0,typingTimeLeft=30,typingInterval=null,typingStarted=false,typingCurIdx=0;

function startTyping(){
  typingScore=0; typingTimeLeft=30; typingStarted=false; typingCurIdx=Math.floor(Math.random()*TYPING_PHRASES.length);
  clearInterval(typingInterval);
  document.getElementById('typing-score').textContent='0';
  document.getElementById('typing-timer').textContent='30';
  document.getElementById('typing-wpm').textContent='0';
  document.getElementById('typing-feedback').textContent='';
  const inp=document.getElementById('typing-input'); if(inp){inp.value='';inp.disabled=false;inp.focus();}
  setTypingTarget();
  if(inp) inp.oninput=onTypingInput;
}

function setTypingTarget(){
  const el=document.getElementById('typing-target'); if(!el) return;
  el.textContent=TYPING_PHRASES[typingCurIdx%TYPING_PHRASES.length]; typingCurIdx++;
}

function onTypingInput(e){
  if(!typingStarted){
    typingStarted=true;
    typingInterval=setInterval(()=>{
      typingTimeLeft--;
      document.getElementById('typing-timer').textContent=typingTimeLeft;
      const elapsed=30-typingTimeLeft;
      if(elapsed>0) document.getElementById('typing-wpm').textContent=Math.round((typingScore/5)/(elapsed/60));
      if(typingTimeLeft<=0){clearInterval(typingInterval);endTyping();}
    },1000);
  }
  const input=e.target.value.trim();
  const target=document.getElementById('typing-target').textContent;
  if(input.toLowerCase()===target.toLowerCase()){
    typingScore+=target.length;
    document.getElementById('typing-score').textContent=typingScore;
    e.target.value='';
    document.getElementById('typing-feedback').style.color='#6ee7b7';
    document.getElementById('typing-feedback').textContent='✅ Đúng! Tiếp tục!';
    setTypingTarget();
    setTimeout(()=>{document.getElementById('typing-feedback').textContent='';},500);
  }
}

function endTyping(){
  const inp=document.getElementById('typing-input'); if(inp) inp.disabled=true;
  const wpm=Math.round((typingScore/5)/(30/60));
  document.getElementById('typing-feedback').style.color='#c8a84b';
  document.getElementById('typing-feedback').textContent=`⏱ Hết giờ! ${typingScore}pt · ${wpm} WPM`;
  saveGameScore('typing',typingScore,true,30);
  if(typingScore>30) showToast(`⌨️ WPM: ${wpm}! Tuyệt!`,'🏆');
}

/* ════════════════════════════════════════════
   🎹 PIANO LOVE (NEW!)
════════════════════════════════════════════ */
const PIANO_NOTES=[
  {note:'C4',label:'Đô',key:'A',freq:261.63,white:true},
  {note:'D4',label:'Rê',key:'S',freq:293.66,white:true},
  {note:'E4',label:'Mi',key:'D',freq:329.63,white:true},
  {note:'F4',label:'Fa',key:'F',freq:349.23,white:true},
  {note:'G4',label:'Sol',key:'G',freq:392.00,white:true},
  {note:'A4',label:'La',key:'H',freq:440.00,white:true},
  {note:'B4',label:'Si',key:'J',freq:493.88,white:true},
  {note:'C5',label:'Đô',key:'K',freq:523.25,white:true},
];
const BLACK_NOTES=[
  {note:'C#4',key:'W',freq:277.18,afterWhite:0},
  {note:'D#4',key:'E',freq:311.13,afterWhite:1},
  {note:'F#4',key:'T',freq:369.99,afterWhite:3},
  {note:'G#4',key:'Y',freq:415.30,afterWhite:4},
  {note:'A#4',key:'U',freq:466.16,afterWhite:5},
];

const SONGS={
  twinkle:[{freq:261.63,dur:300},{freq:261.63,dur:300},{freq:392,dur:300},{freq:392,dur:300},{freq:440,dur:300},{freq:440,dur:300},{freq:392,dur:600},{freq:349.23,dur:300},{freq:349.23,dur:300},{freq:329.63,dur:300},{freq:329.63,dur:300},{freq:293.66,dur:300},{freq:293.66,dur:300},{freq:261.63,dur:600}],
  birthday:[{freq:261.63,dur:250},{freq:261.63,dur:125},{freq:293.66,dur:400},{freq:261.63,dur:400},{freq:349.23,dur:400},{freq:329.63,dur:800},{freq:261.63,dur:250},{freq:261.63,dur:125},{freq:293.66,dur:400},{freq:261.63,dur:400},{freq:392,dur:400},{freq:349.23,dur:800}],
  '83melody':[{freq:440,dur:300},{freq:392,dur:300},{freq:440,dur:300},{freq:329.63,dur:600},{freq:349.23,dur:300},{freq:329.63,dur:300},{freq:293.66,dur:300},{freq:261.63,dur:600},{freq:293.66,dur:300},{freq:329.63,dur:300},{freq:349.23,dur:300},{freq:440,dur:900}],
};

let audioCtx=null;
function getAudioCtx(){if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();return audioCtx;}

function playNote(freq,dur=400){
  try {
    const ctx=getAudioCtx();
    const osc=ctx.createOscillator(); const gain=ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value=freq; osc.type='sine';
    gain.gain.setValueAtTime(.4,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur/1000+.3);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime+dur/1000+.4);
    // Show note
    const nd=document.getElementById('piano-note-display');
    if(nd){nd.style.transform='scale(1.4)';nd.style.filter='drop-shadow(0 0 12px #c8a84b)';setTimeout(()=>{nd.style.transform='scale(1)';nd.style.filter='none';},200);}
  } catch(_){}
}

function initPiano(){
  const kb=document.getElementById('piano-keyboard'); if(!kb) return;
  kb.innerHTML='';
  const nd=document.getElementById('piano-note-display'); if(nd) nd.textContent='🎵';

  const wrap=document.createElement('div');
  wrap.style.cssText='position:relative;display:flex;gap:3px;padding:10px 0;';

  PIANO_NOTES.forEach((n,i)=>{
    const key=document.createElement('button'); key.className='piano-key white';
    key.dataset.freq=n.freq; key.dataset.key=n.key; key.dataset.note=n.note;
    key.innerHTML=`<span>${n.label}</span><br><small style="font-size:.55rem;opacity:.6">${n.key}</small>`;
    key.onmousedown=()=>{key.classList.add('pressed');playNote(n.freq);const nd2=document.getElementById('piano-note-display');if(nd2)nd2.textContent=n.label;};
    key.onmouseup=()=>key.classList.remove('pressed');
    key.ontouchstart=e=>{e.preventDefault();key.classList.add('pressed');playNote(n.freq);};
    key.ontouchend=()=>key.classList.remove('pressed');
    wrap.appendChild(key);
  });

  // Black keys overlay
  BLACK_NOTES.forEach(n=>{
    const key=document.createElement('button'); key.className='piano-key black';
    key.dataset.freq=n.freq;
    key.style.cssText=`position:absolute;top:10px;left:${n.afterWhite*47+30}px;`;
    key.innerHTML=`<small style="font-size:.55rem;opacity:.5">${n.key}</small>`;
    key.onmousedown=()=>{key.classList.add('pressed');playNote(n.freq);};
    key.onmouseup=()=>key.classList.remove('pressed');
    key.ontouchstart=e=>{e.preventDefault();key.classList.add('pressed');playNote(n.freq);};
    key.ontouchend=()=>key.classList.remove('pressed');
    wrap.appendChild(key);
  });

  kb.appendChild(wrap);

  // Keyboard listeners
  const keyMap={};
  PIANO_NOTES.forEach(n=>keyMap[n.key]=n.freq);
  BLACK_NOTES.forEach(n=>keyMap[n.key]=n.freq);
  const handleKey=(e,press)=>{
    if(e.target.tagName==='INPUT') return;
    const freq=keyMap[e.key?.toUpperCase()];
    if(!freq) return;
    const btn=document.querySelector(`[data-freq="${freq}"]`);
    if(btn&&press){btn.classList.add('pressed');playNote(freq);}
    else if(btn&&!press) btn.classList.remove('pressed');
  };
  document.onkeydown=e=>handleKey(e,true);
  document.onkeyup=e=>handleKey(e,false);
}

let songPlaying=false;
function playSongSequence(name){
  if(songPlaying) return; songPlaying=true;
  const notes=SONGS[name]||[];
  let t=0;
  notes.forEach((n,i)=>{
    setTimeout(()=>{
      playNote(n.freq,n.dur);
      // Highlight key
      const btn=document.querySelector(`.piano-key[data-freq="${n.freq}"]`);
      if(btn){btn.classList.add('pressed');setTimeout(()=>btn.classList.remove('pressed'),n.dur*.8);}
      if(i===notes.length-1) setTimeout(()=>songPlaying=false,n.dur+200);
    },t);
    t+=n.dur+80;
  });
  showToast('🎹 Đang phát nhạc...','🎵');
  saveGameScore('piano',notes.length*5,true);
}

/* ════════════════════════════════════════════
   🎨 DRAW FLOWER (NEW!)
════════════════════════════════════════════ */
let drawColor='#cc2d56', brushSize=6, drawMouseDown=false;

function initDraw(){
  const canvas=document.getElementById('draw-canvas'); if(!canvas) return;
  canvas.width=340; canvas.height=260;
  const ctx=canvas.getContext('2d');
  // Draw template background
  ctx.fillStyle='rgba(10,4,20,.9)'; ctx.fillRect(0,0,340,260);
  ctx.fillStyle='rgba(200,168,75,.04)'; ctx.fillRect(0,0,340,260);
  // Hint text
  ctx.fillStyle='rgba(200,168,75,.15)'; ctx.font='italic 14px Cormorant Garamond,serif';
  ctx.textAlign='center'; ctx.fillText('Vẽ bó hoa tặng người bạn yêu quý 🌹',170,130);
  ctx.fillStyle='rgba(200,168,75,.08)'; ctx.font='40px serif'; ctx.fillText('🌸',160,90);

  let last={x:0,y:0};
  function getPos(e){const r=canvas.getBoundingClientRect();const t=e.touches?e.touches[0]:e;return{x:t.clientX-r.left,y:t.clientY-r.top};}
  canvas.onmousedown=e=>{drawMouseDown=true;last=getPos(e);ctx.beginPath();ctx.arc(last.x,last.y,brushSize/2,0,Math.PI*2);ctx.fillStyle=drawColor;ctx.fill();};
  canvas.onmousemove=e=>{
    if(!drawMouseDown) return;
    const pos=getPos(e);
    ctx.globalCompositeOperation='source-over';
    ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(pos.x,pos.y);
    ctx.strokeStyle=drawColor; ctx.lineWidth=brushSize; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.stroke(); last=pos;
  };
  canvas.onmouseup=()=>drawMouseDown=false;
  canvas.ontouchstart=e=>{e.preventDefault();drawMouseDown=true;last=getPos(e);ctx.beginPath();ctx.arc(last.x,last.y,brushSize/2,0,Math.PI*2);ctx.fillStyle=drawColor;ctx.fill();};
  canvas.ontouchmove=e=>{
    e.preventDefault(); if(!drawMouseDown) return;
    const pos=getPos(e);
    ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(pos.x,pos.y);
    ctx.strokeStyle=drawColor; ctx.lineWidth=brushSize; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.stroke(); last=pos;
  };
  canvas.ontouchend=()=>drawMouseDown=false;
}

function setDrawColor(btn){
  drawColor=btn.dataset.color;
  document.querySelectorAll('.draw-color').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}
function setBrushSize(v){brushSize=parseInt(v);}
function clearDrawCanvas(){
  const canvas=document.getElementById('draw-canvas'); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='rgba(10,4,20,.9)'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='rgba(200,168,75,.15)'; ctx.font='italic 14px Cormorant Garamond,serif';
  ctx.textAlign='center'; ctx.fillText('Vẽ bó hoa tặng người bạn yêu quý 🌹',170,130);
}
function downloadDrawing(){
  const canvas=document.getElementById('draw-canvas'); if(!canvas) return;
  const a=document.createElement('a'); a.download='hoa-8-3-ban-ve.png'; a.href=canvas.toDataURL(); a.click();
  showToast('💾 Đã lưu tranh vẽ!','🎨');
  saveGameScore('draw',100,true);
}
