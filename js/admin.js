/* ============================================================
   🌹 VIP — admin.js
   Login · Dashboard · CRUD · Modal
============================================================ */

/* ============================================================
   CUSTOM CURSOR (admin)
============================================================ */
(function () {
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;
  let mx = -100, my = -100, rx = -100, ry = -100;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() {
    dot.style.left  = mx + 'px'; dot.style.top  = my + 'px';
    rx += (mx - rx) * .14; ry += (my - ry) * .14;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('button, a, input, textarea, select, .stat-card, .admin-table tbody tr').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
})();

/* ============================================================
   LOGIN
============================================================ */
const loginSection = document.getElementById('login-section');
const dashSection  = document.getElementById('dash-section');

if (sessionStorage.getItem('admin_auth') === 'true') showDash();

document.getElementById('admin-pass').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleAdminLogin();
});

function handleAdminLogin() {
  const u   = document.getElementById('admin-user').value.trim();
  const p   = document.getElementById('admin-pass').value;
  const err = document.getElementById('admin-login-err');
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    sessionStorage.setItem('admin_auth', 'true');
    err.textContent = '';
    showDash();
  } else {
    err.textContent = '✕ Sai thông tin đăng nhập';
    document.getElementById('admin-pass').value = '';
    /* shake effect */
    const card = document.querySelector('.login-card');
    card.style.animation = 'none';
    card.style.transform = 'translateX(-8px)';
    setTimeout(() => { card.style.transform = 'translateX(8px)'; }, 80);
    setTimeout(() => { card.style.transform = 'translateX(-5px)'; }, 160);
    setTimeout(() => { card.style.transform = ''; }, 240);
  }
}

function handleLogout() {
  sessionStorage.removeItem('admin_auth');
  loginSection.style.display = 'flex';
  dashSection.style.display  = 'none';
  document.getElementById('admin-user').value = '';
  document.getElementById('admin-pass').value = '';
}

function showDash() {
  loginSection.style.display = 'none';
  dashSection.style.display  = 'block';
  loadAdminData();
}

/* ============================================================
   DATA
============================================================ */
let allMessages = [];

async function loadAdminData() {
  document.getElementById('admin-tbody').innerHTML =
    `<tr><td colspan="6" class="admin-empty">Đang tải dữ liệu…</td></tr>`;
  try {
    const { data, error } = await sb
      .from('wishes').select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    allMessages = data || [];
    updateStats();
    renderTable(allMessages);
    /* re-attach cursor for new rows */
    setTimeout(() => {
      document.querySelectorAll('.admin-table tbody tr, .btn-tbl').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
    }, 100);
  } catch (e) {
    document.getElementById('admin-tbody').innerHTML =
      `<tr><td colspan="6" class="admin-empty">⚠️ ${escHtml(e.message)}</td></tr>`;
  }
}

function updateStats() {
  const total   = allMessages.length;
  const active  = allMessages.filter(m => m.status === 'active').length;
  const hidden  = allMessages.filter(m => m.status === 'hidden').length;
  const authors = [...new Set(allMessages.map(m => m.author))].length;
  animateCount('stat-total',   total);
  animateCount('stat-active',  active);
  animateCount('stat-hidden',  hidden);
  animateCount('stat-authors', authors);
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  const start = parseInt(el.textContent) || 0;
  const dur = 600, step = 16;
  let current = start, elapsed = 0;
  const timer = setInterval(() => {
    elapsed += step;
    current = Math.round(start + (target - start) * Math.min(elapsed / dur, 1));
    el.textContent = current;
    if (elapsed >= dur) clearInterval(timer);
  }, step);
}

function filterTable() {
  const q = document.getElementById('admin-search').value.toLowerCase();
  const f = document.getElementById('admin-filter').value;
  const filtered = allMessages.filter(m => {
    const matchQ = m.author.toLowerCase().includes(q) || m.content.toLowerCase().includes(q);
    const matchF = f === 'all' || m.status === f;
    return matchQ && matchF;
  });
  renderTable(filtered);
}

