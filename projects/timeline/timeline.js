(function () {
  const KEY = 'timeline.v1';
  const MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const FIELDS = ['salary', 'exp', 'sav', 'debt', 'em', 'inv'];
  const $ = id => document.getElementById(id);
  const num = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; };
  const has = v => v !== '' && v !== null && v !== undefined;
  const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = v => (v * 100).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const addM = (k, n) => { const [y, m] = k.split('-').map(Number); return ym(new Date(y, m - 1 + n, 1)); };
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };

  const DEF = () => ({ start: ym(new Date()), expPct: 70, emN: 6, ref: '', emOpen: '', invGoal: '', invOpen: '', debtTotal: '', debtOpen: '', months: {} });
  let S;
  try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = DEF(); }
  if (!S.months || typeof S.months !== 'object') S.months = {};
  if (!/^\d{4}-\d{2}$/.test(S.start)) S.start = ym(new Date());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const keys = () => Array.from({ length: 12 }, (_, i) => addM(S.start, i));
  const lab = k => { const [y, m] = k.split('-').map(Number); return { m: MN[m - 1], y: String(y) }; };

  function rows() {
    return keys().map(k => {
      const d = S.months[k] || {};
      const any = FIELDS.some(f => has(d[f]));
      const salary = num(d.salary), exp = num(d.exp), sav = num(d.sav), debt = num(d.debt);
      const total = exp + sav + debt, hasSal = has(d.salary) && salary > 0;
      const limit = hasSal ? salary * num(S.expPct) / 100 : null;
      return { k, any, salary, exp, sav, debt, em: num(d.em), inv: num(d.inv), total, hasSal,
        rem: hasSal ? salary - total : null, rate: hasSal ? sav / salary : null, limit,
        status: hasSal ? (exp > limit ? 'bad' : 'ok') : null };
    });
  }

  const HEAD = ['الشهر', 'الراتب', 'المصاريف', 'الادخار والاستثمار', 'سداد الديون', 'منها: الطوارئ', 'منها: الاستثمار', 'إجمالي المصروف', 'المتبقي', 'نسبة الادخار', 'الحد المخطط للمصاريف', 'الحالة'];
  let cells = [];
  function buildTable() {
    const t = $('tbl'); t.innerHTML = ''; cells = [];
    const hr = t.createTHead().insertRow(); HEAD.forEach(h => hr.appendChild(mk('th', '', h)));
    const tb = t.createTBody();
    keys().forEach(k => {
      const tr = tb.insertRow(); const l = lab(k);
      tr.appendChild(mk('td', 'm', l.m + ' ' + l.y));
      FIELDS.forEach(f => {
        const td = tr.insertCell(); const i = mk('input'); i.type = 'number'; i.min = '0'; i.step = 'any'; i.inputMode = 'decimal';
        i.setAttribute('aria-label', HEAD[FIELDS.indexOf(f) + 1] + ' - ' + l.m + ' ' + l.y);
        i.value = (S.months[k] && has(S.months[k][f])) ? S.months[k][f] : '';
        i.addEventListener('input', () => { S.months[k] = S.months[k] || {}; S.months[k][f] = i.value; save(); update(); });
        td.appendChild(i);
      });
      const c = {}; ['total', 'rem', 'rate', 'limit', 'status'].forEach(n => { c[n] = tr.insertCell(); c[n].className = 'calc'; });
      cells.push(c);
    });
    const ft = t.createTFoot().insertRow(); ft.appendChild(mk('td', 'm', 'الإجمالي'));
    const tot = {};
    FIELDS.forEach(f => { tot[f] = ft.insertCell(); });
    ['total', 'rem', 'rate', 'limit', 'status'].forEach(n => { tot[n] = ft.insertCell(); });
    cells.totals = tot;
  }

  const NS = 'http://www.w3.org/2000/svg';
  const se = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x !== undefined) e.textContent = x; return e; };
  const niceStep = x => { if (!(x > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };

  function chart(box, type, series, title) {
    box.innerHTML = '';
    const all = series.flatMap(s => s.values).filter(v => v !== null && v !== undefined);
    if (!all.length || Math.max(...all) <= 0) { box.appendChild(mk('p', 'muted center', 'لا توجد بيانات بعد - أدخل مبالغ في الجدول الشهري.')); return; }
    const W = 760, H = 310, pl = 66, pr = 14, pt = 14, pb = 56, n = 12;
    let max = Math.max(...all); const step = niceStep(max / 4); max = Math.ceil(max / step) * step;
    const svg = se('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': title });
    const y = v => pt + (1 - v / max) * (H - pt - pb);
    for (let v = 0; v <= max + 1e-9; v += step) {
      svg.appendChild(se('line', { class: 'g', x1: pl, x2: W - pr, y1: y(v), y2: y(v) }));
      svg.appendChild(se('text', { x: pl - 8, y: y(v) + 4, 'text-anchor': 'end' }, Math.round(v).toLocaleString('en-US')));
    }
    const slot = (W - pl - pr) / n, xi = i => W - pr - slot * (i + .5), ks = keys();
    ks.forEach((k, i) => {
      const l = lab(k);
      svg.appendChild(se('text', { x: xi(i), y: H - pb + 18, 'text-anchor': 'middle' }, l.m));
      svg.appendChild(se('text', { x: xi(i), y: H - pb + 32, 'text-anchor': 'middle' }, l.y));
    });
    if (type === 'bar') {
      const g = series.length, bw = Math.min(18, (slot - 8) / g);
      series.forEach((s, j) => s.values.forEach((v, i) => {
        if (v === null || v <= 0) return;
        const r = se('rect', { x: xi(i) - g * bw / 2 + j * bw, y: y(v), width: bw - 1, height: y(0) - y(v), rx: 2, fill: s.color });
        r.appendChild(se('title', {}, s.name + ' - ' + lab(ks[i]).m + ': ' + fmt(v)));
        svg.appendChild(r);
      }));
    } else {
      series.forEach(s => {
        let d = '';
        s.values.forEach((v, i) => { if (v === null) return; d += (d ? 'L' : 'M') + xi(i).toFixed(1) + ' ' + y(v).toFixed(1); });
        if (!d) return;
        svg.appendChild(se('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-dasharray': s.dashed ? '6 5' : '' }));
        if (!s.dashed) s.values.forEach((v, i) => {
          if (v === null) return;
          const c = se('circle', { cx: xi(i), cy: y(v), r: 4, fill: s.color });
          c.appendChild(se('title', {}, s.name + ' - ' + lab(ks[i]).m + ': ' + fmt(v)));
          svg.appendChild(c);
        });
      });
    }
    box.appendChild(svg);
    const lg = mk('div', 'legend'); series.forEach(s => { const sp = mk('span', '', s.name); sp.style.setProperty('--c', s.color); lg.appendChild(sp); }); box.appendChild(lg);
  }

  function tiles(id, items) {
    const box = $(id); box.innerHTML = '';
    items.forEach(([l, v]) => { const t = mk('div', 'tile'); t.appendChild(mk('small', '', l)); t.appendChild(mk('b', '', v)); box.appendChild(t); });
  }
  const cum = (R, f, open, last) => { let c = num(open); return R.map((r, i) => { if (i > last) return null; c += r[f]; return c; }); };
  const avgPos = (R, f, last) => { const a = R.slice(0, last + 1).map(r => r[f]).filter(v => v > 0); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; };
  const monthsLeft = (remaining, avg) => remaining <= 0 ? '0' : (avg <= 0 ? '-' : String(Math.ceil(remaining / avg)));

  function update() {
    const R = rows(); let last = -1; R.forEach((r, i) => { if (r.any) last = i; });
    const T = { salary: 0, exp: 0, sav: 0, debt: 0, em: 0, inv: 0, total: 0, rem: 0, limit: 0 };
    R.forEach((r, i) => {
      const c = cells[i];
      c.total.textContent = r.any ? fmt(r.total) : '-';
      c.rem.textContent = r.rem === null ? '-' : fmt(r.rem); c.rem.classList.toggle('neg', r.rem !== null && r.rem < 0);
      c.rate.textContent = r.rate === null ? '-' : pct(r.rate);
      c.limit.textContent = r.limit === null ? '-' : fmt(r.limit);
      c.status.innerHTML = '';
      if (r.status) c.status.appendChild(mk('span', 'pill ' + r.status, r.status === 'ok' ? 'ضمن الحد' : 'تجاوز حد المصاريف')); else c.status.textContent = '-';
      FIELDS.forEach(f => T[f] += r[f]); T.total += r.total; if (r.rem !== null) T.rem += r.rem; if (r.limit !== null) T.limit += r.limit;
    });
    const tt = cells.totals;
    FIELDS.forEach(f => tt[f].textContent = fmt(T[f]));
    tt.total.textContent = fmt(T.total); tt.rem.textContent = fmt(T.rem); tt.rem.classList.toggle('neg', T.rem < 0);
    tt.rate.textContent = T.salary > 0 ? pct(T.sav / T.salary) : '-'; tt.limit.textContent = fmt(T.limit); tt.status.textContent = '';

    chart($('ch-main'), 'bar', [
      { name: 'المصاريف', color: '#5B8DEF', values: R.map(r => r.any ? r.exp : null) },
      { name: 'الادخار والاستثمار', color: '#E0A526', values: R.map(r => r.any ? r.sav : null) },
      { name: 'سداد الديون', color: '#14B8A6', values: R.map(r => r.any ? r.debt : null) }
    ], 'المصروف الفعلي لكل شهر حسب القسم');

    let ref = has(S.ref) ? num(S.ref) : 0;
    if (!ref) for (let i = last; i >= 0; i--) if (R[i].salary > 0) { ref = R[i].salary; break; }
    const emT = num(S.emN) * ref, emC = cum(R, 'em', S.emOpen, last), emBal = last >= 0 ? emC[last] : num(S.emOpen), emAvg = avgPos(R, 'em', last), emRem = Math.max(0, emT - emBal);
    tiles('t-em', [['الرصيد الحالي', fmt(emBal)], ['هدف الصندوق', emT > 0 ? fmt(emT) : '-'], ['نسبة الإنجاز', emT > 0 ? pct(emBal / emT) : '-'], ['المتبقي للهدف', emT > 0 ? fmt(emRem) : '-'], ['متوسط الإيداع الشهري', fmt(emAvg)], ['الأشهر المتبقية المقدّرة', emT > 0 ? monthsLeft(emRem, emAvg) : '-']]);
    const emS = [{ name: 'الرصيد التراكمي', color: '#22A06B', values: emC }];
    if (emT > 0) emS.push({ name: 'هدف الصندوق', color: '#C55A11', dashed: true, values: R.map(() => emT) });
    chart($('ch-em'), 'line', emS, 'تجميع صندوق الطوارئ مقابل الهدف');

    const goal = num(S.invGoal), invC = cum(R, 'inv', S.invOpen, last), invBal = last >= 0 ? invC[last] : num(S.invOpen), invAvg = avgPos(R, 'inv', last), invRem = Math.max(0, goal - invBal);
    const savSum = R.slice(0, last + 1).reduce((a, r) => a + r.sav, 0), invSum = R.slice(0, last + 1).reduce((a, r) => a + r.inv, 0);
    tiles('t-inv', [['رصيد الاستثمار الحالي', fmt(invBal)], ['نسبة الإنجاز من الهدف', goal > 0 ? pct(invBal / goal) : '-'], ['المتبقي للهدف', goal > 0 ? fmt(invRem) : '-'], ['حصة الاستثمار من إجمالي الادخار', savSum > 0 ? pct(invSum / savSum) : '-'], ['متوسط الإيداع الشهري', fmt(invAvg)], ['الأشهر المتبقية للهدف', goal > 0 ? monthsLeft(invRem, invAvg) : '-']]);
    const invS = [{ name: 'رصيد الاستثمار', color: '#5B8DEF', values: invC }];
    if (goal > 0) invS.push({ name: 'هدف الاستثمار', color: '#C55A11', dashed: true, values: R.map(() => goal) });
    chart($('ch-inv'), 'line', invS, 'تجميع الاستثمار مقابل الهدف');

    const dT = num(S.debtTotal), dC = cum(R, 'debt', S.debtOpen, last), dPaid = last >= 0 ? dC[last] : num(S.debtOpen), dAvg = avgPos(R, 'debt', last), dRem = Math.max(0, dT - dPaid);
    tiles('t-debt', [['إجمالي المسدَّد حتى الآن', fmt(dPaid)], ['نسبة السداد من إجمالي الدين', dT > 0 ? pct(dPaid / dT) : '-'], ['المتبقي من الدين', dT > 0 ? fmt(dRem) : '-'], ['متوسط السداد الشهري', fmt(dAvg)], ['الأشهر المتبقية للسداد', dT > 0 ? monthsLeft(dRem, dAvg) : '-']]);
    const dS = [{ name: 'المسدَّد التراكمي', color: '#14B8A6', values: dC }];
    if (dT > 0) dS.push({ name: 'إجمالي الدين', color: '#C55A11', dashed: true, values: R.map(() => dT) });
    chart($('ch-debt'), 'line', dS, 'سداد الديون التراكمي');
  }

  ['start', 'expPct', 'emN', 'ref', 'emOpen', 'invGoal', 'invOpen', 'debtTotal', 'debtOpen'].forEach(id => {
    const el = $(id); el.value = S[id];
    el.addEventListener('input', () => {
      if (id === 'start') { if (!/^\d{4}-\d{2}$/.test(el.value)) return; S.start = el.value; save(); buildTable(); update(); return; }
      S[id] = el.value; save(); update();
    });
  });
  $('csv').addEventListener('click', () => {
    const R = rows(); const out = [HEAD.join(',')];
    R.forEach(r => { const l = lab(r.k); out.push([l.m + ' ' + l.y, r.salary, r.exp, r.sav, r.debt, r.em, r.inv, r.total, r.rem === null ? '' : r.rem, r.rate === null ? '' : (r.rate * 100).toFixed(1) + '%', r.limit === null ? '' : r.limit, r.status === 'bad' ? 'تجاوز حد المصاريف' : r.status === 'ok' ? 'ضمن الحد' : ''].join(',')); });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + out.join('\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'timeline.csv'; a.click();
  });
  $('reset').addEventListener('click', () => { if (!confirm('سيتم مسح كل بيانات المخطط الزمني. متابعة؟')) return; try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); });
  $('year').textContent = new Date().getFullYear();
  buildTable(); update();
})();
