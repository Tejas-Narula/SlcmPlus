const header = document.querySelector('#kt_header');

if (header) {
  initHeader();
}

function initHeader() {
  if (document.querySelector('#slcmplus-internal-marks-btn')) return;

  const btn = document.createElement('a');
  btn.id = 'slcmplus-internal-marks-btn';
  btn.className = 'slcmplus-header-btn';
  btn.href = 'https://mujslcm.jaipur.manipal.edu/Student/Academic/InternalMarkForStudent';
  btn.textContent = 'Internal Marks';

  const topbar = header.querySelector('.kt-header__topbar, .topbar');
  if (topbar) {
    topbar.prepend(btn);
  } else {
    header.appendChild(btn);
  }
}
