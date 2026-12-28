/* ============================================================
   MAHER LAB — بيانات التطبيقات (مصدر واحد للحقيقة)
   لإضافة تطبيق جديد: أضف عنصراً هنا + مجلد apps/<id>/ (انسخ مجلد mizan).
   لتفعيل زر المتجر بعد النشر: ضع رابط المتجر في stores.android أو stores.ios.
   ============================================================ */
(function () {
  var SITE = {
    email: 'alhrbymaher86@gmail.com',
    whatsapp: '966501080292'
  };

  var APPS = [
    {
      id: 'mizan',
      name: 'ميزان Mizan',
      nameEn: 'Mizan',
      tagline: 'أموالك تحت سيطرتك',
      short: 'وزّع راتبك بقاعدة 70/20/10، واحفظ أشهرك، وتابع صندوق الطوارئ والاستثمار وسداد الديون.',
      platforms: ['ios', 'android'],
      price: 'مجاني',
      status: 'soon',            // soon = قريباً | live = متاح
      stores: { android: '', ios: '' },
      icon: 'assets/apps/mizan/icon.png',
      page: 'apps/mizan/index.html',
      privacy: 'apps/mizan/privacy/index.html',
      terms: 'apps/mizan/terms/index.html',
      support: 'apps/mizan/support/index.html',
      webVersion: 'apps/mizan/app/index.html',
      /* لقطات تظهر في نافذة «مثال توضيحي» في الصفحة الرئيسية. أضف لكل تطبيق جديد لقطاته وشرحاً قصيراً لكل لقطة */
      shots: [
        { img: 'assets/apps/mizan/shots/calc.jpg',   cap: 'تُحسب النسبة والمتبقي تلقائياً' },
        { img: 'assets/apps/mizan/shots/months.jpg', cap: 'احفظ كل شهر وتابع ملخص سنتك' },
        { img: 'assets/apps/mizan/shots/goals.jpg',  cap: 'تابع صندوق الطوارئ وأهدافك خطوة بخطوة' }
      ],
      colors: { brand: '#4A1B7E', dark: '#2E0B52', gold: '#D4A843', goldLight: '#F5DC8F', bg: '#F7F4FC' }
    }
  ];

  function byId(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i]; return null; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function plat(p) { return p === 'ios' ? 'iOS' : 'Android'; }

  /* أزرار المتجر: تُفعّل تلقائياً عند وجود رابط، وتظهر «قريباً» بدونه */
  function storeBtn(app, kind, base) {
    var url = app.stores[kind];
    var name = kind === 'ios' ? 'App Store' : 'Google Play';
    var a = el('a', 'store-btn ' + kind);
    a.innerHTML = '<span class="s-ico" aria-hidden="true">' + (kind === 'ios' ? '&#11015;' : '&#9654;') + '</span>' +
      '<span class="s-txt"><small>' + (url ? 'حمّله الآن من' : 'قريباً على') + '</small><b>' + name + '</b></span>';
    if (url) { a.href = url; a.rel = 'noopener'; a.target = '_blank'; }
    else { a.className += ' disabled'; a.setAttribute('aria-disabled', 'true'); a.setAttribute('role', 'link'); a.tabIndex = -1; }
    return a;
  }
  function storeButtons(app, base) {
    var box = el('div', 'store-row');
    app.platforms.slice().sort().reverse().forEach(function (k) { box.appendChild(storeBtn(app, k, base)); });
    return box;
  }

  function renderCards(target, base) {
    if (!target) return;
    target.innerHTML = '';
    APPS.forEach(function (app) {
      var c = el('article', 'app-card');
      c.style.setProperty('--ab', app.colors.brand); c.style.setProperty('--ag', app.colors.gold); c.style.setProperty('--ad', app.colors.dark);
      var badge = app.status === 'live' ? '<span class="a-chip ok">متاح الآن</span>' : '<span class="a-chip soon">قريباً</span>';
      c.innerHTML =
        '<a class="app-card-top" href="' + base + app.page + '" aria-label="تفاصيل تطبيق ' + app.name + '">' +
          '<img class="app-ico" src="' + base + app.icon + '" alt="أيقونة تطبيق ' + app.name + '" width="72" height="72" loading="lazy">' +
          '<div><h3>' + app.name + '</h3><p class="a-tag">' + app.tagline + '</p></div>' +
        '</a>' +
        '<p class="app-desc">' + app.short + '</p>' +
        '<div class="a-chips">' + badge + app.platforms.map(function (p) { return '<span class="a-chip">' + plat(p) + '</span>'; }).join('') + '<span class="a-chip">' + app.price + '</span></div>';
      c.appendChild(storeButtons(app, base));
      var acts = el('div', 'app-actions');
      if (app.webVersion) { var tryb = el('a', 'btn gold-btn app-try', 'ادخل وجرّب <span aria-hidden="true">&larr;</span>'); tryb.href = base + app.webVersion; acts.appendChild(tryb); }
      var more = el('a', 'btn app-more', 'تفاصيل التطبيق'); more.href = base + app.page; acts.appendChild(more);
      c.appendChild(acts);
      target.appendChild(c);
    });
  }

  /* هيكل مشترك للصفحات الداخلية (رأس + تذييل) */
  function shell(base, appId) {
    var A = appId ? byId(appId) : null;
    var supUrl = A && A.support ? base + A.support : base + 'support/index.html';
    var prvUrl = A ? base + A.privacy : base + 'privacy/index.html';
    var supTxt = A ? 'دعم ' + A.name : 'الدعم';
    var prvTxt = A ? 'خصوصية ' + A.name : 'سياسة الخصوصية';
    var trmLink = (A && A.terms) ? '<a href="' + base + A.terms + '">بنود ' + A.name + '</a>' : '';
    var h = document.getElementById('site-header');
    if (h) h.innerHTML =
      '<header class="s-header"><div class="s-wrap">' +
      '<a class="s-brand" href="' + base + 'index.html"><span class="lanim" role="img" aria-label="MAHER LAB — Build. Simplify. Improve."><span class="lanim-in"><img class="lb-bg" src="' + base + 'assets/lb-bg.jpg" alt="" width="690" height="172"><span class="lb-g lb-ly lb-icon"><img src="' + base + 'assets/lb-icon.png" alt="" width="328" height="224"><img class="lb-hl lb-hl-icon" src="' + base + 'assets/lb-icon.png" alt="" width="328" height="224"></span><span class="lb-g lb-ly lb-text"><img src="' + base + 'assets/lb-text.png" alt="" width="328" height="224"><img class="lb-hl lb-hl-text" src="' + base + 'assets/lb-text.png" alt="" width="328" height="224"></span></span></span></a>' +
      '<nav class="s-nav" aria-label="التنقل الرئيسي">' +
        '<a href="' + base + 'index.html">الرئيسية</a>' +
        '<a href="' + base + 'index.html#work">التطبيقات والمشاريع</a>' +
        '<a href="' + base + 'support/index.html">الدعم</a>' +
      '</nav>' +
      '<button class="s-theme" id="sTheme" type="button" aria-label="تبديل الوضع الليلي">&#9680;</button>' +
      '</div></header>';
    var f = document.getElementById('site-footer');
    if (f) f.innerHTML =
      '<footer class="s-footer"><div class="s-wrap s-foot">' +
      '<span>&copy; ' + new Date().getFullYear() + ' MAHER LAB. جميع الحقوق محفوظة.<small>Build. Simplify. Improve.</small></span>' +
      '<span class="s-links"><a href="' + supUrl + '">' + supTxt + '</a><a href="' + prvUrl + '">' + prvTxt + '</a>' + trmLink + '<a href="mailto:' + SITE.email + '">' + SITE.email + '</a></span>' +
      '</div></footer>';
    var b = document.getElementById('sTheme');
    if (b) b.addEventListener('click', function () {
      var r = document.documentElement, t = r.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      r.setAttribute('data-theme', t); try { localStorage.setItem('theme', t); } catch (e) {}
    });
  }

  /* تعبئة صفحة تطبيق من البيانات */
  function hydrate(id, base) {
    var app = byId(id); if (!app) return;
    var r = document.documentElement.style;
    r.setProperty('--ab', app.colors.brand); r.setProperty('--ad', app.colors.dark);
    r.setProperty('--ag', app.colors.gold); r.setProperty('--agl', app.colors.goldLight); r.setProperty('--abg', app.colors.bg);
    document.querySelectorAll('[data-stores]').forEach(function (n) { n.innerHTML = ''; n.appendChild(storeButtons(app, base)); });
    document.querySelectorAll('[data-spec]').forEach(function (n) {
      var k = n.getAttribute('data-spec');
      if (k === 'price') n.textContent = app.price;
      if (k === 'platforms') n.textContent = app.platforms.map(plat).join(' · ');
      if (k === 'status') n.textContent = app.status === 'live' ? 'متاح للتحميل' : 'قريباً في المتاجر';
    });
  }

  function contactLinks() {
    document.querySelectorAll('[data-mail]').forEach(function (a) { a.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(a.getAttribute('data-mail') || 'تواصل'); if (!a.textContent.trim()) a.textContent = SITE.email; });
    document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(a.getAttribute('data-wa') || ''); a.target = '_blank'; a.rel = 'noopener'; });
  }

  window.MaherApps = { list: APPS, site: SITE, byId: byId, renderCards: renderCards, shell: shell, hydrate: hydrate, contactLinks: contactLinks };

  document.addEventListener('DOMContentLoaded', function () {
    var g = document.getElementById('appsGrid');
    if (g) renderCards(g, '');
    contactLinks();
  });
})();
