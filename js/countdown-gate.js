/* ─ Countdown Gate v3 ─ */
(async function initGate() {
  try {
    const { data } = await sb.from('site_config').select('key,value');
    if (!data) return;
    const cfg = {};
    data.forEach(r => cfg[r.key] = r.value);
    const mode = cfg['gate_mode'] || 'open';

    if (mode === 'open') return;

    const gate = document.getElementById('countdown-gate');
    if (!gate) return;

    if (mode === 'closed') {
      const msg = document.getElementById('gate-closed-msg');
      if (msg) { msg.textContent = cfg['gate_close_msg'] || 'Website đang bảo trì. Vui lòng quay lại sau!'; msg.style.display = 'block'; }
      gate.style.display = 'flex'; return;
    }

    if (mode === 'countdown') {
      gate.style.display = 'flex';
      const target = new Date(cfg['gate_target_date'] || '2026-03-08T00:00:00+07:00');

      function renderGate() {
        const diff = target - new Date();
        if (diff <= 0) { gate.style.display = 'none'; return; }
        const boxes = document.getElementById('gate-countdown-boxes');
        if (!boxes) return;
        const parts = [
          { n: Math.floor(diff/864e5), l: 'Ngày' },
          { n: Math.floor(diff/36e5)%24, l: 'Giờ' },
          { n: Math.floor(diff/6e4)%60, l: 'Phút' },
          { n: Math.floor(diff/1e3)%60, l: 'Giây' },
        ];
        boxes.innerHTML = parts.map(p => `<div class="cd-box" style="background:rgba(10,5,20,.6);border:1px solid rgba(200,168,75,.25);border-radius:16px;padding:12px 16px;text-align:center;"><div class="cd-num" style="font-family:Cinzel,serif;font-size:2rem;color:#c8a84b">${String(p.n).padStart(2,'0')}</div><div class="cd-unit" style="font-size:.65rem;letter-spacing:.12em;color:rgba(200,168,75,.5);text-transform:uppercase">${p.l}</div></div>`).join('');
      }
      renderGate(); setInterval(renderGate, 1000);
    }
  } catch (_) {}
})();
