const PIN_ITEMS = {
  attendance: {
    label: 'Attendance Summary',
    url: 'https://mujslcm.jaipur.manipal.edu/Student/Academic/AttendanceSummaryForStudent'
  },
  internalMarks: {
    label: 'Internal Marks',
    url: 'https://mujslcm.jaipur.manipal.edu/Student/Academic/InternalMarkForStudent'
  },
  grades: {
    label: 'Grades',
    url: 'https://mujslcm.jaipur.manipal.edu/Student/Academic/GradesForStudent'
  },
  cgpa: {
    label: 'CGPA & Credits',
    url: 'https://mujslcm.jaipur.manipal.edu/Student/Academic/CGPAGPAForStudent'
  },
  timetable: {
    label: 'Timetable',
    url: 'https://mujslcm.jaipur.manipal.edu/Student/Academic/ViewTimeTableForStudent'
  }
};

const DEFAULT_PINS = ['internalMarks'];
const header = document.querySelector('#kt_header');

if (header) {
  chrome.storage.sync.get(['pins'], ({ pins }) => {
    renderPins(Array.isArray(pins) ? pins : DEFAULT_PINS);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.pins) {
      renderPins(Array.isArray(changes.pins.newValue) ? changes.pins.newValue : DEFAULT_PINS);
    }
  });
}

function renderPins(pins) {
  const existing = document.querySelector('#slcmplus-pins');
  if (existing) existing.remove();

  const validItems = pins.map(key => PIN_ITEMS[key]).filter(Boolean);
  if (!validItems.length) return;

  const container = document.createElement('div');
  container.id = 'slcmplus-pins';

  const topCount = validItems.length <= 2 ? validItems.length : Math.ceil(validItems.length / 2);
  const rows = [validItems.slice(0, topCount)];
  if (validItems.length > topCount) {
    rows.push(validItems.slice(topCount));
  }

  rows.forEach(rowItems => {
    const rowEl = document.createElement('div');
    rowEl.className = 'slcmplus-pins-row';

    rowItems.forEach(item => {
      const btn = document.createElement('a');
      btn.className = 'slcmplus-header-btn';
      btn.href = item.url;
      btn.textContent = item.label;
      rowEl.appendChild(btn);
    });

    container.appendChild(rowEl);
  });

  const topbar = header.querySelector('.kt-header__topbar, .topbar');
  if (topbar) {
    topbar.prepend(container);
  } else {
    header.appendChild(container);
  }
}
