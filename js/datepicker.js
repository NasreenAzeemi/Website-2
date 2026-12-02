// datepicker.js – Flatpickr Datepicker Initialization Helper
function initFlatpickr() {
  if (typeof flatpickr === 'undefined') {
    console.warn('Flatpickr library not yet available.');
    return;
  }
  flatpickr('.flatpickr', {
    dateFormat: 'Y-m-d',
    allowInput: true,
    altInput: true,
    altFormat: 'F j, Y'
  });
}

if (document.readyState !== 'loading') {
  initFlatpickr();
} else {
  document.addEventListener('DOMContentLoaded', initFlatpickr);
}

window.initFlatpickr = initFlatpickr;
