/* ==========================================================
   MAHER LAB — مشاركة بسيطة: زر دائم يفتح نافذة صغيرة فيها واتساب أو نسخ الرابط.
   الرابط دائماً يفتح الموقع الرئيسي. تعمل على كل الأجهزة والمتصفحات.
   data-fab="0" على وسم السكربت يخفي الزر العائم؛ و MaherShare.open() تفتح النافذة من أي زر.
   ========================================================== */
(function () {
  var SITE = 'https://alhrbymaher86.github.io/';
  var me = document.currentScript;
  /* إعدادات الفقاعة بالملي ثانية: أول ظهور، الفاصل بين المرات، أقصى عدد في الزيارة، مدة بقائها */
  var NUDGE_FIRST = 7000, NUDGE_EVERY = 45000, NUDGE_MAX = 3, NUDGE_SHOW = 6000;
  var showFab = !(me && me.getAttribute('data-fab') === '0');
  function isEn() { return (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0; }
  function T(ar, en) { return isEn() ? en : ar; }
  function msg() { return T('MAHER LAB — تطبيقات وأدوات عملية مجانية لتنظيم المال:', 'MAHER LAB — free apps and practical tools to organize your money:'); }

  var ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
  var WA = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M20.5 3.5A11 11 0 0 0 3.2 17.3L2 22l4.8-1.2A11 11 0 1 0 20.5 3.5zm-8.5 17a9 9 0 0 1-4.6-1.3l-.3-.2-2.8.7.8-2.7-.2-.3a9 9 0 1 1 7.1 3.8zm5-6.7c-.3-.1-1.6-.8-1.8-.9-.3-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1a7.3 7.3 0 0 1-3.6-3.1c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3z"/></svg>';
  var CP = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>';

  var overlay, lastFocus;
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null; document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function copy(text, done) {
    function fallback() { try { var a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); done(true); } catch (e) { done(false); } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }

  function open() {
    close(); lastFocus = document.activeElement;
    var rtl = !isEn(), wa = 'https://wa.me/?text=' + encodeURIComponent(msg() + ' ' + SITE);
    overlay = document.createElement('div'); overlay.className = 'mshare-ov';
    overlay.innerHTML =
      '<div class="ms-sheet ms-mini" role="dialog" aria-modal="true" aria-label="' + T('مشاركة', 'Share') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '">' +
        '<div class="ms-head"><b>' + T('شارك الموقع', 'Share the site') + '</b><button class="ms-x" type="button" aria-label="' + T('إغلاق', 'Close') + '">&times;</button></div>' +
        '<a class="ms-big ms-wa" href="' + wa + '" target="_blank" rel="noopener noreferrer"><span class="ms-ic">' + WA + '</span><span>' + T('مشاركة عبر واتساب', 'Share on WhatsApp') + '</span></a>' +
        '<button class="ms-big ms-cp" type="button" data-act="copy"><span class="ms-ic" style="background:#6D3FC0">' + CP + '</span><span data-copylbl>' + T('نسخ الرابط', 'Copy link') + '</span></button>' +
        '<bdi class="ms-url" dir="ltr">' + SITE.replace(/^https?:\/\//, '').replace(/\/$/, '') + '</bdi>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.closest('.ms-x')) return close();
      if (e.target.closest('.ms-wa')) { setTimeout(close, 300); return; }
      var b = e.target.closest('[data-act="copy"]');
      if (b) copy(SITE, function (ok) {
        var l = b.querySelector('[data-copylbl]');
        l.textContent = ok ? T('تم نسخ الرابط ✓', 'Link copied ✓') : T('انسخ يدوياً: ', 'Copy manually: ') + SITE;
        if (ok) setTimeout(close, 1100);
      });
    });
    document.addEventListener('keydown', onKey);
    var f = overlay.querySelector('.ms-wa'); if (f) f.focus();
  }
  window.MaherShare = { open: open, url: function () { return SITE; } };

  function init() {
    if (!showFab || document.querySelector('.mshare-fab')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mshare-fab'; b.innerHTML = ICON;
    function lbl() { b.setAttribute('aria-label', T('مشاركة', 'Share')); b.title = T('مشاركة', 'Share'); }
    lbl(); b.addEventListener('click', function () { lbl(); open(); });
    document.body.appendChild(b);
    /* فقاعة تشجيع: أول ظهور، ثم تتكرر بفواصل، وتتوقف إذا تفاعل الزائر */
    var stopped = false;
    function cnt(v) { try { if (v != null) sessionStorage.setItem('ms_nudge_n', String(v)); return parseInt(sessionStorage.getItem('ms_nudge_n') || '0', 10) || 0; } catch (e) { return NUDGE_MAX; } }
    function showNudge() {
      if (stopped || cnt() >= NUDGE_MAX) return;
      if (overlay) return schedule(NUDGE_EVERY);
      cnt(cnt() + 1);
      var n = document.createElement('button'); n.type = 'button'; n.className = 'mshare-nudge';
      n.textContent = T('أعجبك الموقع؟ شاركه مع من تحب 💛', 'Like it? Share it with someone you care about 💛');
      n.addEventListener('click', function () { stopped = true; n.remove(); open(); });
      document.body.appendChild(n);
      setTimeout(function () { n.classList.add('out'); setTimeout(function () { n.remove(); }, 500); }, NUDGE_SHOW);
      schedule(NUDGE_EVERY);
    }
    function schedule(ms) { setTimeout(showNudge, ms); }
    b.addEventListener('click', function () { stopped = true; var o = document.querySelector('.mshare-nudge'); if (o) o.remove(); });
    schedule(NUDGE_FIRST);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
