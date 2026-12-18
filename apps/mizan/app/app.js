/* ميزان — نسخة الويب. تنقل منطق التطبيق (lib/models.dart) وشاشاته (calc/months/goals) كما هي.
   البيانات تُحفظ في متصفحك فقط (localStorage) بصيغة JSON مطابقة لصيغة التطبيق. */
(function () {
  'use strict';
  const KEY = 'mizan_web_data_v1', LKEY = 'mizan_web_lang';
  const EMAIL = 'alhrbymaher86@gmail.com', WA = '966501080292';
  const C = { blue: '#7041C8', gold: '#B8860B', silver: '#6B7194', ink: '#1E1233', muted: '#6E6685', line: '#E6E0F0', amber: '#D97706' };

  /* ---------- اللغة ---------- */
  let EN = false;
  try { EN = localStorage.getItem(LKEY) === 'en'; } catch (e) {}
  const tr = (a, e) => (EN ? e : a);
  const AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const EN_M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthName = m0 => (EN ? EN_M : AR_M)[m0];
  const ITEM_EN = {
    'إيجار السكن': 'Rent', 'فواتير (كهرباء وماء)': 'Utilities (electricity & water)', 'طعام ومقاضي': 'Food & groceries',
    'مواصلات ووقود': 'Transport & fuel', 'اتصالات وإنترنت': 'Phone & internet', 'ترفيه ومتفرقات': 'Entertainment & misc',
    'صندوق الطوارئ': 'Emergency fund', 'استثمار (أسهم/صناديق)': 'Investment (stocks/funds)', 'صندوق الأزمات': 'Crisis fund',
    'قسط': 'Installment', 'دين شخصي': 'Personal debt', 'أخرى': 'Other', 'بند جديد': 'New item'
  };
  const itemLabel = n => (EN ? (ITEM_EN[n] || n) : n);

  /* ---------- تنسيق الأرقام (مطابق لـ common.dart) ---------- */
  function fmt(v, d) {
    d = d === undefined ? 2 : d;
    const s = v.toFixed(d), parts = s.split('.');
    let neg = parts[0].startsWith('-');
    let ip = parts[0].replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fp = d > 0 ? (parts[1] || '').replace(/0+$/, '') : '';
    if (ip === '0' && !fp) neg = false;
    return (neg ? '-' : '') + ip + (fp ? '.' + fp : '');
  }
  function fmtPct(v) {
    let s = (v * 100).toFixed(1);
    if (s.endsWith('.0')) s = s.slice(0, -2);
    if (s === '-0') s = '0';
    return s + '%';
  }
  const dashMoney = v => (v == null ? '-' : fmt(v));
  const dashPct = v => (v == null ? '-' : fmtPct(v));
  const dashInt = v => (v == null ? '-' : String(v));
  function parseNum(s) {
    let t = String(s).trim();
    const ar = '٠١٢٣٤٥٦٧٨٩';
    for (let i = 0; i < 10; i++) t = t.split(ar[i]).join(String(i));
    t = t.replace(/٫/g, '.').replace(/٬/g, '').replace(/,/g, '');
    if (!t) return null;
    const n = Number(t);
    return isFinite(n) ? n : null;
  }

  /* ---------- النموذج (مطابق لـ models.dart) ---------- */
  const item = (n, o) => Object.assign({ name: n, amount: null, pct: null }, o || {});
  const fixedSav = () => [item('صندوق الطوارئ', { pct: 0.5 }), item('استثمار (أسهم/صناديق)', { pct: 0.3 }), item('صندوق الأزمات', { pct: 0.2 })];
  const defPlan = () => ({
    salary: 0, expPct: 0.7, savPct: 0.2, debtPct: 0.1,
    expenses: ['إيجار السكن', 'فواتير (كهرباء وماء)', 'طعام ومقاضي', 'مواصلات ووقود', 'اتصالات وإنترنت', 'ترفيه ومتفرقات'].map(n => item(n)),
    savings: fixedSav(),
    debts: ['قسط', 'دين شخصي', 'أخرى'].map(n => item(n))
  });
  const lock = p => { p.expPct = 0.7; p.savPct = 0.2; p.debtPct = 0.1; p.savings = fixedSav(); return p; };
  const cp = o => JSON.parse(JSON.stringify(o));
  const expB = p => p.salary * p.expPct, savB = p => p.salary * p.savPct, debtB = p => p.salary * p.debtPct;
  const savAmt = (p, i) => (i.pct != null ? savB(p) * i.pct : (i.amount || 0));
  const sumA = a => a.reduce((s, i) => s + (i.amount || 0), 0);
  const expT = p => sumA(p.expenses), debtT = p => sumA(p.debts);
  const savT = p => p.savings.reduce((s, i) => s + savAmt(p, i), 0);
  const byName = (p, w) => p.savings.filter(i => i.name.includes(w)).reduce((s, i) => s + savAmt(p, i), 0);
  const emerg = p => byName(p, 'طوارئ'), invest = p => byName(p, 'استثمار');

  const planToJson = p => ({
    s: p.salary, ep: p.expPct, sp: p.savPct, dp: p.debtPct,
    e: p.expenses.map(i => ({ n: i.name, a: i.amount, p: i.pct })),
    sv: p.savings.map(i => ({ n: i.name, a: i.amount, p: i.pct })),
    d: p.debts.map(i => ({ n: i.name, a: i.amount, p: i.pct }))
  });
  const planFromJson = j => {
    const l = k => (j[k] || []).map(x => item(String(x.n == null ? '' : x.n), { amount: typeof x.a === 'number' ? x.a : null, pct: typeof x.p === 'number' ? x.p : null }));
    return lock({ salary: Number(j.s) || 0, expPct: Number(j.ep), savPct: Number(j.sp), debtPct: Number(j.dp), expenses: l('e'), savings: l('sv'), debts: l('d') });
  };

  const defData = () => {
    const n = new Date();
    return { plan: defPlan(), sy: Math.min(2040, Math.max(2024, n.getFullYear())), sm: n.getMonth() + 1, cur: 0, snaps: {}, goals: { em: 6, eo: 0, it: 0, io: 0, dt: 0, do: 0 } };
  };
  function dataFromJson(j) {
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const snaps = {};
    Object.keys(j.snaps || {}).forEach(k => { snaps[Number(k)] = planFromJson(j.snaps[k]); });
    const g = j.goals || {};
    const cur = Math.round(num(j.cur, 0));
    return {
      plan: planFromJson(j.plan),
      sy: Math.round(num(j.sy, new Date().getFullYear())), sm: Math.min(12, Math.max(1, Math.round(num(j.sm, 1)))),
      cur: Math.min(11, Math.max(0, cur)), snaps,
      goals: { em: num(g.em, 6), eo: num(g.eo, 0), it: num(g.it, 0), io: num(g.io, 0), dt: num(g.dt, 0), do: num(g.do, 0) }
    };
  }
  function dataToJson(d) {
    const snaps = {};
    Object.keys(d.snaps).forEach(k => { snaps[k] = planToJson(d.snaps[k]); });
    return { plan: planToJson(d.plan), sy: d.sy, sm: d.sm, cur: d.cur, snaps, goals: d.goals };
  }
  let D;
  try { D = dataFromJson(JSON.parse(localStorage.getItem(KEY))); } catch (e) { D = defData(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(dataToJson(D))); } catch (e) {} };

  const label = i => { const m0 = D.sm - 1 + i; return monthName(m0 % 12) + ' ' + (D.sy + Math.floor(m0 / 12)); };
  const planAt = i => (i === D.cur ? D.plan : D.snaps[i] || null);
  function switchMonth(i) {
    if (i === D.cur) return;
    D.snaps[D.cur] = cp(D.plan);
    D.cur = i;
    if (D.snaps[i]) D.plan = cp(D.snaps[i]);
  }
  function rowsOf() {
    return Array.from({ length: 12 }, (_, i) => {
      const p = planAt(i);
      if (!p) return { index: i, label: label(i), has: false, isCurrent: i === D.cur, exp: 0, sav: 0, debt: 0 };
      const exp = expT(p), sav = savT(p), debt = debtT(p);
      return {
        index: i, label: label(i), has: true, isCurrent: i === D.cur, salary: p.salary, exp, sav, debt, limit: expB(p),
        left: p.salary - (exp + sav + debt), rate: p.salary === 0 ? null : sav / p.salary,
        status: expB(p) != null ? (exp > expB(p) ? 'over' : 'ok') : null
      };
    });
  }
  const deposits = f => Array.from({ length: 12 }, (_, i) => { if (i > D.cur) return 0; const p = planAt(i); return p ? f(p) : 0; });
  function cumulative(opening, dep) { let run = opening; return Array.from({ length: 12 }, (_, i) => { if (i > D.cur) return null; run += dep[i]; return run; }); }
  function stats(opening, target, dep) {
    const upto = dep.slice(0, D.cur + 1), sum = upto.reduce((a, b) => a + b, 0), pos = upto.filter(x => x > 0);
    const avg = pos.length ? pos.reduce((a, b) => a + b, 0) / pos.length : 0;
    const balance = opening + sum;
    const progress = target > 0 ? balance / target : null;
    const remaining = target > 0 ? Math.max(0, target - balance) : 0;
    let left = null;
    if (target > 0) { if (balance >= target) left = 0; else if (avg > 0) left = Math.ceil((target - balance) / avg); }
    return { balance, target, remaining, avg, progress, monthsLeft: left };
  }

  /* ---------- أدوات DOM ---------- */
  function h(tag, props) {
    const e = document.createElement(tag);
    Object.keys(props || {}).forEach(k => {
      if (props[k] == null) return;
      if (k === 'class') e.className = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    });
    for (let i = 2; i < arguments.length; i++) {
      const c = arguments[i];
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  const se = (t, a, txt) => { const e = document.createElementNS(svgNS, t); Object.keys(a || {}).forEach(k => e.setAttribute(k, a[k])); if (txt !== undefined) e.textContent = txt; return e; };
  const icon = (inner, cls) => { const s = se('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); s.innerHTML = inner; if (cls) s.setAttribute('class', cls); return s; };
  const $ = id => document.getElementById(id);

  let toastT;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
  function ask(title, text, okLabel, cancelLabel) {
    return new Promise(res => {
      const d = $('dlg'); d.innerHTML = '';
      const done = v => { d.close(); res(v); };
      d.append(h('h3', {}, title), h('p', {}, text),
        h('div', { class: 'acts' },
          cancelLabel ? h('button', { class: 'btn ghost', type: 'button', onclick: () => done(false) }, cancelLabel) : null,
          h('button', { class: 'btn', type: 'button', onclick: () => done(true) }, okLabel)));
      d.onclose = () => res(false);
      d.showModal();
    });
  }

  /* ---------- مكونات مشتركة ---------- */
  const card = (title, cls) => h('section', { class: 'card ' + (cls || '') }, title ? h('h2', {}, title) : null);
  function numField(get, set, opt) {
    opt = opt || {};
    const el = h('input', { class: 'num', type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: opt.hint || '' });
    const txt = v => { if (v == null) return ''; if (v === 0 && opt.emptyIfZero !== false) return ''; return String(Math.round(v * 100) / 100); };
    el.value = txt(get());
    el.addEventListener('input', () => set(parseNum(el.value)));
    return el;
  }
  function kpiGrid(defs, cls) {
    const grid = h('div', { class: 'kgrid ' + (cls || '') });
    const bs = defs.map(d => { const b = h('b', {}); grid.append(h('div', { class: 'kpi' }, h('small', {}, d.l), b)); return b; });
    return { el: grid, upd() { defs.forEach((d, i) => { bs[i].textContent = d.f(); bs[i].style.color = d.c || C.ink; }); } };
  }
  function lineChart(values, target, color, W) {
    const H = 170, l = 8, r = 8, t = 10, b = 22, w = W - l - r, hh = H - t - b;
    let maxV = target;
    values.forEach(v => { if (v != null) maxV = Math.max(maxV, v); });
    if (maxV <= 0) maxV = 1;
    const s = se('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img' });
    for (let i = 0; i <= 4; i++) s.append(se('line', { x1: l, x2: l + w, y1: t + hh * i / 4, y2: t + hh * i / 4, stroke: C.line, 'stroke-width': 1 }));
    for (let i = 0; i < 12; i++) s.append(se('text', { x: l + w * i / 11, y: t + hh + 15, 'text-anchor': 'middle' }, String(i + 1)));
    if (target > 0) { const y = t + hh * (1 - target / maxV); s.append(se('line', { x1: l, x2: l + w, y1: y, y2: y, stroke: C.amber, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' })); }
    const pts = [];
    values.forEach((v, i) => { if (v != null) pts.push([l + w * i / 11, t + hh * (1 - v / maxV)]); });
    if (pts.length) s.append(se('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    pts.forEach(p => s.append(se('circle', { cx: p[0], cy: p[1], r: 4, fill: color })));
    return s;
  }
  function barsChart(rows, W) {
    const H = 180, l = 6, r = 6, t = 8, b = 22, w = W - l - r, hh = H - t - b;
    let maxV = 1;
    rows.forEach(x => { if (x.has) maxV = Math.max(maxV, x.exp, x.sav, x.debt); });
    const s = se('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img' });
    for (let i = 0; i <= 4; i++) s.append(se('line', { x1: l, x2: l + w, y1: t + hh * i / 4, y2: t + hh * i / 4, stroke: C.line, 'stroke-width': 1 }));
    const slot = w / 12, bw = slot / 4, cols = [C.blue, C.gold, C.silver];
    rows.forEach((x, i) => {
      s.append(se('text', { x: l + slot * i + slot / 2, y: t + hh + 15, 'text-anchor': 'middle' }, String(i + 1)));
      if (!x.has) return;
      [x.exp, x.sav, x.debt].forEach((v, k) => {
        const bh = hh * v / maxV;
        if (bh > 0) s.append(se('rect', { x: l + slot * i + bw * (k + 0.5), y: t + hh - bh, width: bw * 0.9, height: bh, rx: 2, fill: cols[k] }));
      });
    });
    return s;
  }
  const chartW = box => Math.max(240, Math.floor(box.clientWidth || 320));

  /* ---------- شاشة الحاسبة ---------- */
  function viewCalc() {
    const p = D.plan, el = h('div', { class: 'page' }), ups = [];
    const flx = v => Math.max(1, Math.min(100, Math.round(v * 100)));
    const lg = (c, t) => h('span', {}, h('u', { style: 'background:' + c }), t);
    el.append(h('div', { class: 'hero' },
      h('div', { class: 'top' }, h('img', { src: '../../../assets/apps/mizan/logo_mark.png', alt: '' }),
        h('div', {}, h('b', {}, tr('أموالك تحت سيطرتك', 'Your money, under control')), h('small', {}, tr('خطّط .. نظّم .. حقّق أهدافك', 'Plan .. Organize .. Reach your goals')))),
      h('div', { class: 'bar' }, h('i', { style: 'flex:' + flx(p.expPct) + ';background:#B79BF0' }), h('i', { style: 'flex:' + flx(p.savPct) + ';background:#E6B94A' }), h('i', { style: 'flex:' + flx(p.debtPct) + ';background:#D9D3E8' })),
      h('div', { class: 'legend' },
        lg('#B79BF0', tr('مصاريف', 'Expenses') + ' ' + Math.round(p.expPct * 100) + '%'),
        lg('#E6B94A', tr('ادخار واستثمار', 'Savings') + ' ' + Math.round(p.savPct * 100) + '%'),
        lg('#D9D3E8', tr('ديون', 'Debts') + ' ' + Math.round(p.debtPct * 100) + '%'))));

    const sc = card(tr('الشهر المرتبط: ' + label(D.cur), 'Linked month: ' + label(D.cur)));
    sc.append(h('div', { class: 'sal' }, h('span', {}, tr('الراتب الإجمالي', 'Total salary')),
      h('div', { class: 'nw' }, numField(() => p.salary, v => { p.salary = v || 0; commit(); }, { hint: tr('أدخل راتبك', 'Enter your salary') }))));
    el.append(sc);

    const boxes = [[tr('المصاريف', 'Expenses'), p.expPct, expB, C.blue], [tr('الادخار والاستثمار', 'Savings & investment'), p.savPct, savB, C.gold], [tr('سداد الديون', 'Debt repayment'), p.debtPct, debtB, C.silver]];
    const pb = h('div', { class: 'pcts' });
    const amts = boxes.map(b => {
      const a = h('div', { class: 'a' });
      pb.append(h('div', { class: 'pbox', style: 'border-color:' + b[3] }, h('div', { class: 't', style: 'color:' + b[3] }, b[0]), h('div', { class: 'p' }, Math.round(b[1] * 100) + '%'), a));
      return a;
    });
    el.append(pb);
    ups.push(() => boxes.forEach((b, i) => { amts[i].textContent = fmt(b[2](p)); }));

    function summary(c, budgetFn, totalFn, color) {
      const t = h('span', { class: 'v', style: 'color:' + color }), r = h('span', { class: 'v' });
      c.append(h('div', { class: 'sum' }, h('div', {}, h('span', { class: 'l' }, tr('الإجمالي', 'Total')), t), h('div', {}, h('span', {}, tr('المتبقي من الحصة', 'Remaining of share')), r)));
      return () => {
        const bud = budgetFn(p), tot = totalFn(p), rest = bud - tot;
        t.textContent = fmt(tot) + '  (' + (bud === 0 ? '-' : fmtPct(tot / bud)) + ')';
        r.textContent = fmt(rest); r.style.color = rest < 0 ? '#DC2626' : C.gold;
      };
    }
    function editable(key, ttl, cls, color, budgetFn, totalFn) {
      const c = card('', cls), title = c.querySelector('h2') || h('h2', {});
      if (!title.parentNode) c.append(title);
      c.append(h('div', { class: 'thead' }, h('span', {}, tr('البند', 'Item')), h('span', {}, tr('أدخل المبلغ', 'Enter amount')), h('span', {}, tr('النسبة', 'Share')), h('span', {})));
      const pcs = [];
      p[key].forEach((it, idx) => {
        const nm = h('input', { class: 'txt', type: 'text', value: itemLabel(it.name), 'aria-label': tr('اسم البند', 'Item name') });
        nm.addEventListener('input', () => { it.name = nm.value; save(); });
        const pc = h('span', { class: 'pc' }); pcs.push([pc, it]);
        const am = numField(() => it.amount, v => { it.amount = v; commit(); });
        const x = h('button', { class: 'x', type: 'button', 'aria-label': tr('حذف البند', 'Remove item'), onclick: () => { p[key].splice(idx, 1); save(); render(); } }, '✕');
        c.append(h('div', { class: 'irow' }, nm, am, pc, x));
      });
      c.append(h('button', { class: 'add', type: 'button', onclick: () => { p[key].push(item('بند جديد')); save(); render(); } }, '+ ' + tr('إضافة بند', 'Add item')));
      const sumUp = summary(c, budgetFn, totalFn, color);
      ups.push(() => {
        const bud = budgetFn(p);
        title.textContent = tr(ttl[0], ttl[1]) + '  •  ' + tr('حصة ', 'Share ') + fmt(bud);
        pcs.forEach(([pc, it]) => { pc.textContent = (it.amount == null || bud === 0) ? '' : fmtPct(it.amount / bud); });
        sumUp();
      });
      return c;
    }
    el.append(editable('expenses', ['بنود المصاريف', 'Expenses'], '', C.blue, expB, expT));

    const sv = card('', 'gold'), svTitle = h('h2', {}); sv.prepend(svTitle);
    sv.append(h('div', { class: 'thead sv' }, h('span', {}, tr('البند', 'Item')), h('span', {}, tr('النسبة', 'Share')), h('span', {}, tr('المبلغ', 'Amount'))));
    const svAm = p.savings.map(it => {
      const a = h('span', { class: 'am' });
      sv.append(h('div', { class: 'irow sv' }, h('span', { class: 'nm' }, itemLabel(it.name)), h('span', { class: 'pc' }, Math.round((it.pct || 0) * 100) + '%'), a));
      return [a, it];
    });
    const svSum = summary(sv, savB, savT, C.gold);
    ups.push(() => { svTitle.textContent = tr('الادخار والاستثمار', 'Savings & investment') + '  •  ' + tr('حصة ', 'Share ') + fmt(savB(p)); svAm.forEach(([a, it]) => { a.textContent = fmt(savAmt(p, it)); }); svSum(); });
    el.append(sv);
    el.append(editable('debts', ['سداد الديون', 'Debt repayment'], 'silver', C.silver, debtB, debtT));
    return { el, upd() { ups.forEach(f => f()); } };
  }

  /* ---------- شاشة الأشهر ---------- */
  function viewMonths() {
    const el = h('div', { class: 'page' });
    const c1 = card(tr('الشهر المرتبط بالحاسبة', 'Month linked to calculator'));
    const sel = h('select', { 'aria-label': tr('الشهر', 'Month') });
    for (let i = 0; i < 12; i++) sel.append(h('option', { value: i }, label(i)));
    sel.value = D.cur;
    sel.addEventListener('change', () => { const i = Number(sel.value); switchMonth(i); save(); render(); toast(tr('تم حفظ لقطة الشهر السابق تلقائياً والانتقال إلى ' + label(i), 'Previous month saved automatically. Switched to ' + label(i))); });
    c1.append(h('div', { class: 'mrow' }, sel, h('button', { class: 'btn', type: 'button', onclick: () => { D.snaps[D.cur] = cp(D.plan); save(); render(); toast(tr('تم حفظ ' + label(D.cur), label(D.cur) + ' saved')); } }, '💾 ' + tr('حفظ', 'Save'))));
    const sm = h('select', { 'aria-label': tr('أول شهر', 'Start month') }), sy = h('select', { 'aria-label': tr('السنة', 'Year') });
    for (let m = 1; m <= 12; m++) sm.append(h('option', { value: m }, monthName(m - 1)));
    for (let y = 2024; y <= 2040; y++) sy.append(h('option', { value: y }, y));
    sm.value = D.sm; sy.value = D.sy;
    sm.addEventListener('change', () => { D.sm = Number(sm.value); save(); render(); });
    sy.addEventListener('change', () => { D.sy = Number(sy.value); save(); render(); });
    c1.append(h('div', { class: 'start' }, h('span', {}, tr('أول شهر للخطة:', 'Plan start month:')), sm, sy));
    c1.append(h('p', { class: 'note' }, tr('عند تغيير الشهر تُحفظ بيانات الشهر الحالي تلقائياً، وتُستعاد بيانات الشهر المختار إن كان محفوظاً.', 'When you change month, the current month is saved automatically, and the chosen month is restored if it was saved.')));
    el.append(c1);

    const sumCard = card(tr('ملخص الأشهر المسجلة', 'Recorded months summary'), 'ink'), chartCard = card(tr('مصاريف / ادخار / ديون لكل شهر', 'Expenses / savings / debts per month'));
    const rows = rowsOf(), has = rows.filter(r => r.has);
    const S = f => has.reduce((a, r) => a + f(r), 0);
    const tSal = S(r => r.salary || 0), tExp = S(r => r.exp), tSav = S(r => r.sav), tDebt = S(r => r.debt), tLim = S(r => r.limit || 0);
    const kg = kpiGrid([
      { l: tr('إجمالي الرواتب', 'Total salaries'), f: () => fmt(tSal) },
      { l: tr('إجمالي المصاريف', 'Total expenses'), f: () => fmt(tExp), c: C.blue },
      { l: tr('إجمالي الادخار', 'Total savings'), f: () => fmt(tSav), c: C.gold },
      { l: tr('إجمالي سداد الديون', 'Total debt repayment'), f: () => fmt(tDebt), c: C.silver },
      { l: tr('المتبقي', 'Remaining'), f: () => fmt(tSal - tExp - tSav - tDebt) },
      { l: tr('نسبة الادخار', 'Savings rate'), f: () => (tSal === 0 ? '-' : fmtPct(tSav / tSal)), c: C.gold },
      { l: tr('الحد المخطط للمصاريف', 'Planned expense limit'), f: () => fmt(tLim) }
    ]);
    sumCard.append(kg.el); el.append(sumCard);
    const cbox = h('div', { class: 'chart' });
    chartCard.append(cbox, h('div', { class: 'cleg' }, h('span', {}, h('u', { style: 'background:' + C.blue }), tr('مصاريف', 'Expenses')), h('span', {}, h('u', { style: 'background:' + C.gold }), tr('ادخار', 'Savings')), h('span', {}, h('u', { style: 'background:' + C.silver }), tr('ديون', 'Debts'))));
    el.append(chartCard);

    rows.forEach(r => {
      const m = h('div', { class: 'mcard' + (r.isCurrent ? ' cur' : '') + (r.has ? '' : ' empty'), role: 'button', tabindex: 0 });
      const go = () => { switchMonth(r.index); save(); render(); };
      m.addEventListener('click', go); m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      if (r.has) {
        const kv = (k, v, c) => h('span', {}, k + ': ', h('b', { style: c ? 'color:' + c : '' }, v));
        m.append(h('div', { class: 'h' }, h('b', {}, r.label), r.status ? h('span', { class: 'pill ' + (r.status === 'over' ? 'bad' : 'ok') }, r.status === 'over' ? tr('تجاوز حد المصاريف', 'Over expense limit') : tr('ضمن الحد', 'Within limit')) : null),
          h('div', { class: 'kv' }, kv(tr('الراتب', 'Salary'), dashMoney(r.salary)), kv(tr('المصاريف', 'Expenses'), fmt(r.exp), C.blue), kv(tr('الادخار', 'Savings'), fmt(r.sav), C.gold), kv(tr('الديون', 'Debts'), fmt(r.debt), C.silver), kv(tr('المتبقي', 'Remaining'), dashMoney(r.left)), kv(tr('نسبة الادخار', 'Savings rate'), dashPct(r.rate))));
      } else m.append(h('div', { class: 'h' }, h('b', {}, r.label), h('small', {}, tr('لا توجد بيانات', 'No data'))));
      el.append(m);
    });
    return { el, upd() { kg.upd(); cbox.innerHTML = ''; cbox.append(barsChart(rows, chartW(cbox))); } };
  }

  /* ---------- شاشة الأهداف ---------- */
  function viewGoals() {
    const g = D.goals, el = h('div', { class: 'page' }), ups = [];
    const lab = (l, f) => h('div', { class: 'lab' }, h('span', {}, l), f);
    const calc = () => {
      const p = D.plan;
      const eDep = deposits(emerg), eTarget = g.em * p.salary, eCum = cumulative(g.eo, eDep), eS = stats(g.eo, eTarget, eDep);
      const iDep = deposits(invest), iCum = cumulative(g.io, iDep), iS = stats(g.io, g.it, iDep);
      const savUp = deposits(savT).slice(0, D.cur + 1).reduce((a, b) => a + b, 0), invUp = iDep.slice(0, D.cur + 1).reduce((a, b) => a + b, 0);
      const dDep = deposits(debtT), dCum = cumulative(g.do, dDep), dS = stats(g.do, g.dt, dDep);
      return { p, eTarget, eCum, eS, iCum, iS, invShareSav: savUp === 0 ? null : invUp / savUp, invShareSal: p.salary === 0 ? null : invest(p) / p.salary,
        dCum, dS, debtVsSalary: p.salary === 0 ? null : debtT(p) / p.salary, debtVsShare: debtB(p) === 0 ? null : debtT(p) / debtB(p), dRemaining: g.dt > 0 ? dS.remaining : null };
    };
    let K = calc();
    function section(title, cls, color, fields, kdefs, getProg, getCum, getTarget) {
      const c = card(title, cls);
      fields.forEach(f => c.append(lab(f[0], numField(() => g[f[1]], v => { g[f[1]] = v || 0; commit(); }))));
      const kg = kpiGrid(kdefs); c.append(kg.el);
      const bar = h('i', { style: 'background:' + color + ';width:0' }); c.append(h('div', { class: 'prog' }, bar));
      const cbox = h('div', { class: 'chart' }); c.append(cbox);
      ups.push(() => { kg.upd(); const pr = getProg(); bar.style.width = (pr == null ? 0 : Math.max(0, Math.min(1, pr)) * 100) + '%'; cbox.innerHTML = ''; cbox.append(lineChart(getCum(), getTarget(), color, chartW(cbox))); });
      el.append(c);
    }
    section(tr('صندوق الطوارئ', 'Emergency fund'), 'gold', C.gold,
      [[tr('عدد الرواتب المستهدف', 'Target (number of salaries)'), 'em'], [tr('الرصيد الافتتاحي', 'Opening balance'), 'eo']],
      [{ l: tr('هدف الصندوق', 'Fund target'), f: () => fmt(K.eTarget) }, { l: tr('الرصيد الحالي', 'Current balance'), f: () => fmt(K.eS.balance), c: C.gold },
        { l: tr('نسبة الإنجاز', 'Progress'), f: () => dashPct(K.eS.progress) }, { l: tr('المتبقي للهدف', 'Remaining to target'), f: () => fmt(K.eS.remaining) },
        { l: tr('متوسط الإيداع الشهري', 'Average monthly deposit'), f: () => fmt(K.eS.avg) }, { l: tr('الأشهر المتبقية المقدّرة', 'Estimated months left'), f: () => dashInt(K.eS.monthsLeft) }],
      () => K.eS.progress, () => K.eCum, () => K.eTarget);
    section(tr('الاستثمار', 'Investment'), '', C.blue,
      [[tr('هدف الاستثمار (اختياري)', 'Investment target (optional)'), 'it'], [tr('الرصيد الافتتاحي', 'Opening balance'), 'io']],
      [{ l: tr('رصيد الاستثمار الحالي', 'Current investment balance'), f: () => fmt(K.iS.balance), c: C.blue }, { l: tr('نسبة الإنجاز من الهدف', 'Progress toward target'), f: () => dashPct(K.iS.progress) },
        { l: tr('حصة الاستثمار من إجمالي الادخار', 'Investment share of total savings'), f: () => dashPct(K.invShareSav) }, { l: tr('نسبة الاستثمار من الراتب', 'Investment as % of salary'), f: () => dashPct(K.invShareSal) },
        { l: tr('متوسط الإيداع الشهري', 'Average monthly deposit'), f: () => fmt(K.iS.avg) }, { l: tr('الأشهر المتبقية للهدف', 'Months left to target'), f: () => dashInt(K.iS.monthsLeft) }],
      () => K.iS.progress, () => K.iCum, () => g.it);
    section(tr('سداد الديون', 'Debt repayment'), 'silver', C.silver,
      [[tr('إجمالي الدين (اختياري)', 'Total debt (optional)'), 'dt'], [tr('المسدَّد قبل أول شهر', 'Paid before first month'), 'do']],
      [{ l: tr('إجمالي المسدَّد حتى الآن', 'Total paid so far'), f: () => fmt(K.dS.balance), c: C.silver }, { l: tr('نسبة السداد من إجمالي الدين', 'Repaid % of total debt'), f: () => dashPct(K.dS.progress) },
        { l: tr('المتبقي من الدين', 'Remaining debt'), f: () => dashMoney(K.dRemaining) }, { l: tr('متوسط السداد الشهري', 'Average monthly repayment'), f: () => fmt(K.dS.avg) },
        { l: tr('نسبة السداد من الراتب', 'Repayment as % of salary'), f: () => dashPct(K.debtVsSalary) }, { l: tr('نسبة السداد من حصة الديون', 'Repayment as % of debt share'), f: () => dashPct(K.debtVsShare) },
        { l: tr('الأشهر المتبقية للسداد', 'Months left to repay'), f: () => dashInt(K.dS.monthsLeft) }],
      () => K.dS.progress, () => K.dCum, () => g.dt);
    return { el, upd() { K = calc(); ups.forEach(f => f()); } };
  }

  /* ---------- التنقل والعرض ---------- */
  const ICONS = {
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="6" width="8" height="3"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01"/>',
    months: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    goals: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    down: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
    up: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    reset: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>'
  };
  const TABS = [['calc', () => tr('الحاسبة', 'Calculator'), viewCalc], ['months', () => tr('الأشهر', 'Months'), viewMonths], ['goals', () => tr('الأهداف', 'Goals'), viewGoals]];
  let tab = (location.hash || '#calc').slice(1);
  if (!TABS.some(t => t[0] === tab)) tab = 'calc';
  let cur = null;
  const commit = () => { save(); if (cur) cur.upd(); };

  function render() {
    const y = window.scrollY;
    const t = TABS.find(x => x[0] === tab);
    cur = t[2]();
    const v = $('view'); v.innerHTML = ''; v.append(cur.el);
    v.append(h('p', { class: 'foot' }, tr('نسخة الويب تحفظ بياناتك في هذا المتصفح فقط، وهي مستقلة عن تطبيق الجوال. ', 'The web version keeps your data in this browser only and is independent of the mobile app. '), h('a', { href: '../index.html' }, tr('حمّل التطبيق', 'Get the app'))));
    cur.upd();
    window.scrollTo(0, y);
    const nav = $('nav'); nav.innerHTML = '';
    TABS.forEach(x => nav.append(h('button', { type: 'button', class: x[0] === tab ? 'on' : '', 'aria-current': x[0] === tab ? 'page' : 'false', onclick: () => { tab = x[0]; history.replaceState(null, '', '#' + tab); render(); window.scrollTo(0, 0); } },
      h('span', { class: 'pill-i' }, icon(ICONS[x[0]])), x[1]())));
    document.title = tr('ميزان | نسخة الويب | MAHER LAB', 'Mizan | Web version | MAHER LAB');
  }

  function buildMenu() {
    const m = $('menu'); m.innerHTML = '';
    const link = (ic, t, href, ext) => h('a', { href, role: 'menuitem', target: ext ? '_blank' : null, rel: ext ? 'noopener' : null }, icon(ICONS[ic]), t);
    const btn = (ic, t, fn) => h('button', { type: 'button', role: 'menuitem', onclick: () => { closeMenu(); fn(); } }, icon(ICONS[ic]), t);
    m.append(
      link('mail', tr('تواصل بالبريد', 'Contact by email'), 'mailto:' + EMAIL),
      link('chat', tr('تواصل عبر واتساب', 'Contact on WhatsApp'), 'https://wa.me/' + WA, true),
      link('shield', tr('سياسة الخصوصية', 'Privacy policy'), '../privacy/index.html'),
      link('globe', tr('موقع Maher Lab', 'Maher Lab website'), '../../../index.html'),
      link('phone', tr('صفحة التطبيق وروابط التحميل', 'App page & downloads'), '../index.html'),
      h('hr'),
      btn('down', tr('نسخة احتياطية (تصدير)', 'Backup (export)'), exportData),
      btn('up', tr('استيراد نسخة احتياطية', 'Import backup'), () => $('importFile').click()),
      h('hr'),
      btn('info', tr('عن التطبيق', 'About'), () => ask(tr('عن ميزان', 'About Mizan'),
        tr('ميزان Mizan أداة حسابية لتنظيم ميزانيتك الشخصية، وليست استشارة مالية أو استثمارية. نسخة الويب تحفظ بياناتك في متصفحك فقط ولا ترسلها إلى أي خادم، وهي مستقلة عن تطبيق الجوال (لا مزامنة بينهما).',
          'Mizan is a calculation tool to organize your personal budget. It is not financial or investment advice. The web version keeps your data in your browser only and never sends it to any server. It is independent of the mobile app (no sync).'), tr('حسناً', 'OK'))),
      btn('reset', tr('إعادة الضبط للقيم الافتراضية', 'Reset to defaults'), async () => {
        if (await ask(tr('إعادة الضبط', 'Reset'), tr('سيتم حذف كل البيانات والأشهر المحفوظة والعودة للقيم الافتراضية. متابعة؟', 'All data and saved months will be deleted and defaults restored. Continue?'), tr('حذف وإعادة الضبط', 'Delete & reset'), tr('إلغاء', 'Cancel'))) { D = defData(); save(); render(); }
      }));
  }
  const openMenu = () => { $('menu').classList.add('open'); $('menuBtn').setAttribute('aria-expanded', 'true'); };
  const closeMenu = () => { $('menu').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); };
  $('menuBtn').addEventListener('click', e => { e.stopPropagation(); $('menu').classList.contains('open') ? closeMenu() : openMenu(); });
  document.addEventListener('click', e => { if (!e.target.closest('.menu-wrap')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  function exportData() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dataToJson(D), null, 1)], { type: 'application/json' }));
    a.download = 'mizan-backup.json'; document.body.append(a); a.click(); a.remove();
    toast(tr('تم تنزيل النسخة الاحتياطية', 'Backup downloaded'));
  }
  $('importFile').addEventListener('change', e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      let nd;
      try { nd = dataFromJson(JSON.parse(r.result)); } catch (x) { toast(tr('الملف غير صالح', 'Invalid file')); return; }
      if (await ask(tr('استيراد', 'Import'), tr('سيحل هذا الملف محل بياناتك الحالية في هذا المتصفح. متابعة؟', 'This file will replace your current data in this browser. Continue?'), tr('استيراد', 'Import'), tr('إلغاء', 'Cancel'))) { D = nd; save(); render(); toast(tr('تم الاستيراد', 'Imported')); }
    };
    r.readAsText(f);
  });

  function applyLang() {
    document.documentElement.lang = EN ? 'en' : 'ar';
    document.documentElement.dir = EN ? 'ltr' : 'rtl';
    $('lang').textContent = EN ? 'عربي' : 'EN';
    $('shareBtn').setAttribute('aria-label', EN ? 'Share' : 'مشاركة'); $('shareBtn').title = EN ? 'Share' : 'مشاركة';
    $('menuBtn').setAttribute('aria-label', tr('القائمة', 'Menu'));
    buildMenu(); render();
  }
  $('shareBtn').addEventListener('click', () => { if (window.MaherShare) window.MaherShare.open(); });
  $('lang').addEventListener('click', () => { EN = !EN; try { localStorage.setItem(LKEY, EN ? 'en' : 'ar'); } catch (e) {} applyLang(); });
  window.addEventListener('hashchange', () => { const t = (location.hash || '').slice(1); if (TABS.some(x => x[0] === t) && t !== tab) { tab = t; render(); } });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (cur && cur.upd) cur.upd(); }, 150); });
  applyLang();
})();
