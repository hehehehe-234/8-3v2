/* ============================================================
   📥 ADMIN BULK IMPORT — admin-bulk.js
   Nhập lời chúc hàng loạt từ text hoặc CSV
   Hỗ trợ: tab text (pipe-separated) + tab CSV upload
============================================================ */

/* ── State ── */
let bulkCurrentTab  = 'text';   // 'text' | 'csv'
let bulkParsedItems = [];       // [{author, content, valid, err}]
let bulkCSVItems    = [];       // same shape from CSV

/* ══════════════════════════════════
   OPEN / CLOSE
══════════════════════════════════ */
window.openBulkModal = function () {
  resetBulkModal();
  document.getElementById('modal-bulk').classList.add('open');
};

window.closeBulkModal = function () {
  document.getElementById('modal-bulk').classList.remove('open');
};

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('modal-bulk');
  if (overlay) {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeBulkModal();
    });
  }
  // CSV drag & drop
  const zone = document.getElementById('csv-dropzone');
  if (zone) {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith('.csv')) processCSVFile(file);
    });
  }
});

function resetBulkModal() {
  switchBulkTab('text');
  // Reset text tab
  const ta = document.getElementById('bulk-textarea');
  if (ta) ta.value = '';
  const pw = document.getElementById('bulk-preview-wrap');
  if (pw) pw.style.display = 'none';
  document.getElementById('bulk-preview-list').innerHTML = '';
  // Reset CSV tab
  clearCSVFile();
  // Reset progress & result
  const prog = document.getElementById('bulk-progress-wrap');
  if (prog) prog.classList.remove('show');
  const res = document.getElementById('bulk-result-summary');
  if (res) res.classList.remove('show');
  // Reset button
  setBulkImportReady(false);
  document.getElementById('bulk-status-hint').textContent = 'Nhập dữ liệu rồi nhấn "Nhập tất cả" để bắt đầu.';
  bulkParsedItems = [];
  bulkCSVItems    = [];
}

/* ══════════════════════════════════
   TAB SWITCHING
══════════════════════════════════ */
window.switchBulkTab = function (tab) {
  bulkCurrentTab = tab;
  document.querySelectorAll('.bulk-tab').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.bulk-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + tab)?.classList.add('active');
  document.getElementById('panel-' + tab)?.classList.add('active');

  // Re-evaluate ready state
  if (tab === 'text') {
    refreshBulkButton(bulkParsedItems);
  } else {
    refreshBulkButton(bulkCSVItems);
  }
};

/* ══════════════════════════════════
   TEXT PARSE
══════════════════════════════════ */
window.parseBulkText = function () {
  const raw = document.getElementById('bulk-textarea').value;
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);

  bulkParsedItems = lines.map(line => parseLine(line));

  renderPreview(bulkParsedItems, 'bulk-preview-list', 'bulk-preview-count');

  const wrap = document.getElementById('bulk-preview-wrap');
  wrap.style.display = bulkParsedItems.length ? 'block' : 'none';

  refreshBulkButton(bulkParsedItems);
};

function parseLine(line) {
  const sep = line.indexOf('|');
  if (sep === -1) {
    return { author: '', content: line, valid: false, err: 'Thiếu dấu | phân cách tên và lời chúc' };
  }
  const author  = line.slice(0, sep).trim();
  const content = line.slice(sep + 1).trim();
  if (!author)  return { author, content, valid: false, err: 'Tên người gửi không được để trống' };
  if (!content) return { author, content, valid: false, err: 'Lời chúc không được để trống' };
  if (author.length > 80)  return { author, content, valid: false, err: 'Tên người gửi quá dài (tối đa 80 ký tự)' };
  if (content.length > 800) return { author, content, valid: false, err: 'Lời chúc quá dài (tối đa 800 ký tự)' };
  return { author, content, valid: true, err: '' };
}

/* ══════════════════════════════════
   CSV HANDLING
══════════════════════════════════ */
window.handleCSVFile = function (e) {
  const file = e.target.files[0];
  if (!file) return;
  processCSVFile(file);
};

