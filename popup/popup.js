const DEFAULT_PINS = ['internalMarks'];

const gradYearSelect = document.getElementById('gradYear');
const semesterDisplay = document.getElementById('semesterDisplay');
const statusEl = document.getElementById('status');
const pinCheckboxes = document.querySelectorAll('input[data-pin]');
const autoSelectSemCheckbox = document.getElementById('autoSelectSem');
const showGradesInMarksCheckbox = document.getElementById('showGradesInMarks');

let statusTimeout;

initPopup();

function initPopup() {
  populateGradYears();

  chrome.storage.sync.get(['gradYear', 'pins', 'autoSelectSem', 'showGradesInMarks'], ({ gradYear, pins, autoSelectSem, showGradesInMarks }) => {
    if (gradYear) {
      gradYearSelect.value = String(gradYear);
    }
    updateDisplay(false);

    const activePins = Array.isArray(pins) ? pins : DEFAULT_PINS;
    pinCheckboxes.forEach(cb => {
      cb.checked = activePins.includes(cb.dataset.pin);
    });

    autoSelectSemCheckbox.checked = autoSelectSem !== false;
    showGradesInMarksCheckbox.checked = showGradesInMarks !== false;
  });

  gradYearSelect.addEventListener('change', () => updateDisplay(true));
  pinCheckboxes.forEach(cb => cb.addEventListener('change', savePins));
  autoSelectSemCheckbox.addEventListener('change', saveAutoSelectSem);
  showGradesInMarksCheckbox.addEventListener('change', saveShowGradesInMarks);
}

function populateGradYears() {
  const currentYear = new Date().getFullYear();

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Select Year';
  gradYearSelect.appendChild(placeholder);

  for (let year = currentYear; year <= currentYear + 5; year++) {
    const option = document.createElement('option');
    option.value = String(year);
    option.textContent = String(year);
    gradYearSelect.appendChild(option);
  }
}

function showSaved() {
  clearTimeout(statusTimeout);
  statusEl.textContent = 'Saved';
  statusTimeout = setTimeout(() => {
    statusEl.textContent = '';
  }, 1500);
}

function updateDisplay(save) {
  const gradYear = parseInt(gradYearSelect.value, 10);
  if (isNaN(gradYear)) {
    semesterDisplay.textContent = '—';
    return;
  }

  const sem = calculateSemester(gradYear);
  semesterDisplay.textContent = sem ? `Sem ${sem.roman}` : 'N/A';

  if (save) {
    chrome.storage.sync.set({ gradYear }, showSaved);
  }
}

function savePins() {
  const pins = Array.from(pinCheckboxes)
    .filter(cb => cb.checked)
    .map(cb => cb.dataset.pin);

  chrome.storage.sync.set({ pins }, showSaved);
}

function saveAutoSelectSem() {
  chrome.storage.sync.set({ autoSelectSem: autoSelectSemCheckbox.checked }, showSaved);
}

function saveShowGradesInMarks() {
  chrome.storage.sync.set({ showGradesInMarks: showGradesInMarksCheckbox.checked }, showSaved);
}
