const LOCAL_STORAGE_KEY = 'slcmplus_saved_marks';
const table = document.querySelector('#kt_ViewTable');
let observer;
let savedMarksCache = {};

runAutoSelectSemester();

if (!table) {
  console.log("Table not found");
} else {
  observer = new MutationObserver(processTable);
  loadSavedMarks(() => {
    processTable();
  });
}

function readWindowLocalStorage() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeBothStorages(data) {
  try {
    chrome.storage.local.set({ savedInternalMarks: data });
  } catch {
    // Extension context may be invalidated if reloaded without refreshing the tab
  }
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or storage access errors
  }
}

function mergeMarks(primary, fallback) {
  const merged = JSON.parse(JSON.stringify(primary || {}));
  let changed = false;

  for (const [sem, subjects] of Object.entries(fallback || {})) {
    if (!merged[sem]) merged[sem] = {};
    for (const [subject, cols] of Object.entries(subjects || {})) {
      if (!merged[sem][subject]) merged[sem][subject] = {};
      for (const [col, val] of Object.entries(cols || {})) {
        if (merged[sem][subject][col] === undefined) {
          merged[sem][subject][col] = val;
          changed = true;
        }
      }
    }
  }

  return { merged, changed };
}

function loadSavedMarks(callback) {
  const localFallback = readWindowLocalStorage();
  chrome.storage.local.get(['savedInternalMarks'], ({ savedInternalMarks }) => {
    const chromeData = savedInternalMarks || {};
    const { merged, changed } = mergeMarks(chromeData, localFallback);
    savedMarksCache = merged;

    // Keep both storages in sync if either was missing entries
    const localMissing = JSON.stringify(localFallback) !== JSON.stringify(merged);
    if (changed || localMissing) {
      writeBothStorages(savedMarksCache);
    }

    callback();
  });
}

function getSelectedSemesterKey() {
  const selects = document.querySelectorAll('select');
  for (const select of selects) {
    const hasSem = Array.from(select.options).some(opt => opt.textContent.trim() === 'I');
    if (hasSem) {
      const selected = select.options[select.selectedIndex]?.textContent.trim();
      if (selected && selected !== 'Select Semester') return selected;
    }
  }
  return 'default';
}

function parseCell(cells, idx) {
  const val = cells[idx].textContent.trim();
  const num = parseFloat(val.replace(/[^\d.\-]/g, ''));
  return (!isNaN(num) && val !== '-' && val !== '') ? num : 0;
}