function processCSVFile(file) {
  if (!file.name.endsWith('.csv')) {
    showToast('⚠️ Vui lòng chọn file .csv');
    return;
  }
  document.getElementById('csv-file-name').textContent = file.name;
  document.getElementById('csv-file-chosen').classList.add('show');

  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    bulkCSVItems = parseCSV(text);
    renderPreview(bulkCSVItems, 'bulk-preview-csv-list', 'bulk-preview-csv-count');
    const wrap = document.getElementById('bulk-preview-csv-wrap');
    wrap.style.display = bulkCSVItems.length ? 'block' : 'none';
    refreshBulkButton(bulkCSVItems);
  };
  reader.readAsText(file, 'UTF-8');
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];

  // Detect header
  const first = lines[0].toLowerCase();
  const startIdx = (first.includes('author') || first.includes('content')) ? 1 : 0;

  return lines.slice(startIdx).map(line => {
    if (!line.trim()) return null;
    const cols = parseCSVRow(line);
    const author  = (cols[0] || '').trim();
    const content = (cols[1] || '').trim();
    if (!author && !content) return null;
    if (!author)  return { author, content, valid: false, err: 'Thiếu tên người gửi (cột 1)' };
    if (!content) return { author, content, valid: false, err: 'Thiếu lời chúc (cột 2)' };
    if (author.length  > 80)  return { author, content, valid: false, err: 'Tên quá dài' };
    if (content.length > 800) return { author, content, valid: false, err: 'Lời chúc quá dài' };
    return { author, content, valid: true, err: '' };
  }).filter(Boolean);
}