function renderTable(data) {
  const tbody = document.getElementById('admin-tbody');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="admin-empty">Không tìm thấy kết quả nào.</td></tr>`;
    return;
  }
  tbody.innerHTML = data.map((m, i) => `
    <tr>
      <td class="td-num">${String(i + 1).padStart(2, '0')}</td>
      <td class="td-author">${escHtml(m.author)}</td>
      <td class="td-msg">${escHtml(m.content)}</td>
      <td class="td-time">${fmtDate(m.created_at)}</td>
      <td class="td-status">
        <span class="badge ${m.status === 'active' ? 'badge-active' : 'badge-hidden'}">
          ${m.status === 'active' ? 'Hiển thị' : 'Đã ẩn'}
        </span>
      </td>
      <td class="td-actions">
        <button class="btn-tbl btn-tbl-edit" onclick="openEditModal(${m.id})">✏️</button>
        ${m.status === 'active'
          ? `<button class="btn-tbl btn-tbl-hide" onclick="toggleStatus(${m.id},'hidden')">🚫 Ẩn</button>`
          : `<button class="btn-tbl btn-tbl-show" onclick="toggleStatus(${m.id},'active')">✅ Hiện</button>`}
        <button class="btn-tbl btn-tbl-del" onclick="deleteMsg(${m.id})">🗑️</button>
      </td>
    </tr>
  `).join('');
}

async function toggleStatus(id, status) {
  const { error } = await sb.from('wishes').update({ status }).eq('id', id);
  if (error) { showToast('❌ ' + error.message); return; }
  showToast(status === 'active' ? '✅ Đã hiện lời chúc' : '🚫 Đã ẩn lời chúc');
  await loadAdminData();
}

async function deleteMsg(id) {
  if (!confirm('Xác nhận xóa lời chúc này?')) return;
  const { error } = await sb.from('wishes').delete().eq('id', id);
  if (error) { showToast('❌ ' + error.message); return; }
  showToast('🗑️ Đã xóa thành công');
  await loadAdminData();
}

/* ============================================================
   MODAL
============================================================ */
function openAddModal() {
  document.getElementById('modal-title').textContent  = '✦ Thêm lời chúc mới';
  document.getElementById('modal-id').value           = '';
  document.getElementById('modal-author').value       = '';
  document.getElementById('modal-content').value      = '';
  document.getElementById('modal-status').value       = 'active';
  document.getElementById('modal-msg').classList.add('open');
}
function openEditModal(id) {
  const m = allMessages.find(x => x.id === id);
  if (!m) return;
  document.getElementById('modal-title').textContent  = '✦ Chỉnh sửa lời chúc';
  document.getElementById('modal-id').value           = m.id;
  document.getElementById('modal-author').value       = m.author;
  document.getElementById('modal-content').value      = m.content;
  document.getElementById('modal-status').value       = m.status;
  document.getElementById('modal-msg').classList.add('open');
}
function closeModal() {
  document.getElementById('modal-msg').classList.remove('open');
}
document.getElementById('modal-msg').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

async function saveMessage() {
  const id      = document.getElementById('modal-id').value;
  const author  = document.getElementById('modal-author').value.trim();
  const content = document.getElementById('modal-content').value.trim();
  const status  = document.getElementById('modal-status').value;
  if (!author || !content) { showToast('⚠️ Vui lòng điền đầy đủ thông tin'); return; }

  let error;
  if (id) {
    ({ error } = await sb.from('wishes').update({ author, content, status }).eq('id', id));
  } else {
    ({ error } = await sb.from('wishes').insert({ author, content, status }));
  }
  if (error) { showToast('❌ ' + error.message); return; }
  showToast(id ? '✅ Đã cập nhật lời chúc' : '✅ Đã thêm lời chúc mới');
  closeModal();
  await loadAdminData();
}

/* ============================================================
   HELPERS
============================================================ */
function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('vi-VN', {
    day:'2-digit', month:'2-digit', year:'numeric',
    hour:'2-digit', minute:'2-digit'
  });
}
let _toastT;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(_toastT);
  _toastT = setTimeout(() => t.classList.remove('show'), 3200);
}