function processTable() {
  if (observer) observer.disconnect();

  const rows = table.querySelectorAll('tr');
  let cacheUpdated = false;

  if (rows.length > 1) {
    const semKey = getSelectedSemesterKey();

    // Add 'Total' heading if not present
    const headerRow = rows[0];
    if (headerRow && headerRow.cells.length >= 8 && headerRow.cells[headerRow.cells.length - 1].textContent.trim() !== 'Total') {
      const th = document.createElement('th');
      th.textContent = 'Total';
      th.style.background = '#e0e0e0';
      headerRow.appendChild(th);
    }

    // For each data row, save/restore marks and compute total
    for (let i = 1; i < rows.length; i++) {
      const cells = rows[i].cells;
      if (cells.length < 8) continue;

      const subjectKey = `${cells[0].textContent.trim()}|${cells[1].textContent.trim()}`;
      const storedRow = savedMarksCache[semKey]?.[subjectKey];

      // Save/update present marks or restore missing/'-' marks for columns 2..7
      for (let col = 2; col <= 7; col++) {
        const cell = cells[col];
        const val = cell.textContent.trim();
        const isEmpty = val === '' || val === '-';

        if (!isEmpty && cell.dataset.slcmplusRestored !== 'true') {
          if (!savedMarksCache[semKey]) savedMarksCache[semKey] = {};
          if (!savedMarksCache[semKey][subjectKey]) savedMarksCache[semKey][subjectKey] = {};
          if (savedMarksCache[semKey][subjectKey][col] !== val) {
            savedMarksCache[semKey][subjectKey][col] = val;
            cacheUpdated = true;
          }
        } else if (isEmpty && storedRow && storedRow[col] !== undefined) {
          cell.dataset.slcmplusRestored = 'true';
          cell.innerHTML = `<span class="slcmplus-restored" title="Restored from SLCMPlus local backup">${storedRow[col]}</span>`;
        }
      }

      const rawTotal =
        parseCell(cells, 2) +
        parseCell(cells, 3) +
        parseCell(cells, 4) +
        parseCell(cells, 5) +
        parseCell(cells, 6) +
        parseCell(cells, 7);
      const total = Math.ceil(Number(rawTotal.toFixed(6)));

      // Add or update total cell (preserve existing site total if present and not '-')
      if (cells.length === 8) {
        const td = document.createElement('td');
        td.dataset.slcmplusCalc = 'true';
        td.innerHTML = `<span class="needed">${total}</span>`;
        rows[i].appendChild(td);
      } else if (cells.length === 9) {
        const existingVal = cells[8].textContent.trim();
        if (cells[8].dataset.slcmplusCalc === 'true' || existingVal === '' || existingVal === '-') {
          cells[8].dataset.slcmplusCalc = 'true';
          cells[8].innerHTML = `<span class="needed">${total}</span>`;
        }
      }
    }
  }

  if (cacheUpdated) {
    writeBothStorages(savedMarksCache);
  }

  if (observer) observer.observe(table, { childList: true, subtree: true });
}

function getETEColIndex() {
  const headerRow = table?.querySelector('tr');
  if (headerRow) {
    for (let i = 0; i < headerRow.cells.length; i++) {
      if (headerRow.cells[i].textContent.toUpperCase().includes('ETE')) {
        return i;
      }
    }
  }
  return 7;
}

// Hidden console helper:
// window.postMessage({ slcmplus: 'list' }, '*')
// window.postMessage({ slcmplus: 'setETE', marks: { 1: 35, 2: 40 } }, '*')
window.addEventListener('message', (event) => {
  if (event.source !== window || !event.data?.slcmplus || !table) return;

  const rows = table.querySelectorAll('tr');
  const semKey = getSelectedSemesterKey();
  const eteCol = getETEColIndex();

  if (event.data.slcmplus === 'list') {
    const list = [];
    for (let i = 1; i < rows.length; i++) {
      const cells = rows[i].cells;
      if (cells.length < 8) continue;
      list.push({
        row: i,
        code: cells[0].textContent.trim(),
        subject: cells[1].textContent.trim(),
        ete: cells[eteCol]?.textContent.trim()
      });
    }
    console.table(list);
    return;
  }

  if (event.data.slcmplus === 'setETE' && event.data.marks) {
    if (!savedMarksCache[semKey]) savedMarksCache[semKey] = {};

    for (const [rowKey, markVal] of Object.entries(event.data.marks)) {
      const rowIdx = parseInt(rowKey, 10);
      const row = rows[rowIdx];
      if (!row || row.cells.length < 8) continue;

      const subjectKey = `${row.cells[0].textContent.trim()}|${row.cells[1].textContent.trim()}`;
      if (!savedMarksCache[semKey][subjectKey]) savedMarksCache[semKey][subjectKey] = {};
      savedMarksCache[semKey][subjectKey][eteCol] = String(markVal);

      // Clear cell so processTable() renders the updated restored value
      row.cells[eteCol].dataset.slcmplusRestored = 'true';
      row.cells[eteCol].innerHTML = `<span class="slcmplus-restored" title="Restored from SLCMPlus local backup">${markVal}</span>`;
    }

    writeBothStorages(savedMarksCache);
    processTable();
    console.log(`SLCMPlus: Saved ETE marks for Sem ${semKey}`);
  }
});
