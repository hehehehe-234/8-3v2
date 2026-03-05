/* ═══════════════════════════════════════════════════════════════
   ⚙️  ADMIN ULTRA v2 EXTRA
   Thêm: Tab Messages, Game Scores, Settings, Category/ColorTheme
═══════════════════════════════════════════════════════════════ */

/* ────────────────────────────────────────────
   INJECT EXTRA TABS INTO ADMIN DASHBOARD
──────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  injectAdminV2Tabs();
  upgradeWishModal();
});

function injectAdminV2Tabs() {
  const tabsContainer = document.querySelector('.admin-tabs') || document.querySelector('.admin-nav-tabs');
  if (!tabsContainer) return;

  // Add new tabs
  const newTabs = [
    { id: 'tab-messages',  label: '💌 Tin nhắn', panel: 'panel-messages' },
    { id: 'tab-scores',    label: '🏆 Game Scores', panel: 'panel-scores' },
    { id: 'tab-settings',  label: '⚙️ Cài đặt', panel: 'panel-settings' },
  ];

  newTabs.forEach(tab => {
    if (document.getElementById(tab.id)) return;
    const btn = document.createElement('button');
    btn.id = tab.id;
    btn.className = 'admin-tab';
    btn.textContent = tab.label;
    btn.onclick = () => switchAdminTab(tab.panel, btn);
    tabsContainer.appendChild(btn);
  });

  // Inject panels after existing content
  const dashSection = document.getElementById('dash-section');
  if (!dashSection) return;

  if (!document.getElementById('panel-messages')) {
    dashSection.insertAdjacentHTML('beforeend', buildMessagesPanel());
  }
  if (!document.getElementById('panel-scores')) {
    dashSection.insertAdjacentHTML('beforeend', buildScoresPanel());
  }
  if (!document.getElementById('panel-settings')) {
    dashSection.insertAdjacentHTML('beforeend', buildSettingsPanel());
  }
}

function switchAdminTab(panelId, btn) {
  // Hide all extra panels
  ['panel-messages','panel-scores','panel-settings'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  // Deactivate tab buttons
  document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const panel = document.getElementById(panelId);
  if (panel) {
    panel.style.display = 'block';
    // Load data
    if (panelId === 'panel-messages') loadAdminMessages();
    if (panelId === 'panel-scores')   loadAdminScores();
    if (panelId === 'panel-settings') loadAdminSettings();
  }
}

/* ────────────────────────────────────────────
   MESSAGES PANEL HTML
──────────────────────────────────────────── */
function buildMessagesPanel() {
  return `
  <div id="panel-messages" class="admin-section" style="display:none">
    <div class="section-header">
      <span class="section-icon">💌</span>
      <div>
        <div class="section-title">Tin nhắn cá nhân</div>
        <div class="section-sub">Gửi tin nhắn riêng đến từng bạn hoặc tất cả mọi người.</div>
      </div>
      <button class="btn-add-wish" onclick="openAddMessageModal()" style="margin-left:auto">✦ Thêm tin nhắn</button>
    </div>
    <div id="messages-admin-list" class="admin-messages-list">
      <div class="admin-empty">Đang tải...</div>
    </div>
  </div>

  <!-- Message Modal -->
  <div class="modal-overlay" id="modal-message">
    <div class="admin-modal" onclick="event.stopPropagation()">
      <button class="modal-close" onclick="document.getElementById('modal-message').classList.remove('open')">✕</button>
      <div class="modal-title">💌 Gửi tin nhắn cá nhân</div>
      <input type="hidden" id="msg-id"/>
      <div class="form-group">
        <label class="form-label">Gửi đến (để trống = tất cả)</label>
        <input type="text" id="msg-to" class="form-input" placeholder="Tên người nhận hoặc để trống cho tất cả"/>
      </div>
      <div class="form-group">
        <label class="form-label">Từ</label>
        <input type="text" id="msg-from" class="form-input" value="Các bạn nam 10A4"/>
      </div>
      <div class="form-group">
        <label class="form-label">Tiêu đề (không bắt buộc)</label>
        <input type="text" id="msg-subject" class="form-input" placeholder="Tiêu đề tin nhắn..."/>
      </div>
      <div class="form-group">
        <label class="form-label">Nội dung</label>
        <textarea id="msg-content" class="form-textarea" placeholder="Nội dung tin nhắn..."></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Mức độ ưu tiên</label>
        <select id="msg-priority" class="form-select">
          <option value="normal">💌 Bình thường</option>
          <option value="high">⭐ Cao</option>
          <option value="vip">👑 VIP</option>
        </select>
      </div>
      <div class="modal-actions">
        <button class="btn-modal-cancel" onclick="document.getElementById('modal-message').classList.remove('open')">Hủy</button>
        <button class="btn-modal-save" onclick="saveAdminMessage()">
          <span>Gửi tin nhắn</span>
          <div class="btn-enter-shine"></div>
        </button>
      </div>
    </div>
  </div>`;
}

