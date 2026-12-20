/* עו״ד ונוטריון בני חדד — site script (OMBee studio) */
(function () {
  'use strict';

  var PHONE_INTL = '972557757755';

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile drawer
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('drawer');
  var overlay = document.querySelector('.drawer-overlay');
  var closeBtn = document.querySelector('.drawer-close');
  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) closeBtn.focus(); else toggle.focus({ preventScroll: true });
    document.querySelectorAll('.drawer-sub').forEach(function (sub) {
      var b = sub.querySelector('.drawer-sub-toggle'), l = sub.querySelector('.drawer-sub-list');
      sub.classList.remove('open'); if (l) l.hidden = true;
      if (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'פתיחת רשימת התחומים'); }
    });
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () { setDrawer(true); });
    closeBtn.addEventListener('click', function () { setDrawer(false); });
    overlay.addEventListener('click', function () { setDrawer(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) setDrawer(false);
    });
  }

  // Practice-areas dropdown (header)
  document.querySelectorAll('.has-sub').forEach(function (item) {
    var btn = item.querySelector('.sub-toggle');
    if (!btn) return;
    function set(open) { item.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'סגירת רשימת התחומים' : 'פתיחת רשימת התחומים'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!item.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });

  // Practice-areas list inside the drawer
  document.querySelectorAll('.drawer-sub').forEach(function (sub) {
    var btn = sub.querySelector('.drawer-sub-toggle'), list = sub.querySelector('.drawer-sub-list');
    if (!btn || !list) return;
    btn.addEventListener('click', function () {
      var open = !sub.classList.contains('open');
      sub.classList.toggle('open', open);
      list.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'סגירת רשימת התחומים' : 'פתיחת רשימת התחומים');
    });
  });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (el.parentElement.children.length > 2 ? (i % 3) * 80 : 0) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Stats band + hero stats: draw icons/lines + rise text when it enters view (OMBee effect)
  document.querySelectorAll('.stats-band, .hero-stats').forEach(function (band) {
    if (!('IntersectionObserver' in window)) { band.classList.add('is-in'); return; }
    var sio = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { band.classList.add('is-in'); sio.disconnect(); } }, { threshold: 0.35 });
    sio.observe(band);
  });

  // "Choose your situation" tabs (home)
  var scn = document.querySelector('.scn');
  if (scn) {
    var tabs = Array.prototype.slice.call(scn.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];      // RTL: left = next
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  // Purchase-tax calculator (2026 brackets, frozen until January 2028)
  var BRACKETS = {
    single: [[0, 1978745, 0], [1978745, 2347040, 0.035], [2347040, 6055070, 0.05], [6055070, 20183565, 0.08], [20183565, Infinity, 0.10]],
    additional: [[0, 6055070, 0.08], [6055070, Infinity, 0.10]]
  };
  function taxRows(price, type) {
    return BRACKETS[type].map(function (b) {
      var part = Math.max(0, Math.min(price, b[1]) - b[0]);
      return { from: b[0], to: b[1], rate: b[2], part: part, tax: part * b[2] };
    });
  }
  function taxTotal(price, type) { return taxRows(price, type).reduce(function (s, r) { return s + r.tax; }, 0); }
  function fmt(n) { return Math.round(n).toLocaleString('he-IL'); }
  function readPrice(input) { var v = parseInt(String(input.value).replace(/\D/g, ''), 10); return isNaN(v) ? 0 : v; }
  function formatInput(input) {
    var p = readPrice(input), pos = input.value.length - input.selectionStart;
    input.value = p ? p.toLocaleString('en-US') : '';
    try { var np = Math.max(0, input.value.length - pos); input.setSelectionRange(np, np); } catch (e) {}
  }

  // Mini calculator (home)
  var mini = document.getElementById('miniPrice');
  if (mini) {
    var miniS = document.getElementById('miniSingle'), miniA = document.getElementById('miniAdd');
    var runMini = function () { var p = readPrice(mini); miniS.textContent = fmt(taxTotal(p, 'single')) + ' ₪'; miniA.textContent = fmt(taxTotal(p, 'additional')) + ' ₪'; };
    mini.addEventListener('input', function () { formatInput(mini); runMini(); });
    runMini();
  }

  // Full calculator
  var calcPrice = document.getElementById('calcPrice');
  if (calcPrice) {
    var out = {
      total: document.getElementById('calcTotal'), eff: document.getElementById('calcEff'), type: document.getElementById('calcType'),
      body: document.getElementById('brkBody'), other: document.getElementById('calcOther'), live: document.getElementById('calcLive')
    };
    var runCalc = function () {
      var p = readPrice(calcPrice);
      var type = document.querySelector('input[name="ctype"]:checked').value;
      var rows = taxRows(p, type), total = taxTotal(p, type);
      var otherType = type === 'single' ? 'additional' : 'single', other = taxTotal(p, otherType);
      out.type.textContent = type === 'single' ? 'דירה יחידה' : 'דירה נוספת';
      out.total.textContent = fmt(total) + ' ₪';
      out.eff.textContent = p ? 'שיעור מס אפקטיבי: ' + (total / p * 100).toFixed(2) + '% מהמחיר' : 'הקלידו את מחיר הדירה';
      out.body.innerHTML = rows.map(function (r) {
        var range = r.from === 0 ? 'עד ' + fmt(r.to) : (r.to === Infinity ? 'מעל ' + fmt(r.from) : fmt(r.from) + ' עד ' + fmt(r.to));
        return '<tr' + (r.part ? '' : ' class="off"') + '><td><bdi>' + range + '</bdi></td><td>' + (r.rate * 100).toLocaleString('he-IL') + '%</td><td class="v"><bdi>' + (r.part ? fmt(r.tax) : '—') + '</bdi></td></tr>';
      }).join('');
      var diff = Math.abs(other - total);
      out.other.innerHTML = 'אילו זו הייתה ' + (otherType === 'single' ? 'דירה יחידה' : 'דירה נוספת') + ': <b>' + fmt(other) + ' ₪</b>' +
        (diff ? (other > total ? ', יותר ב־' : ', פחות ב־') + '<b>' + fmt(diff) + ' ₪</b>' : '');
      out.live.textContent = 'מס רכישה ' + out.type.textContent + ' על ' + fmt(p) + ' שקלים: ' + fmt(total) + ' שקלים.';
    };
    calcPrice.addEventListener('input', function () { formatInput(calcPrice); runCalc(); });
    document.querySelectorAll('input[name="ctype"]').forEach(function (r) { r.addEventListener('change', runCalc); });
    document.querySelectorAll('.presets [data-price]').forEach(function (b) {
      b.addEventListener('click', function () { calcPrice.value = (+b.getAttribute('data-price')).toLocaleString('en-US'); runCalc(); });
    });
    var qp = parseInt(new URLSearchParams(location.search).get('price'), 10);
    if (qp > 0) calcPrice.value = qp.toLocaleString('en-US');
    runCalc();
  }

  // Knowledge filter
  var filters = document.querySelector('.filters');
  if (filters) {
    var cards = document.querySelectorAll('.gallery > li');
    var applyFilter = function (f) {
      filters.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-filter') === f)); });
      cards.forEach(function (li) { li.hidden = f !== 'all' && li.getAttribute('data-cat') !== f; });
    };
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (b) applyFilter(b.getAttribute('data-filter'));
    });
    var tp = new URLSearchParams(location.search).get('topic');
    if (tp && filters.querySelector('[data-filter="' + tp + '"]')) applyFilter(tp);
  }

  // YouTube: the player loads only after a click (privacy-enhanced domain)
  document.querySelectorAll('.yt button[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.title = b.getAttribute('data-title') || 'סרטון';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      b.replaceWith(f);
      f.focus();
    });
  });

  // Article table of contents: mark the section in view
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = {};
    toc.querySelectorAll('a[href^="#"]').forEach(function (a) { links[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !links[en.target.id]) return;
        toc.querySelectorAll('a.on').forEach(function (x) { x.classList.remove('on'); x.removeAttribute('aria-current'); });
        links[en.target.id].classList.add('on'); links[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) tio.observe(el); });
  }

  // Share button (articles)
  document.querySelectorAll('[data-share]').forEach(function (b) {
    if (!navigator.share) { b.hidden = true; return; }
    b.addEventListener('click', function () { navigator.share({ title: document.title, url: location.href }).catch(function () {}); });
  });

  // Contact form → WhatsApp message
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form) {
    var topicParam = new URLSearchParams(location.search).get('topic');
    if (topicParam) Array.prototype.forEach.call(form.topic.options, function (o) { if (o.text === topicParam) o.selected = true; });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var ok = true, firstBad = null;
      [
        ['name', name.length > 1],
        ['phone', /^\d{9,10}$/.test(phone.replace(/\D/g, ''))],
        ['consent', form.consent.checked]
      ].forEach(function (pair) {
        var input = form[pair[0]];
        input.closest('.field').classList.toggle('invalid', !pair[1]);
        input.setAttribute('aria-invalid', String(!pair[1]));
        if (!pair[1]) { ok = false; if (!firstBad) firstBad = input; }
      });
      if (!ok) {
        var labels = { name: 'שם', phone: 'טלפון תקין (9–10 ספרות)', consent: 'אישור מדיניות הפרטיות' };
        var bad = Array.prototype.map.call(form.querySelectorAll('[aria-invalid="true"]'), function (el) { return labels[el.name]; }).filter(Boolean);
        note.textContent = 'חסר: ' + bad.join(', ') + '.';
        note.classList.add('error');
        firstBad.focus();
        return;
      }
      note.classList.remove('error');
      note.textContent = '';

      var email = form.email.value.trim(), topic = form.topic.value, msg = form.message.value.trim();
      var text = 'שלום עו״ד חדד, הגעתי דרך האתר.\n' +
        'שם: ' + name + '\n' +
        'טלפון: ' + phone +
        (email ? '\nמייל: ' + email : '') +
        (topic ? '\nנושא: ' + topic : '') +
        (msg ? '\nבמה מדובר: ' + msg : '');

      window.open('https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

      var success = document.getElementById('formSuccess');
      form.classList.add('is-sent');
      success.hidden = false;
      success.setAttribute('tabindex', '-1');
      success.focus();
      form.reset();
    });

    ['name', 'phone'].forEach(function (n) {
      form[n].addEventListener('input', function () {
        this.closest('.field').classList.remove('invalid');
        this.removeAttribute('aria-invalid');
      });
    });
    form.consent.addEventListener('change', function () {
      this.closest('.field').classList.remove('invalid');
      this.removeAttribute('aria-invalid');
    });
    var again = document.getElementById('formAgain');
    if (again) again.addEventListener('click', function () {
      form.classList.remove('is-sent');
      document.getElementById('formSuccess').hidden = true;
      form.name.focus();
    });
  }

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
