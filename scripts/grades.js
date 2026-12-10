const table = document.querySelector('#kt_ViewTable');
let observer;

runAutoSelectSemester();

const gradePointMap = {
  "A+": 10,
  A: 9,
  B: 8,
  C: 7,
  D: 6,
  E: 5,
  P: 5,
  F: 0,
  U: 0,
  I: 0,
  AB: 0
};

if (!table) {
  console.log("Table not found");
} else {
  observer = new MutationObserver(processGradesTable);
  processGradesTable();
}

function getGradePoint(grade) {
  const normalized = (grade || "").toUpperCase().replace(/\s+/g, "");
  if (Object.prototype.hasOwnProperty.call(gradePointMap, normalized)) {
    return gradePointMap[normalized];
  }
  return null;
}

function processGradesTable() {
  if (observer) observer.disconnect();

  const existingRow = table.querySelector('#slcmplus-gpa-row');
  if (existingRow) {
    existingRow.remove();
  }

  const rows = table.querySelectorAll('tr');
  let weightedPoints = 0;
  let includedCredits = 0;
  const semGrades = {};

  rows.forEach(row => {
    const cells = row.cells;
    if (cells.length < 6) return;

    const credits = parseFloat(cells[4].textContent.trim());
    const gradeText = cells[5].textContent.trim();
    const gradePoint = getGradePoint(gradeText);
    if (isNaN(credits) || credits <= 0 || gradePoint === null) return;

    // Store grade keyed by course code (and subject cell fallback) for Internal Marks lookup
    const codeMatch = row.textContent.match(/\b([A-Za-z]{2,6}\s*\d{3,5})\b/);
    if (codeMatch) {
      const code = codeMatch[1].replace(/\s+/g, '').toUpperCase();
      semGrades[code] = gradeText;
    } else if (cells[1]) {
      semGrades[cells[1].textContent.trim().toUpperCase()] = gradeText;
    }

    weightedPoints += credits * gradePoint;
    includedCredits += credits;
  });

  if (Object.keys(semGrades).length > 0) {
    saveGradesForCurrentSem(semGrades);
  }

  if (includedCredits > 0) {
    const gpa = weightedPoints / includedCredits;
    const gpaRow = document.createElement('tr');
    gpaRow.id = 'slcmplus-gpa-row';
    gpaRow.style.backgroundColor = '#EAF2F8';

    gpaRow.innerHTML = `
      <td colspan="4" align="right"><b>Calculated Semester GPA</b></td>
      <td align="center"><span class="slcmplus-credits">${includedCredits}</span></td>
      <td align="center"><span class="slcmplus-gpa">${gpa.toFixed(2)}</span></td>
    `;

    table.appendChild(gpaRow);
  }

  if (observer) observer.observe(table, { childList: true, subtree: true });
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

function saveGradesForCurrentSem(semGrades) {
  const semKey = getSelectedSemesterKey();
  const storageKey = 'slcmplus_saved_grades';

  let localData = {};
  try {
    localData = JSON.parse(window.localStorage.getItem(storageKey) || '{}');
  } catch {
    localData = {};
  }
  localData[semKey] = { ...(localData[semKey] || {}), ...semGrades };

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(localData));
  } catch {}

  try {
    chrome.storage.local.get(['savedGrades'], ({ savedGrades }) => {
      const updated = { ...(savedGrades || {}), [semKey]: localData[semKey] };
      chrome.storage.local.set({ savedGrades: updated });
    });
  } catch {}
}
