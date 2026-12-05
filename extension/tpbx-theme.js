/* TPB Redesign — applies the saved theme before the page paints (light unless you picked dark). */
(() => {
  let t = 'light';
  try { t = localStorage.getItem('tpbx-theme') === 'dark' ? 'dark' : 'light'; } catch (e) { /* storage blocked */ }
  document.documentElement.setAttribute('data-tx-theme', t);
})();