/* ────────────────────────────────────────────
   SCORES PANEL HTML
──────────────────────────────────────────── */
function buildScoresPanel() {
  return `
  <div id="panel-scores" class="admin-section" style="display:none">
    <div class="section-header">
      <span class="section-icon">🏆</span>
      <div>
        <div class="section-title">Bảng điểm Mini Games</div>
        <div class="section-sub">Xem điểm và lượt chơi của tất cả người dùng.</div>
      </div>
      <button class="btn-add-wish" onclick="clearAllScores()" style="margin-left:auto;background:rgba(204,45,86,.2);border-color:rgba(204,45,86,.4)">🗑 Xóa tất cả</button>
    </div>
    <div class="scores-filter-row">
      <select id="scores-game-filter" class="form-select" style="width:auto;min-width:160px" onchange="loadAdminScores()">
        <option value="">Tất cả game</option>
        <option value="quiz">🧠 Quiz</option>
        <option value="spin">🎡 Spin</option>
        <option value="scratch">🎰 Scratch</option>
        <option value="flower">🌸 Flower</option>
        <option value="memory">🃏 Memory</option>
        <option value="typing">⌨️ Typing</option>
      </select>
    </div>
    <div class="admin-table-wrap" style="overflow-x:auto">
      <table class="admin-table">
        <thead><tr>
          <th>#</th><th>Tên</th><th>Game</th><th>Điểm</th><th>Hoàn thành</th><th>Thời gian</th><th>Ngày</th>
        </tr></thead>
        <tbody id="scores-tbody"><tr><td colspan="7" class="admin-empty">Đang tải...</td></tr></tbody>
      </table>
    </div>
  </div>`;
}

/* ────────────────────────────────────────────
   SETTINGS PANEL HTML
──────────────────────────────────────────── */
function buildSettingsPanel() {
  return `
  <div id="panel-settings" class="admin-section" style="display:none">
    <div class="section-header">
      <span class="section-icon">⚙️</span>
      <div>
        <div class="section-title">Cài đặt Website</div>
        <div class="section-sub">Thay đổi cấu hình động của website.</div>
      </div>
    </div>
    <div id="settings-form" class="settings-form">
      <div class="admin-empty">Đang tải...</div>
    </div>
    <div style="text-align:center;margin-top:24px">
      <button class="btn-modal-save" onclick="saveAdminSettings()">
        <span>💾 Lưu cài đặt</span>
        <div class="btn-enter-shine"></div>
      </button>
    </div>
  </div>`;
}

