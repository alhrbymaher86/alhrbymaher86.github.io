(function () {
  const KEY = 'salaryCalc.v1';
  const TL_KEY = 'timeline.v1';
  const GROUPS = [
    { id: 'exp', title: 'بنود المصاريف', pctInput: 'p-exp', tile: 's-exp' },
    { id: 'sav', title: 'الادخار والاستثمار', pctInput: 'p-sav', tile: 's-sav' },
    { id: 'debt', title: 'سداد الديون', pctInput: 'p-debt', tile: 's-debt' }
  ];
  /* أول ثلاثة بنود في الادخار والاستثمار: نسب ثابتة من حصة الادخار (50 ثم 30 ثم 20) وتُحسب تلقائياً */
  const FIXED_SAV = [
    { n: 'الطوارئ (6 رواتب)', p: 50 },
    { n: 'استثمار (أسهم/صناديق)', p: 30 },
    { n: 'صندوق الأزمات', p: 20 }
  ];
  const DEFAULTS = () => ({
    salary: '', pct: { exp: 70, sav: 20, debt: 10 },
    items: {
      exp: ['إيجار السكن', 'فواتير (كهرباء وماء)', 'طعام ومقاضي', 'مواصلات ووقود', 'اتصالات وإنترنت', 'قسط السيارة', 'ترفيه ومتفرقات'].map(n => ({ n, a: '' })),
      sav: FIXED_SAV.map(f => ({ n: f.n, a: '', fixed: true, p: f.p })).concat(['ادخار شهري', 'ادخار لهدف محدد'].map(n => ({ n, a: '' }))),
      debt: ['قسط قرض', 'دين شخصي', 'دين شخصي 2', 'أخرى'].map(n => ({ n, a: '' }))
    }
  });

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || DEFAULTS(); } catch (e) { state = DEFAULTS(); }
  if (!state.items || !state.pct) state = DEFAULTS();
  /* ترحيل البيانات المحفوظة: تثبيت البنود الثلاثة الأولى في الادخار والاستثمار */
  (function normaliseSav() {
    const rest = (state.items.sav || []).filter(it => !it.fixed && !FIXED_SAV.some(f => f.n === it.n));
    state.items.sav = FIXED_SAV.map(f => ({ n: f.n, a: '', fixed: true, p: f.p })).concat(rest);
  })();

  const $ = id => document.getElementById(id);
  const num = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; };
  const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = v => (v * 100).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  const refs = {};
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  function buildGroup(g) {
    const box = mk('div', 'panel box');
    box.appendChild(mk('h3', '', g.title));
    const share = mk('div', 'share'); box.appendChild(share);
    const table = mk('table');
    const thead = table.createTHead().insertRow();
    ['البند', 'أدخل المبلغ', 'النسبة', 'المبلغ', ''].forEach(t => thead.appendChild(mk('th', '', t)));
    const tbody = table.createTBody();
    const tfoot = table.createTFoot();
    const r1 = tfoot.insertRow(), r2 = tfoot.insertRow();
    r1.appendChild(mk('td', '', 'الإجمالي')); r1.appendChild(mk('td'));
    const tP = mk('td'), tA = mk('td'); r1.appendChild(tP); r1.appendChild(tA); r1.appendChild(mk('td'));
    r2.appendChild(mk('td', '', 'المتبقي من الحصة')); r2.appendChild(mk('td'));
    const lP = mk('td'), lA = mk('td'); r2.appendChild(lP); r2.appendChild(lA); r2.appendChild(mk('td'));
    const wrap = mk('div', 'tbl-wrap'); wrap.appendChild(table); box.appendChild(wrap);
    const add = mk('button', 'btn', '+ إضافة بند'); add.type = 'button'; add.style.marginTop = '10px';
    add.addEventListener('click', () => { state.items[g.id].push({ n: 'بند جديد', a: '' }); save(); renderRows(g); update(); });
    box.appendChild(add);
    refs[g.id] = { share, tbody, tP, tA, lP, lA, rows: [] };
    return box;
  }

  function renderRows(g) {
    const r = refs[g.id]; r.tbody.innerHTML = ''; r.rows = [];
    state.items[g.id].forEach((it, i) => {
      const tr = r.tbody.insertRow();
      const nameTd = mk('td', 'name'); const nIn = mk('input'); nIn.type = 'text'; nIn.value = it.n; nIn.setAttribute('aria-label', 'اسم البند');
      if (it.fixed) { nIn.readOnly = true; nIn.classList.add('locked'); nIn.title = 'بند ثابت لا يمكن تعديله'; }
      else nIn.addEventListener('input', () => { it.n = nIn.value; save(); });
      nameTd.appendChild(nIn); tr.appendChild(nameTd);
      const aTd = mk('td'); const aIn = mk('input'); aIn.type = 'number'; aIn.min = '0'; aIn.step = 'any'; aIn.inputMode = 'decimal'; aIn.value = it.a; aIn.setAttribute('aria-label', 'المبلغ');
      if (it.fixed) { aIn.readOnly = true; aIn.tabIndex = -1; aIn.classList.add('locked'); aIn.title = 'يُحسب تلقائياً من حصة الادخار'; }
      else aIn.addEventListener('input', () => { it.a = aIn.value; save(); update(); });
      aTd.appendChild(aIn); tr.appendChild(aTd);
      const pTd = mk('td', 'pct'), mTd = mk('td', 'amt'); tr.appendChild(pTd); tr.appendChild(mTd);
      const rmTd = mk('td'); let aInRef = aIn;
      if (it.fixed) { const lock = mk('span', 'lock', '\uD83D\uDD12'); lock.title = 'نسبة ثابتة ' + it.p + '%'; rmTd.appendChild(lock); }
      else { const rm = mk('button', 'rm', '\u2715'); rm.type = 'button'; rm.title = 'حذف البند'; rm.setAttribute('aria-label', 'حذف البند');
        rm.addEventListener('click', () => { state.items[g.id].splice(i, 1); save(); renderRows(g); update(); }); rmTd.appendChild(rm); }
      tr.appendChild(rmTd);
      r.rows.push({ pTd, mTd, it, aIn: aInRef });
    });
  }

  function update() {
    const salary = num(state.salary);
    let sumPct = 0, totalAll = 0;
    GROUPS.forEach(g => {
      const p = num(state.pct[g.id]); sumPct += p;
      const share = salary * p / 100; const r = refs[g.id];
      $(g.tile).textContent = fmt(share);
      r.share.textContent = 'حصة ' + p + '% من الراتب = ' + fmt(share);
      let total = 0;
      r.rows.forEach(row => {
        if (row.it.fixed) { /* مبلغ تلقائي = حصة الادخار × النسبة الثابتة */
          row.it.a = share > 0 ? String(Math.round(share * row.it.p) / 100) : '';
          row.aIn.value = row.it.a;
        }
        const has = row.it.a !== '' && row.it.a !== null;
        const a = num(row.it.a); total += a;
        row.pTd.textContent = row.it.fixed ? pct(row.it.p / 100) : (has && share > 0 ? pct(a / share) : '');
        row.mTd.textContent = has ? fmt(a) : '';
      });
      totalAll += total;
      r.tA.textContent = fmt(total); r.tP.textContent = share > 0 ? pct(total / share) : '0.0%';
      const left = share - total;
      r.lA.textContent = fmt(left); r.lP.textContent = share > 0 ? pct(left / share) : '0.0%';
      r.lA.classList.toggle('neg', left < 0); r.lP.classList.toggle('neg', left < 0);
    });
    $('s-left').textContent = fmt(salary - totalAll);
    const st = $('pctStatus'); const ok = Math.abs(sumPct - 100) < 0.0001;
    st.textContent = ok ? 'مجموع نسب الحصص = 100% - التوزيع صحيح' : 'تنبيه: مجموع النسب = ' + sumPct + '% ويجب أن يساوي 100%';
    st.className = 'status-msg ' + (ok ? 'ok' : 'bad');
  }

  /* ---- حفظ الشهر في المخطط الزمني ---- */
  const MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function snapshot() {
    const r2 = x => Math.round(x * 100) / 100, s = x => x ? String(r2(x)) : '';
    const sum = g => state.items[g].reduce((a, it) => a + num(it.a), 0);
    const part = (g, w) => state.items[g].filter(it => (it.n || '').includes(w)).reduce((a, it) => a + num(it.a), 0);
    return { salary: s(num(state.salary)), exp: s(sum('exp')), sav: s(sum('sav')), debt: s(sum('debt')), em: s(part('sav', 'طوارئ')), inv: s(part('sav', 'استثمار')) };
  }
  const now = new Date();
  $('saveMonth').value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
  $('saveTl').addEventListener('click', () => {
    const msg = $('saveMsg'), m = $('saveMonth').value;
    if (!/^\d{4}-\d{2}$/.test(m)) { msg.textContent = 'اختر الشهر بصيغة السنة-الشهر مثل 2026-11'; msg.className = 'save-msg neg'; return; }
    let tl; try { tl = JSON.parse(localStorage.getItem(TL_KEY)) || {}; } catch (e) { tl = {}; }
    if (!tl.months || typeof tl.months !== 'object') tl.months = {};
    if (!tl.start) tl.start = m;
    update();
    tl.months[m] = snapshot();
    tl.expPct = state.pct.exp;
    try { localStorage.setItem(TL_KEY, JSON.stringify(tl)); } catch (e) { msg.textContent = 'تعذّر الحفظ في هذا المتصفح.'; msg.className = 'save-msg neg'; return; }
    const [y, mm] = m.split('-').map(Number);
    msg.textContent = 'تم حفظ شهر ' + MN[mm - 1] + ' ' + y + ' في المخطط الزمني.';
    msg.className = 'save-msg'; msg.style.color = 'var(--ok)';
  });

  const cols = $('cols');
  GROUPS.forEach(g => { cols.appendChild(buildGroup(g)); renderRows(g); });
  $('salary').value = state.salary;
  $('salary').addEventListener('input', e => { state.salary = e.target.value; save(); update(); });
  GROUPS.forEach(g => {
    const el = $(g.pctInput); el.value = state.pct[g.id];
    el.addEventListener('input', () => { state.pct[g.id] = el.value; save(); update(); });
  });
  $('reset').addEventListener('click', () => {
    if (!confirm('سيتم مسح كل المبالغ والعودة للقيم الافتراضية. متابعة؟')) return;
    state = DEFAULTS(); save(); location.reload();
  });
  $('year').textContent = new Date().getFullYear();
  update();
})();
