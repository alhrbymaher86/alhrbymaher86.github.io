(function () {
  const projects = window.PROJECTS || [];
  const site = window.SITE || {};
  const grid = document.getElementById('projectGrid');
  const filters = document.getElementById('filters');
  const search = document.getElementById('search');
  let active = 'الكل', q = '';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };

  function renderFilters() {
    const cats = ['الكل', ...new Set(projects.map(p => p.category))];
    filters.innerHTML = '';
    if (cats.length < 3) filters.style.display = 'none';
    cats.forEach(c => {
      const b = el('button', 'chip' + (c === active ? ' on' : ''), c); b.type = 'button';
      b.addEventListener('click', () => { active = c; renderFilters(); renderGrid(); });
      filters.appendChild(b);
    });
    if (projects.length < 4) search.style.display = 'none';
  }

  function renderGrid() {
    grid.innerHTML = '';
    const list = projects.filter(p => (active === 'الكل' || p.category === active) &&
      (!q || (p.title + ' ' + p.description + ' ' + (p.tags || []).join(' ')).toLowerCase().includes(q)));
    list.forEach(p => {
      const card = el('article', 'card reveal');
      const top = el('div', 'card-top');
      top.appendChild(el('span', 'badge', p.category));
      top.appendChild(el('span', 'status ' + (p.status === 'متاح' ? 'ok' : 'wip'), p.status));
      card.appendChild(top);
      card.appendChild(el('h3', '', p.title));
      card.appendChild(el('p', '', p.description));
      const tags = el('div', 'tags');
      (p.tags || []).forEach(t => tags.appendChild(el('span', 'tag', '#' + t)));
      card.appendChild(tags);
      const links = el('div', 'card-links');
      const a = el('a', 'btn primary', p.status === 'متاح' ? 'افتح المشروع' : 'قريباً');
      if (p.status === 'متاح' && p.url) a.href = p.url; else a.classList.add('disabled');
      links.appendChild(a);
      if (p.repo) { const r = el('a', 'btn', 'الكود'); r.href = p.repo; r.target = '_blank'; r.rel = 'noopener'; links.appendChild(r); }
      card.appendChild(links);
      grid.appendChild(card);
    });
    if (!list.length) grid.appendChild(el('p', 'muted', 'لا توجد مشاريع مطابقة.'));
    else if (active === 'الكل' && !q) {
      const soon = el('article', 'card soon');
      soon.appendChild(el('b', '', 'مشروع جديد قريباً'));
      soon.appendChild(el('span', '', 'أعمل على أدوات إضافية وسأنشرها هنا'));
      grid.appendChild(soon);
    }
    observe();
  }

  let io;
  function observe() {
    const items = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    items.forEach(i => io.observe(i));
  }

  // failsafe: لا تبقى عناصر مخفية أبداً
  setTimeout(() => document.querySelectorAll('.reveal').forEach(i => i.classList.add('in')), 2500);
  search.addEventListener('input', () => { q = search.value.trim().toLowerCase(); renderGrid(); });
  renderFilters(); renderGrid(); observe();
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('statProjects').textContent = projects.filter(p => p.status === 'متاح').length;

  const labels = { github: 'GitHub', linkedin: 'LinkedIn', x: 'X', whatsapp: 'واتساب', youtube: 'YouTube' };
  const soc = document.getElementById('social');
  Object.keys(site.social || {}).forEach(k => {
    if (site.social[k]) { const a = el('a', '', labels[k] || k); a.href = site.social[k]; a.target = '_blank'; a.rel = 'noopener'; soc.appendChild(a); }
  });

  const bar = document.getElementById('progress');
  addEventListener('scroll', () => {
    const h = document.documentElement, m = h.scrollHeight - h.clientHeight;
    bar.style.width = (m > 0 ? (h.scrollTop / m) * 100 : 0) + '%';
  }, { passive: true });

  const menuBtn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
  nav.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });

  document.getElementById('themeBtn').addEventListener('click', () => {
    const root = document.documentElement;
    const cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = document.getElementById('cName').value.trim(), m = document.getElementById('cMsg').value.trim();
    const note = document.getElementById('formNote');
    if (!n || !m) { note.textContent = 'فضلاً اكتب الاسم والرسالة.'; return; }
    note.textContent = 'سيُفتح تطبيق البريد لإرسال رسالتك.';
    location.href = 'mailto:' + (site.email || 'alhrbymaher86@gmail.com') + '?subject=' + encodeURIComponent('رسالة من الموقع - ' + n) + '&body=' + encodeURIComponent(m + '\n\n' + n);
  });
})();
