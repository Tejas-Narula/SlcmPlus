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

  rows.forEach(row => {
    const cells = row.cells;
    if (cells.length < 6) return;

    const credits = parseFloat(cells[4].textContent.trim());
    const gradePoint = getGradePoint(cells[5].textContent.trim());
    if (isNaN(credits) || credits <= 0 || gradePoint === null) return;

    weightedPoints += credits * gradePoint;
    includedCredits += credits;
  });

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
