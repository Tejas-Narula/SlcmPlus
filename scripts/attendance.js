const table = document.querySelector('#kt_ViewTable');
let observer;

if (!table) {
  console.log("Table not found");
} else {
  observer = new MutationObserver(processAttendance);
  observer.observe(table, { childList: true, subtree: true });
}

function processAttendance() {
  const rows = table.querySelectorAll('tr');
  if (rows.length === 0) return;

  rows.forEach(row => {
    if (row.cells.length <= 8) return; // ensure columns exist

    const present = parseInt(row.cells[6].textContent.trim());
    const absent = parseInt(row.cells[7].textContent.trim());
    const total = parseInt(row.cells[8].textContent.trim());
    const lastElem = row.cells[9];
    const needed = Math.max(0, Math.ceil(3 * total - 4 * present));
    const extra = Math.floor(present / 0.75 - total);

    if (needed > 0) {
      lastElem.innerHTML += `<div><span class="needed">${needed} ${needed == 1 ? 'class' : 'classes'} needed 😔</span></div>`;
    } else if (extra > -1) {
      lastElem.innerHTML += `<div><span class="needed">${extra} bunk(s) left ${extra == 0 ? '🙄' : '😃'}</span></div>`;
    }
  });

  observer.disconnect();
}
