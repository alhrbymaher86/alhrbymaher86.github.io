/* نافذة «مثال توضيحي»: لقطات حقيقية للتطبيقات تتبدّل تلقائياً، والشرح يتغيّر مع كل لقطة.
   تقرأ MaherApps.list: أي تطبيق جديد له shots:[{img,cap}] يدخل تلقائياً. */
(function () {
  var host = document.getElementById('showcase');
  if (!host || !window.MaherApps) return;
  var slides = [];
  MaherApps.list.forEach(function (a) {
    (a.shots || []).forEach(function (s) { slides.push({ img: s.img, cap: s.cap, app: a.name, href: a.webVersion || a.page }); });
  });
  if (!slides.length) { host.hidden = true; return; }

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html = '<span class="sc-badge">مثال توضيحي</span><div class="sc-phone"><span class="sc-notch" aria-hidden="true"></span><div class="sc-screen">';
  slides.forEach(function (s, i) { html += '<img class="sc-img' + (i ? '' : ' on') + '" src="' + s.img + '" alt="لقطة من ' + s.app + ': ' + s.cap + '"' + (i ? ' loading="lazy"' : '') + ' width="585" height="1140">'; });
  html += '</div><div class="sc-bar" aria-hidden="true"><i></i></div></div>' +
    '<div class="sc-cap" role="status" aria-live="polite"><span class="sc-ck" aria-hidden="true">&#10003;</span><span class="sc-tx"></span></div>' +
    '<a class="sc-app" href="#"></a><div class="sc-dots" role="tablist" aria-label="اختيار اللقطة"></div>';
  host.innerHTML = html;

  var imgs = host.querySelectorAll('.sc-img'), cap = host.querySelector('.sc-cap'), tx = host.querySelector('.sc-tx'),
      link = host.querySelector('.sc-app'), dots = host.querySelector('.sc-dots'), bar = host.querySelector('.sc-bar i'),
      cur = 0, timer = null, DUR = 4200, paused = false;
  slides.forEach(function (s, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', s.cap);
    b.addEventListener('click', function () { go(i, true); }); dots.appendChild(b);
  });
  function go(i, manual) {
    cur = (i + slides.length) % slides.length;
    for (var k = 0; k < imgs.length; k++) { imgs[k].classList.toggle('on', k === cur); dots.children[k].setAttribute('aria-selected', k === cur ? 'true' : 'false'); dots.children[k].classList.toggle('on', k === cur); }
    cap.classList.remove('in'); void cap.offsetWidth; tx.textContent = slides[cur].cap; cap.classList.add('in');
    link.textContent = slides[cur].app + ' ←'; link.href = slides[cur].href;
    bar.style.animation = 'none'; void bar.offsetWidth; if (!reduce) bar.style.animation = 'scbar ' + DUR + 'ms linear forwards';
    schedule();
  }
  function schedule() { clearTimeout(timer); if (reduce || paused || slides.length < 2) return; timer = setTimeout(function () { go(cur + 1); }, DUR); }
  function pause(v) { paused = v; if (v) { clearTimeout(timer); bar.style.animationPlayState = 'paused'; } else { bar.style.animationPlayState = ''; go(cur); } }
  host.addEventListener('mouseenter', function () { pause(true); }); host.addEventListener('mouseleave', function () { pause(false); });
  host.addEventListener('focusin', function () { pause(true); }); host.addEventListener('focusout', function () { pause(false); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(timer); } else if (!paused) go(cur); });
  go(0);

  var sb = document.getElementById('sbShare');
  if (sb) sb.addEventListener('click', function () { if (window.MaherShare) MaherShare.open(); });
})();