function parseCSVRow(line) {
  // Handle quoted fields
  const result = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i+1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      result.push(cur); cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

window.clearCSVFile = function () {
  const inp = document.getElementById('csv-file-input');
  if (inp) inp.value = '';
  document.getElementById('csv-file-chosen')?.classList.remove('show');
  document.getElementById('csv-file-name') && (document.getElementById('csv-file-name').textContent = '');
  const wrap = document.getElementById('bulk-preview-csv-wrap');
  if (wrap) wrap.style.display = 'none';
  document.getElementById('bulk-preview-csv-list') && (document.getElementById('bulk-preview-csv-list').innerHTML = '');
  bulkCSVItems = [];
  refreshBulkButton([]);
};

/* ══════════════════════════════════
   PREVIEW RENDER
══════════════════════════════════ */
function renderPreview(items, listId, countId) {
  const list  = document.getElementById(listId);
  const count = document.getElementById(countId);
  const valid = items.filter(i => i.valid).length;
  const total = items.length;
  count.textContent = `${total} mục · ${valid} hợp lệ`;

  list.innerHTML = items.map((item, i) => `
    <div class="bulk-preview-item ${item.valid ? '' : 'error'}">
      <span class="bulk-idx">${i + 1}</span>
      <div class="bulk-item-info">
        <div class="bulk-item-author">${escHtml(item.author || '(trống)')}</div>
        <div class="bulk-item-content">${escHtml(item.content || '(trống)')}</div>
        ${item.err ? `<div class="bulk-item-err">⚠️ ${escHtml(item.err)}</div>` : ''}
      </div>
      <span class="bulk-item-badge ${item.valid ? 'ok' : 'err'}">${item.valid ? '✓ OK' : '✕ Lỗi'}</span>
    </div>
  `).join('');
}

/* ══════════════════════════════════
   BUTTON STATE
══════════════════════════════════ */
function refreshBulkButton(items) {
  const valid = items.filter(i => i.valid).length;
  const btn   = document.getElementById('btn-bulk-import');
  const hint  = document.getElementById('bulk-status-hint');
  setBulkImportReady(valid > 0);
  if (valid > 0) {
    document.getElementById('btn-bulk-text').textContent = `📥 Nhập ${valid} lời chúc`;
    hint.textContent = `${valid} lời chúc hợp lệ sẵn sàng được nhập.${items.length - valid > 0 ? ` (${items.length - valid} dòng lỗi sẽ bỏ qua)` : ''}`;
  } else if (items.length > 0) {
    document.getElementById('btn-bulk-text').textContent = '📥 Nhập tất cả';
    hint.textContent = 'Không có dòng nào hợp lệ để nhập.';
  } else {
    document.getElementById('btn-bulk-text').textContent = '📥 Nhập tất cả';
    hint.textContent = 'Nhập dữ liệu rồi nhấn "Nhập tất cả" để bắt đầu.';
  }
}

function setBulkImportReady(ready) {
  const btn = document.getElementById('btn-bulk-import');
  if (btn) btn.disabled = !ready;
}

/* ══════════════════════════════════
   EXECUTE IMPORT
══════════════════════════════════ */
window.executeBulkImport = async function () {
  const items = (bulkCurrentTab === 'text' ? bulkParsedItems : bulkCSVItems).filter(i => i.valid);
  if (!items.length) { showToast('⚠️ Không có dữ liệu hợp lệ'); return; }

  // UI loading
  const btn = document.getElementById('btn-bulk-import');
  btn.classList.add('loading');
  btn.disabled = true;
  document.getElementById('btn-bulk-text').textContent = 'Đang nhập…';
  document.getElementById('bulk-progress-wrap').classList.add('show');
  const result = document.getElementById('bulk-result-summary');
  result.classList.remove('show');

  let success = 0, failed = 0;
  const BATCH = 5; // insert in batches of 5

  for (let i = 0; i < items.length; i += BATCH) {
    const slice = items.slice(i, i + BATCH);
    const pct   = Math.round((i / items.length) * 100);
    updateProgress(pct, `Đang nhập ${i + 1}–${Math.min(i + BATCH, items.length)} / ${items.length}…`);

    try {
      const rows = slice.map(it => ({ author: it.author, content: it.content, status: 'active' }));
      const { error } = await sb.from('wishes').insert(rows);
      if (error) {
        // fallback: insert one by one
        for (const row of rows) {
          const { error: e2 } = await sb.from('wishes').insert(row);
          e2 ? failed++ : success++;
        }
      } else {
        success += slice.length;
      }
    } catch (_) {
      failed += slice.length;
    }

    // Small delay to avoid rate limit
    await sleep(120);
  }

  updateProgress(100, 'Hoàn thành!');
  btn.classList.remove('loading');
  btn.disabled = true;

  // Show result
  result.classList.add('show');
  result.classList.toggle('success', failed === 0);
  result.classList.toggle('partial', failed > 0);
  document.getElementById('bulk-result-text').textContent =
    failed === 0
      ? `✅ Đã nhập thành công ${success} lời chúc!`
      : `⚠️ Nhập xong: ${success} thành công, ${failed} thất bại.`;
  document.getElementById('bulk-result-sub').textContent =
    'Tải lại bảng để xem kết quả mới nhất.';

  showToast(failed === 0 ? `✅ Đã nhập ${success} lời chúc!` : `⚠️ ${success} thành công, ${failed} lỗi`);

  // Reload admin data
  if (typeof loadAdminData === 'function') await loadAdminData();

  document.getElementById('btn-bulk-text').textContent = '✓ Đã nhập xong';
};

function updateProgress(pct, stepText) {
  document.getElementById('bulk-progress-fill').style.width = pct + '%';
  document.getElementById('bulk-progress-pct').textContent  = pct + '%';
  document.getElementById('bulk-progress-steps').textContent = stepText;
  document.getElementById('bulk-progress-text').textContent  = pct < 100 ? 'Đang nhập…' : 'Hoàn thành!';
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ══════════════════════════════════
   CSV TEMPLATE DOWNLOAD
══════════════════════════════════ */
window.downloadCSVTemplate = function () {
  const content = [
    'author,content',
    '"Minh Khoa","Chúc em luôn vui vẻ và xinh đẹp mãi nhé! 🌸"',
    '"Hoàng Nam","Chúc mừng 8/3, chúc em thành công trong học tập!"',
    '"Đức Anh","Em là người tuyệt vời nhất lớp, chúc em hạnh phúc mãi mãi!"',
    '"Thanh Tùng","Chúc em một ngày 8/3 thật ý nghĩa và tràn đầy niềm vui!"',
    '"Văn Hùng","Chúc em luôn rạng rỡ và thành công trên mọi con đường em đi!"',
  ].join('\r\n');

  const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
  const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'loi-chuc-mau-83.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('⬇ Đã tải mẫu CSV!');
};

/* ── escHtml (fallback if admin.js not yet loaded) ── */
function escHtml(s) {
  return String(s || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