/* ────────────────────────────────────────────
   UPGRADE WISH MODAL (category, color_theme, pinned)
──────────────────────────────────────────── */
function upgradeWishModal() {
  const modal = document.getElementById('modal-msg');
  if (!modal) return;
  const statusGroup = modal.querySelector('#modal-status')?.closest('.form-group');
  if (!statusGroup) return;

  // Only inject once
  if (document.getElementById('modal-category')) return;

  statusGroup.insertAdjacentHTML('afterend', `
    <div class="form-group">
      <label class="form-label">Danh mục</label>
      <select id="modal-category" class="form-select">
        <option value="general">💬 Chung</option>
        <option value="special">⭐ Đặc biệt</option>
        <option value="vip">💎 VIP</option>
        <option value="secret">🔮 Bí mật</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Màu chủ đề</label>
      <select id="modal-color-theme" class="form-select">
        <option value="rose">🌹 Rose</option>
        <option value="gold">💛 Gold</option>
        <option value="violet">💜 Violet</option>
        <option value="pink">🌸 Pink</option>
        <option value="emerald">💚 Emerald</option>
      </select>
    </div>
    <div class="form-group" style="display:flex;align-items:center;gap:12px">
      <input type="checkbox" id="modal-pinned" style="width:18px;height:18px;accent-color:#c8a84b"/>
      <label class="form-label" style="margin:0;cursor:pointer" for="modal-pinned">📌 Ghim lời chúc này lên đầu</label>
    </div>
  `);

  // Patch saveMessage to include new fields
  const origSave = window.saveMessage;
  window.saveMessage = async function() {
    const id = document.getElementById('modal-id')?.value;
    const author = document.getElementById('modal-author')?.value?.trim();
    const content = document.getElementById('modal-content')?.value?.trim();
    const status = document.getElementById('modal-status')?.value || 'active';
    const category = document.getElementById('modal-category')?.value || 'general';
    const colorTheme = document.getElementById('modal-color-theme')?.value || 'rose';
    const isPinned = document.getElementById('modal-pinned')?.checked || false;

    if (!author || !content) { showToast('⚠️ Vui lòng điền đầy đủ thông tin!', '⚠️'); return; }

    const payload = { author, content, status, category, color_theme: colorTheme, is_pinned: isPinned };
    try {
      if (id) {
        await sb.from('wishes').update(payload).eq('id', id);
        showToast('✅ Đã cập nhật lời chúc!', '✅');
      } else {
        await sb.from('wishes').insert(payload);
        showToast('✅ Đã thêm lời chúc mới!', '✅');
      }
      document.getElementById('modal-msg').classList.remove('open');
      if (window.loadWishes) await window.loadWishes();
      if (window.loadAllWishes) await window.loadAllWishes();
    } catch(e) {
      showToast('❌ Lỗi: ' + e.message, '❌');
    }
  };

  // Patch editWish/openEditModal to fill new fields
  const origEdit = window.editWish;
  window.editWish = function(id) {
    if (origEdit) origEdit(id);
    // Set new fields after short delay
    setTimeout(() => {
      const wish = window._adminWishes?.find(w => w.id === id);
      if (!wish) return;
      const catEl = document.getElementById('modal-category');
      const colEl = document.getElementById('modal-color-theme');
      const pinEl = document.getElementById('modal-pinned');
      if (catEl) catEl.value = wish.category || 'general';
      if (colEl) colEl.value = wish.color_theme || 'rose';
      if (pinEl) pinEl.checked = !!wish.is_pinned;
    }, 150);
  };
}

/* ────────────────────────────────────────────
   MESSAGES CRUD
──────────────────────────────────────────── */
async function loadAdminMessages() {
  const list = document.getElementById('messages-admin-list');
  if (!list) return;
  list.innerHTML = '<div class="admin-empty">Đang tải...</div>';
  try {
    const { data } = await sb.from('messages').select('*').order('created_at', { ascending: false }).limit(50);
    if (!data || !data.length) {
      list.innerHTML = '<div class="admin-empty">Chưa có tin nhắn nào.</div>';
      return;
    }
    const icons = { vip:'👑', high:'⭐', normal:'💌' };
    list.innerHTML = data.map(m => `
      <div class="admin-msg-item">
        <div class="ami-header">
          <span class="ami-priority">${icons[m.priority]||'💌'}</span>
          <span class="ami-to">Đến: <strong>${escAdminHtml(m.to_name || 'all')}</strong></span>
          <span class="ami-from">Từ: ${escAdminHtml(m.from_name)}</span>
          <span class="ami-read">${m.is_read ? '👁 Đã đọc' : '🔵 Chưa đọc'}</span>
          <button class="btn-icon-del" onclick="deleteAdminMessage(${m.id})" title="Xóa">🗑</button>
        </div>
        ${m.subject ? `<div class="ami-subject">${escAdminHtml(m.subject)}</div>` : ''}
        <div class="ami-content">${escAdminHtml(m.content)}</div>
        <div class="ami-date">${new Date(m.created_at).toLocaleString('vi-VN')}</div>
      </div>`).join('');
  } catch(e) {
    list.innerHTML = '<div class="admin-empty">Lỗi kết nối Supabase.</div>';
  }
}

