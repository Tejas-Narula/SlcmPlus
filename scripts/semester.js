const ROMAN_SEMESTERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const DEFAULT_SEMESTER = 'I';

function calculateSemester(gradYear) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 7 = Aug, 8 = Sep, 11 = Dec
  const yearsLeft = gradYear - currentYear;

  // Sep-Dec (8..11): Odd sem | Jan-Aug (0..7): Even sem
  const isOddSem = month >= 8;
  const semNumber = isOddSem
    ? 2 * (4 - yearsLeft) + 1
    : 2 * (4 - yearsLeft);

  if (semNumber < 1 || semNumber > 8) return null;
  return {
    number: semNumber,
    roman: ROMAN_SEMESTERS[semNumber - 1]
  };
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

function runAutoSelectSemester() {
  chrome.storage.sync.get(['gradYear', 'autoSelectSem'], ({ gradYear, autoSelectSem }) => {
    if (autoSelectSem === false) return;
    const sem = gradYear ? calculateSemester(gradYear) : null;
    autoSelectSemester(sem ? sem.roman : DEFAULT_SEMESTER);
  });
}
