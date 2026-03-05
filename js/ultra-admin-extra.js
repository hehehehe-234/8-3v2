/* ═══════════════════════════════════════════════
   ⚜️ ULTRA ADMIN EXTRA — Export CSV, enhanced table
═══════════════════════════════════════════════ */

// Override renderTable to use new badge/action styles
window._origRenderTable = window.renderTable;

function renderAdminRow(msg, idx) {
  const statusBadge = msg.status === 'active'
    ? '<span class="badge-active">✅ Hiển thị</span>'
    : '<span class="badge-hidden">🚫 Ẩn</span>';
  const toggleBtn = msg.status === 'active'
    ? `<button class="btn-action btn-action-hide" onclick="toggleStatus('${msg.id}','hidden')">Ẩn</button>`
    : `<button class="btn-action btn-action-show" onclick="toggleStatus('${msg.id}','active')">Hiện</button>`;
  return `<tr>
    <td>${idx+1}</td>
    <td class="author-cell">${escHtmlAdmin(msg.author)}</td>
    <td class="content-cell" title="${escHtmlAdmin(msg.content)}">${escHtmlAdmin(msg.content)}</td>
    <td class="time-cell">${fmtDateAdmin(msg.created_at)}</td>
    <td>${statusBadge}</td>
    <td>
      <div class="action-btns">
        <button class="btn-action btn-action-edit" onclick="openEditModal('${msg.id}','${escHtmlAdmin(msg.author)}','${escHtmlAdmin(msg.content)}','${msg.status}')">✏️ Sửa</button>
        ${toggleBtn}
        <button class="btn-action btn-action-delete" onclick="confirmDelete('${msg.id}')">🗑</button>
      </div>
    </td>
  </tr>`;
}

function escHtmlAdmin(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function fmtDateAdmin(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('vi-VN', {day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
}

// Export CSV
function exportCSV() {
  const rows = window._adminData || [];
  if (!rows.length) { if(window.showToast) showToast('Không có dữ liệu để xuất', '⚠️'); return; }
  const headers = ['ID','Người gửi','Lời chúc','Trạng thái','Thời gian'];
  const csvRows = [headers.join(',')];
  rows.forEach(r => {
    const cols = [r.id, `"${(r.author||'').replace(/"/g,'""')}"`, `"${(r.content||'').replace(/"/g,'""')}"`, r.status, r.created_at || ''];
    csvRows.push(cols.join(','));
  });
  const blob = new Blob(['\uFEFF'+csvRows.join('\n')], {type:'text/csv;charset=utf-8;'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `wishes-10a4-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  if(window.showToast) showToast('📤 Đã xuất ' + rows.length + ' lời chúc!', '📤');
}

// Confirm delete with modal
function confirmDelete(id) {
  const modal = document.getElementById('modal-confirm');
  const btn = document.getElementById('btn-confirm-delete');
  if (!modal) { if(window.deleteMessage) deleteMessage(id); return; }
  modal.classList.add('open');
  if (btn) {
    btn.onclick = () => {
      modal.classList.remove('open');
      if(window.deleteMessage) deleteMessage(id);
    };
  }
}

// Update stats to include visits
const _origLoadAdminData = window.loadAdminData;
if (_origLoadAdminData) {
  window.loadAdminData = async function() {
    await _origLoadAdminData();
    // also load visits count
    try {
      const {count} = await sb.from('visits').select('id',{count:'exact'});
      const el = document.getElementById('stat-visits-count');
      if (el) el.textContent = count || 0;
    } catch(_) {}
    // update table footer
    updateTableFooter();
  };
}

function updateTableFooter() {
  const footer = document.getElementById('table-footer');
  const rows = document.querySelectorAll('#admin-tbody tr:not(.admin-empty-row)');
  if (footer) footer.textContent = `Hiển thị ${rows.length} lời chúc · Cập nhật lúc ${new Date().toLocaleTimeString('vi-VN')}`;
}

// Update table action buttons - patch existing renderTable
setTimeout(() => {
  const tbody = document.getElementById('admin-tbody');
  if (!tbody) return;
  // Watch for changes
  const observer = new MutationObserver(() => {
    updateTableFooter();
    // Re-attach cursor hover
    document.querySelectorAll('.btn-action').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  });
  observer.observe(tbody, {childList: true, subtree: true});
}, 500);
