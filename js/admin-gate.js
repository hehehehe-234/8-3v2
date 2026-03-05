/* ============================================================
   🔐 ADMIN GATE CONTROLS — admin-gate.js
   Quản lý trạng thái mở/đóng web từ admin dashboard
   Trạng thái lưu localStorage key: site_gate_state
============================================================ */

const GATE_KEY = 'site_gate_state';
const DEFAULT_OPEN_AT = new Date('2026-03-08T00:00:00');

/* ── Đọc trạng thái ── */
function gateGetState() {
  try {
    const raw = localStorage.getItem(GATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { mode: 'countdown' };
}

/* ── Ghi trạng thái ── */
function gateSetState(state) {
  localStorage.setItem(GATE_KEY, JSON.stringify(state));
  renderGateBadge();
}

/* ── Cập nhật badge trạng thái ── */
function renderGateBadge() {
  const badge = document.getElementById('gate-status-badge');
  if (!badge) return;
  const st = gateGetState();
  const openAt = st.openAt ? new Date(st.openAt) : DEFAULT_OPEN_AT;
  const now    = new Date();

  badge.className = 'gate-status-badge';
  if (st.mode === 'open') {
    badge.classList.add('gate-status-open');
    badge.innerHTML = '🟢 Đang mở';
  } else if (st.mode === 'closed') {
    badge.classList.add('gate-status-closed');
    badge.innerHTML = '🔴 Đang đóng';
  } else {
    /* countdown */
    if (now >= openAt) {
      badge.classList.add('gate-status-open');
      badge.innerHTML = '🟢 Đã hết đếm ngược — Mở tự động';
    } else {
      badge.classList.add('gate-status-countdown');
      badge.innerHTML = '⏱ Đếm ngược đến 8/3/2026';
    }
  }
}

/* ── Admin: Mở ngay ── */
window.adminOpenSite = function () {
  gateSetState({ mode: 'open' });
  cancelCloseSite();
  showToast('✅ Đã mở web cho người dùng!');
};

/* ── Admin: Đặt lại đếm ngược ── */
window.adminResetCountdown = function () {
  gateSetState({ mode: 'countdown' });
  cancelCloseSite();
  showToast('⏱ Đã đặt lại — Web sẽ tự mở lúc 00:00 ngày 8/3/2026');
};

/* ── Admin: Đóng — bước 1: hiện ô nhập thông báo ── */
window.adminCloseSitePrompt = function () {
  const row = document.getElementById('gate-close-msg-row');
  if (row) row.style.display = 'flex';
};

/* ── Admin: Đóng — bước 2: xác nhận ── */
window.adminCloseSiteConfirm = function () {
  const inp = document.getElementById('gate-close-msg-input');
  const msg = inp ? inp.value.trim() : '';
  gateSetState({
    mode: 'closed',
    closedMsg: msg || 'Trang web hiện đang tạm đóng. Vui lòng quay lại sau.',
  });
  cancelCloseSite();
  showToast('🔒 Đã đóng web! Người dùng sẽ thấy màn hình khóa.');
};

/* ── Hủy đóng ── */
window.cancelCloseSite = function () {
  const row = document.getElementById('gate-close-msg-row');
  if (row) row.style.display = 'none';
  const inp = document.getElementById('gate-close-msg-input');
  if (inp) inp.value = '';
};

/* ── Init khi dash hiển thị ── */
(function waitForDash() {
  /* Gọi renderGateBadge sau khi admin đăng nhập */
  const origShowDash = window.showDash;
  window.showDash = function () {
    origShowDash();
    renderGateBadge();
  };
  /* Nếu đã đăng nhập sẵn */
  const dash = document.getElementById('dash-section');
  if (dash && dash.style.display !== 'none') {
    renderGateBadge();
  }
  /* Cập nhật badge mỗi 5s */
  setInterval(renderGateBadge, 5000);
})();
