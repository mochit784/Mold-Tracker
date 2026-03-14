// ── Configuration ──
const MACHINES = ["CAD", "CAM", "MC", "WC", "EDM", "MM", "GR", "FIT"];

// ── DOM References ──
const registerBtn = document.getElementById('register-btn');
const workerInput = document.getElementById('worker_name');
const workTimeInput = document.getElementById('work_time');
const moldInput = document.getElementById('mold_name');
const workerDatalist = document.getElementById('worker-list');
const moldDatalist = document.getElementById('mold-list');
const emptyMsg = document.getElementById('empty-msg');
const managementModal = document.getElementById('management-modal');
const openManagementBtn = document.getElementById('open-management');
const closeModalBtns = document.querySelectorAll('.close-modal');
const clearTimeBtn = document.getElementById('clear-time');
const historyList = document.getElementById('history-list');

// Confirm Modal
const confirmModal = document.getElementById('confirm-modal');
const confirmMessage = document.getElementById('confirm-message');
const confirmOk = document.getElementById('confirm-ok');
const confirmCancel = document.getElementById('confirm-cancel');

let selectedMachine = '';
let currentConfirmAction = null;

// ── App State (localStorage) ──
const STORAGE_KEYS = {
  LOGS: 'mold_tracker_logs',
  WORKERS: 'mold_tracker_workers',
  MOLDS: 'mold_tracker_molds'
};

// ── Initialization ──
document.addEventListener('DOMContentLoaded', () => {
  console.log('App started (Standalone Mode - Final Gold Version)');
  refreshAll();
});

// 機械選択
document.querySelectorAll('.machine-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.machine-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMachine = btn.dataset.type;
  });
});

// 時間ボタン
document.querySelectorAll('.quick-btn[data-add]').forEach(btn => {
  btn.addEventListener('click', () => {
    let current = parseInt(workTimeInput.value) || 0;
    workTimeInput.value = current + parseInt(btn.dataset.add);
  });
});

clearTimeBtn.addEventListener('click', () => {
  workTimeInput.value = '';
});

// 管理モーダル
openManagementBtn.addEventListener('click', () => {
  refreshManagementLists();
  managementModal.classList.add('active');
});

closeModalBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    managementModal.classList.remove('active');
  });
});

// ── Data Functions ──

