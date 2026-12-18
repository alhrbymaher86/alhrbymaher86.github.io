(function () {
  var tabs = document.querySelectorAll('.tab'), panels = { apps: document.getElementById('apps'), projects: document.getElementById('projects') };
  if (!tabs.length) return;
  function show(name, focus) {
    tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === name; t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
    try { sessionStorage.setItem('work_tab', name); } catch (e) {}
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t.getAttribute('data-tab')); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowLeft' ? i + 1 : e.key === 'ArrowRight' ? i - 1 : null;
      if (n === null) return; n = (n + tabs.length) % tabs.length; tabs[n].focus(); show(tabs[n].getAttribute('data-tab'));
    });
  });
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'apps' || h === 'projects') { show(h); var w = document.getElementById('work'); if (w) w.scrollIntoView(); return true; }
    return false;
  }
  if (!fromHash()) show('apps');
  addEventListener('hashchange', fromHash);
})();