function openAddMessageModal() {
  ['msg-id','msg-to','msg-subject','msg-content'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('msg-from').value = 'Các bạn nam 10A4';
  document.getElementById('msg-priority').value = 'normal';
  document.getElementById('modal-message').classList.add('open');
}

async function saveAdminMessage() {
  const to   = document.getElementById('msg-to')?.value?.trim() || 'all';
  const from = document.getElementById('msg-from')?.value?.trim() || 'Các bạn nam 10A4';
  const subj = document.getElementById('msg-subject')?.value?.trim() || null;
  const cont = document.getElementById('msg-content')?.value?.trim();
  const prio = document.getElementById('msg-priority')?.value || 'normal';

  if (!cont) { showToast('⚠️ Vui lòng nhập nội dung!', '⚠️'); return; }

  try {
    await sb.from('messages').insert({ to_name: to, from_name: from, subject: subj, content: cont, priority: prio, scheduled_at: new Date().toISOString() });
    showToast('✅ Đã gửi tin nhắn!', '💌');
    document.getElementById('modal-message').classList.remove('open');
    loadAdminMessages();
  } catch(e) {
    showToast('❌ Lỗi: ' + e.message, '❌');
  }
}

async function deleteAdminMessage(id) {
  if (!confirm('Xóa tin nhắn này?')) return;
  try {
    await sb.from('messages').delete().eq('id', id);
    showToast('🗑 Đã xóa!', '🗑');
    loadAdminMessages();
  } catch(e) { showToast('❌ Lỗi!', '❌'); }
}

/* ────────────────────────────────────────────
   GAME SCORES
──────────────────────────────────────────── */
async function loadAdminScores() {
  const tbody = document.getElementById('scores-tbody');
  if (!tbody) return;
  const gameFilter = document.getElementById('scores-game-filter')?.value;
  tbody.innerHTML = '<tr><td colspan="7" class="admin-empty">Đang tải...</td></tr>';
  try {
    let q = sb.from('game_scores').select('*').order('score', { ascending: false }).limit(100);
    if (gameFilter) q = q.eq('game_type', gameFilter);
    const { data } = await q;
    if (!data || !data.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="admin-empty">Chưa có điểm nào.</td></tr>';
      return;
    }
    const gameLabels = { quiz:'🧠 Quiz', spin:'🎡 Spin', scratch:'🎰 Scratch', flower:'🌸 Flower', memory:'🃏 Memory', typing:'⌨️ Typing' };
    tbody.innerHTML = data.map((row, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escAdminHtml(row.user_name)}</td>
        <td>${gameLabels[row.game_type]||row.game_type}</td>
        <td><strong style="color:#c8a84b">${row.score}</strong></td>
        <td>${row.completed ? '✅' : '⏳'}</td>
        <td>${row.time_spent ? row.time_spent + 's' : '—'}</td>
        <td>${new Date(row.created_at).toLocaleDateString('vi-VN')}</td>
      </tr>`).join('');
  } catch(e) {
    tbody.innerHTML = '<tr><td colspan="7" class="admin-empty">Lỗi kết nối.</td></tr>';
  }
}

async function clearAllScores() {
  if (!confirm('Xóa TẤT CẢ điểm game? Hành động này không thể hoàn tác!')) return;
  try {
    await sb.from('game_scores').delete().neq('id', 0);
    showToast('🗑 Đã xóa tất cả điểm!', '🗑');
    loadAdminScores();
  } catch(e) { showToast('❌ Lỗi!', '❌'); }
}

/* ────────────────────────────────────────────
   SITE SETTINGS
──────────────────────────────────────────── */
const SETTINGS_META = [
  { key: 'gate_mode',         label: 'Chế độ cổng',       type: 'select', options: [{v:'open',l:'✅ Mở'},{v:'countdown',l:'⏱ Đếm ngược'},{v:'closed',l:'🔒 Đóng'}] },
  { key: 'gate_target_date',  label: 'Ngày mục tiêu',     type: 'datetime' },
  { key: 'gate_close_msg',    label: 'Thông báo khi đóng',type: 'text' },
  { key: 'class_name',        label: 'Tên lớp',           type: 'text' },
  { key: 'event_title',       label: 'Tiêu đề sự kiện',   type: 'text' },
  { key: 'music_enabled',     label: 'Bật nhạc mặc định', type: 'select', options: [{v:'true',l:'✅ Bật'},{v:'false',l:'❌ Tắt'}] },
  { key: 'confetti_level',    label: 'Cấp độ confetti',   type: 'select', options: [{v:'low',l:'⬇ Thấp'},{v:'medium',l:'➡ Vừa'},{v:'high',l:'⬆ Cao'}] },
  { key: 'show_leaderboard',  label: 'Hiện bảng xếp hạng',type: 'select', options: [{v:'true',l:'✅ Có'},{v:'false',l:'❌ Không'}] },
  { key: 'max_wishes_display',label: 'Số lời chúc hiển thị',type: 'number' },
];

async function loadAdminSettings() {
  const form = document.getElementById('settings-form');
  if (!form) return;
  try {
    const { data } = await sb.from('site_config').select('*');
    const cfg = {};
    (data||[]).forEach(r => cfg[r.key] = r.value);

    form.innerHTML = SETTINGS_META.map(s => {
      const val = cfg[s.key] || '';
      if (s.type === 'select') {
        const opts = s.options.map(o => `<option value="${o.v}" ${val===o.v?'selected':''}>${o.l}</option>`).join('');
        return `<div class="form-group">
          <label class="form-label">${s.label}</label>
          <select id="cfg-${s.key}" class="form-select">${opts}</select>
        </div>`;
      }
      if (s.type === 'datetime') {
        return `<div class="form-group">
          <label class="form-label">${s.label}</label>
          <input type="datetime-local" id="cfg-${s.key}" class="form-input" value="${val.slice(0,16)}"/>
        </div>`;
      }
      if (s.type === 'number') {
        return `<div class="form-group">
          <label class="form-label">${s.label}</label>
          <input type="number" id="cfg-${s.key}" class="form-input" value="${val}" min="1" max="20"/>
        </div>`;
      }
      return `<div class="form-group">
        <label class="form-label">${s.label}</label>
        <input type="text" id="cfg-${s.key}" class="form-input" value="${escAdminHtml(val)}"/>
      </div>`;
    }).join('');
  } catch(e) {
    form.innerHTML = '<div class="admin-empty">Lỗi tải cài đặt. Kiểm tra Supabase.</div>';
  }
}

async function saveAdminSettings() {
  const updates = SETTINGS_META.map(s => {
    const el = document.getElementById(`cfg-${s.key}`);
    return el ? { key: s.key, value: el.value } : null;
  }).filter(Boolean);

  try {
    for (const upd of updates) {
      await sb.from('site_config').upsert({ key: upd.key, value: upd.value });
    }
    showToast('✅ Đã lưu cài đặt!', '⚙️');
  } catch(e) {
    showToast('❌ Lỗi lưu cài đặt: ' + e.message, '❌');
  }
}

/* ────────────────────────────────────────────
   HELPER
──────────────────────────────────────────── */
function escAdminHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* Keep reference for editWish patching */
if (!window._adminWishes) window._adminWishes = [];
const _origLoadAll = window.loadAllWishes;
window.loadAllWishes = async function() {
  if (_origLoadAll) {
    const res = await _origLoadAll();
    // Store reference
    try {
      const { data } = await sb.from('wishes').select('*').order('is_pinned', { ascending: false });
      window._adminWishes = data || [];
    } catch(_) {}
    return res;
  }
};