function getStoredData(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function setStoredData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function refreshAll() {
  const logs = getStoredData(STORAGE_KEYS.LOGS);
  const workers = getStoredData(STORAGE_KEYS.WORKERS);
  const molds = getStoredData(STORAGE_KEYS.MOLDS);

  renderHistory(logs);
  updateDatalists(workers, molds);
}

// 登録
registerBtn.addEventListener('click', () => {
  const worker = workerInput.value.trim();
  const time = workTimeInput.value.trim();
  const mold = moldInput.value.trim();

  if (!worker || !selectedMachine || !time || !mold) {
    showToast('全項目を入力してください', 'error');
    return;
  }

  const newLog = {
    id: Date.now().toString(),
    worker_name: worker,
    machine_type: selectedMachine,
    work_time: parseInt(time),
    mold_name: mold,
    created_at: new Date().toISOString()
  };

  const logs = getStoredData(STORAGE_KEYS.LOGS);
  logs.unshift(newLog);
  setStoredData(STORAGE_KEYS.LOGS, logs);

  // マスタ
  const workersData = getStoredData(STORAGE_KEYS.WORKERS);
  if (!workersData.includes(worker)) {
    workersData.push(worker);
    setStoredData(STORAGE_KEYS.WORKERS, workersData);
  }

  const moldsData = getStoredData(STORAGE_KEYS.MOLDS);
  if (!moldsData.includes(mold)) {
    moldsData.push(mold);
    setStoredData(STORAGE_KEYS.MOLDS, moldsData);
  }

  workTimeInput.value = '';
  showToast('登録完了');
  refreshAll();
});

function deleteLog(id) {
  showConfirm('この記録を削除しますか？', () => {
    let logs = getStoredData(STORAGE_KEYS.LOGS);
    logs = logs.filter(log => log.id !== id);
    setStoredData(STORAGE_KEYS.LOGS, logs);
    refreshAll();
    showToast('削除完了');
  });
}

// ── UI Rendering ──

function updateDatalists(workers, molds) {
  workerDatalist.innerHTML = workers.map(w => `<option value="${escapeHtml(w)}">`).join('');
  moldDatalist.innerHTML = molds.map(m => `<option value="${escapeHtml(m)}">`).join('');
}

function renderHistory(logs) {
  historyList.innerHTML = '';
  document.getElementById('record-count').textContent = `${logs.length}件`;
  emptyMsg.style.display = logs.length > 0 ? 'none' : 'block';

  logs.forEach(log => {
    const dateStr = formatDate(new Date(log.created_at));
    const card = document.createElement('div');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="history-left">
        <div class="history-badge m-${log.machine_type}">${log.machine_type}</div>
        <div class="history-info">
          <div class="history-mold-name">${escapeHtml(log.mold_name)}</div>
          <div class="history-meta">${log.work_time} 分 ・ ${dateStr} ・ ${escapeHtml(log.worker_name)}</div>
        </div>
      </div>
      <button class="del-btn-icon" data-id="${log.id}">&times;</button>
    `;
    historyList.appendChild(card);
  });

  document.querySelectorAll('.del-btn-icon').forEach(btn => {
    btn.addEventListener('click', () => deleteLog(btn.dataset.id));
  });

  updateSummary(logs);
}

function updateSummary(logs) {
  const section = document.getElementById('summary-section');
  const thead = document.getElementById('summary-head');
  const tbody = document.getElementById('summary-body');

  if (!logs || logs.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';

  let headHtml = '<tr><th>金型名</th>';
  MACHINES.forEach(m => headHtml += `<th>${m}</th>`);
  headHtml += '<th>合計</th></tr>';
  thead.innerHTML = headHtml;

  const agg = {};
  logs.forEach(log => {
    const m = log.mold_name;
    const type = log.machine_type;
    const time = parseInt(log.work_time) || 0;
    if (!agg[m]) agg[m] = {};
    if (!agg[m][type]) agg[m][type] = 0;
    agg[m][type] += time;
  });

  tbody.innerHTML = '';
  Object.keys(agg).sort().forEach(mold => {
    const tr = document.createElement('tr');
    let rowHtml = `<td>${escapeHtml(mold)}</td>`;
    let rowTotal = 0;
    MACHINES.forEach(m => {
      const val = agg[mold][m] || 0;
      rowTotal += val;
      rowHtml += `<td style="color: ${val > 0 ? '#fff' : '#333'}">${val > 0 ? val : '-'}</td>`;
    });
    rowHtml += `<td style="color: var(--accent); font-weight: bold;">${rowTotal}</td>`;
    tr.innerHTML = rowHtml;
    tbody.appendChild(tr);
  });
}

function refreshManagementLists() {
  const workers = getStoredData(STORAGE_KEYS.WORKERS);
  const molds = getStoredData(STORAGE_KEYS.MOLDS);
  const wDiv = document.getElementById('manage-worker-list');
  const mDiv = document.getElementById('manage-mold-list');

  wDiv.innerHTML = workers.map(w => `
    <div class="mgmt-card">
      <span>${escapeHtml(w)}</span>
      <button class="x-del-btn" onclick="deleteMasterItem('WORKERS', '${escapeHtml(w)}')">削除</button>
    </div>
  `).join('');

  mDiv.innerHTML = molds.map(m => `
    <div class="mgmt-card">
      <span>${escapeHtml(m)}</span>
      <button class="x-del-btn" onclick="deleteMasterItem('MOLDS', '${escapeHtml(m)}')">削除</button>
    </div>
  `).join('');
}

window.deleteMasterItem = function (key, name) {
  showConfirm(`「${name}」をリストから削除しますか？`, () => {
    let items = getStoredData(STORAGE_KEYS[key]);
    items = items.filter(i => i !== name);
    setStoredData(STORAGE_KEYS[key], items);
    refreshManagementLists();
    refreshAll();
  });
};

// ── Utils ──

function formatDate(d) {
  const pad = (n) => n.toString().padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function showToast(message) {
  const shelf = document.getElementById('toast-shelf');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = message;
  shelf.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

function showConfirm(message, onOk) {
  confirmMessage.textContent = message;
  confirmModal.classList.add('active');
  currentConfirmAction = onOk;
}

confirmOk.addEventListener('click', () => {
  if (currentConfirmAction) currentConfirmAction();
  closeConfirm();
});

confirmCancel.addEventListener('click', closeConfirm);

function closeConfirm() {
  confirmModal.classList.remove('active');
  currentConfirmAction = null;
}
