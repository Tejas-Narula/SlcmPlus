const gradYearSelect = document.getElementById('gradYear');
const semesterDisplay = document.getElementById('semesterDisplay');
const statusEl = document.getElementById('status');

initPopup();

function initPopup() {
  populateGradYears();

  chrome.storage.sync.get(['gradYear'], ({ gradYear }) => {
    if (gradYear) {
      gradYearSelect.value = String(gradYear);
    }
    updateDisplay(false);
  });

  gradYearSelect.addEventListener('change', () => {
    updateDisplay(true);
  });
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

function updateDisplay(save) {
  const gradYear = parseInt(gradYearSelect.value, 10);
  if (isNaN(gradYear)) {
    semesterDisplay.textContent = '—';
    return;
  }

  const sem = calculateSemester(gradYear);
  semesterDisplay.textContent = sem ? `Sem ${sem.roman}` : 'N/A';

  if (save) {
    chrome.storage.sync.set({ gradYear }, () => {
      statusEl.textContent = 'Saved';
      setTimeout(() => {
        statusEl.textContent = '';
      }, 1500);
    });
  }
}
