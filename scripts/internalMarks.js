const DEFAULT_SEMESTER = 'I';
const table = document.querySelector('#kt_ViewTable');
let observer;

chrome.storage.sync.get(['gradYear', 'autoSelectSem'], ({ gradYear, autoSelectSem }) => {
  if (autoSelectSem === false) return;
  const sem = gradYear ? calculateSemester(gradYear) : null;
  autoSelectSemester(sem ? sem.roman : DEFAULT_SEMESTER);
});

if (!table) {
  console.log("Table not found");
} else {
  observer = new MutationObserver(processTable);
  processTable();
}

function autoSelectSemester(semesterText) {
  const selects = document.querySelectorAll('select');
  for (const select of selects) {
    const targetOption = Array.from(select.options).find(
      opt => opt.textContent.trim() === semesterText
    );
    if (!targetOption) continue;

    // Only auto-select if nothing is selected yet
    const currentText = select.options[select.selectedIndex]?.textContent.trim();
    if (currentText && currentText !== 'Select Semester') return;

    select.value = targetOption.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));

    const findBtn = Array.from(document.querySelectorAll('button, input[type="button"], input[type="submit"]')).find(
      el => (el.textContent || el.value || '').trim() === 'Find'
    );
    if (findBtn) {
      findBtn.click();
    }
    return;
  }
}

function parseCell(cells, idx) {
  const val = cells[idx].textContent.trim();
  const num = parseFloat(val.replace(/[^\d.\-]/g, ''));
  return (!isNaN(num) && val !== '-' && val !== '') ? num : 0;
}

function processTable() {
  if (observer) observer.disconnect();

  const rows = table.querySelectorAll('tr');
  if (rows.length > 1) {
    // Add 'Total' heading if not present
    const headerRow = rows[0];
    if (headerRow && headerRow.cells.length >= 8 && headerRow.cells[headerRow.cells.length - 1].textContent.trim() !== 'Total') {
      const th = document.createElement('th');
      th.textContent = 'Total';
      th.style.background = '#e0e0e0';
      headerRow.appendChild(th);
    }

    // For each data row, sum horizontally and add cell
    for (let i = 1; i < rows.length; i++) {
      const cells = rows[i].cells;
      if (cells.length < 8) continue;

      const total =
        parseCell(cells, 2) +
        parseCell(cells, 3) +
        parseCell(cells, 4) +
        parseCell(cells, 5) +
        parseCell(cells, 6) +
        parseCell(cells, 7);

      // Add or update total cell
      if (cells.length === 8) {
        const td = document.createElement('td');
        td.innerHTML = `<span class="needed">${total}</span>`;
        rows[i].appendChild(td);
      } else if (cells.length === 9) {
        cells[8].innerHTML = `<span class="needed">${total}</span>`;
      }
    }
  }

  if (observer) observer.observe(table, { childList: true, subtree: true });
}
