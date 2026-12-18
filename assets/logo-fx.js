/* يضيف بريقاً وشرارات متحركة لشعار الموقع (الرأس والتذييل) */
(function () {
  var spots = {
    '.logo3d': [[-4, 6, 11, 0], [88, -5, 14, 1.1], [92, 62, 9, 2.1], [14, 88, 10, 2.8]],
    '.lanim': [[-2, 4, 10, 0.2], [93, 2, 12, 1.3], [96, 66, 9, 2.2], [3, 80, 9, 2.9], [50, -4, 8, 1.8]],
    '.foot-logo': [[-3, 8, 16, 0.3], [90, -6, 20, 1.4], [96, 58, 13, 2.3], [8, 92, 15, 3], [48, -9, 12, 1.9]]
  };
  Object.keys(spots).forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (box) {
      if (box.querySelector('.lfx-shine')) return;
      var shine = document.createElement('i'); shine.className = 'lfx-shine'; shine.setAttribute('aria-hidden', 'true'); box.appendChild(shine);
      spots[sel].forEach(function (p) {
        var s = document.createElement('b'); s.className = 'lfx-spark'; s.setAttribute('aria-hidden', 'true');
        s.style.cssText = 'left:' + p[0] + '%;top:' + p[1] + '%;--s:' + p[2] + 'px;--d:' + p[3] + 's';
        box.appendChild(s);
      });
    });
  });
})();
