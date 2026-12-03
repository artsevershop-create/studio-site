/* Студия: кейсы с переключением кадров, календарь декабря, письмо */
(function () {
  'use strict';
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); }, K = window.KIT;

  /* ---- кейсы ---- */
  $$('.case').forEach(function (c) {
    var im = $$('.win img', c), b = $$('.feat button', c), cur = 0, tm = 0, vis = false, user = false;
    function go(i) { if (i === cur) return; im.forEach(function (x) { x.classList.remove('prev'); }); im[cur].classList.add('prev'); im[cur].classList.remove('on'); im[i].classList.add('on'); b.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i); }); cur = i; }
    function play() { clearTimeout(tm); c.classList.remove('run'); if (!vis || user || K.REDUCED || K.still) return; void c.offsetWidth; c.classList.add('run'); tm = setTimeout(function () { go((cur + 1) % im.length); play(); }, 5200); }
    b.forEach(function (x, i) { x.addEventListener('click', function () { user = true; go(i); play(); }); x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { user = true; go(i); play(); } }); });
    K.onView(c, function (v) { vis = v; if (v) { im.forEach(function (x) { x.loading = 'eager'; }); if (cur === 0 || !user) play(); } else clearTimeout(tm); }, { threshold: .35 });
  });

  /* ---- календарь ---- */
  var cal = $('.cal'), days = $$('.day[data-p]'); days.forEach(function (x, i) { x.style.setProperty('--k', i); });
  K.onView(cal, function (v) { if (v) { cal.classList.add('in'); setTimeout(function () { cal.classList.add('done'); }, 2800); } }, { threshold: .35 });
  $$('.ph button').forEach(function (b) { function on() { $$('.ph button').forEach(function (q) { q.classList.toggle('on', q === b); }); cal.classList.add('dim'); days.forEach(function (x) { x.classList.toggle('hi', x.dataset.p === b.dataset.ph); }); } b.addEventListener('pointerenter', on); b.addEventListener('focus', on); b.addEventListener('click', on); });
  $('.ph').addEventListener('pointerleave', function () { cal.classList.remove('dim'); days.forEach(function (x) { x.classList.remove('hi'); }); $$('.ph button').forEach(function (q) { q.classList.remove('on'); }); });

  /* ---- что входит в цену ---- */
  var info = $('.info'); if (info) { $$('li', info).forEach(function (x, i) { x.style.setProperty('--n', i); }); K.onView(info, function (v) { if (v) info.classList.add('in'); }, { threshold: .2 }); }

  var root = d.documentElement, MOVE = !K.REDUCED, ru = function (n) { return Math.round(n).toLocaleString('ru-RU'); };

  /* ---- сияние в hero: ленты синусов, курсор сдвигает свет ---- */
  var cv = $('.aurora');
  if (cv) {
    // рисуем в 1/6 размера: браузер растягивает холст и сам размывает ленты в мягкое сияние
    var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1 / 6, mx = .7, my = .3, tmx = .7, tmy = .3, weak = 1;
    var size = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr); weak = W < 700 ? .55 : 1; };
    size(); addEventListener('resize', size);
    if (K.FINE) cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = (e.clientY - r.top) / r.height; });
    var sky = 0, heroEl = cv.parentNode;
    addEventListener('scroll', function () { sky = Math.max(0, Math.min(1, scrollY / (heroEl.offsetHeight * .8))); root.style.setProperty('--sky', sky.toFixed(3)); }, { passive: true });
    var BANDS = [[.30, 150, 'rgba(59,227,176,', .5, 0], [.42, 120, 'rgba(70,170,255,', .38, 2], [.22, 90, 'rgba(150,120,255,', .26, 4]];
    K.raf(cv, function (t) {
      t /= 1000; mx += (tmx - mx) * .04; my += (tmy - my) * .04;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      BANDS.forEach(function (b) {
        var y0 = H * (b[0] * (W < 700 ? .7 : 1) + (my - .3) * .12) - sky * H * .14, amp = b[1], step = W / 60;
        for (var x = -step; x < W + step; x += step) {
          var k = x / W, y = y0 + Math.sin(k * 5 + t * .35 + b[4]) * amp * .45 + Math.sin(k * 11 - t * .5 + b[4]) * amp * .18 - (1 - Math.abs(k - mx)) * 60;
          var hgt = amp * (1.1 + .5 * Math.sin(k * 7 + t * .6 + b[4])), a = weak * b[3] * (b[4] === 4 ? .5 + 1.9 * sky : .8 + .8 * sky) * (.45 + .55 * Math.max(0, 1 - Math.abs(k - mx) * 1.4));
          var g = cx.createLinearGradient(0, y - hgt, 0, y); g.addColorStop(0, b[2] + '0)'); g.addColorStop(.75, b[2] + a * .5 + ')'); g.addColorStop(1, b[2] + a + ')');
          cx.fillStyle = g; cx.fillRect(x, y - hgt, step + 1, hgt);
        }
      });
      cx.globalCompositeOperation = 'source-over';
    }, 30);
  }

  /* ---- экран концепций: смена кадров и наклон ---- */
  var dv = $('.dev');
  if (dv) {
    var di = $$('img', dv), dc = 0, dt = 0, dvis = true, capB = $('.cap b', dv), capS = $('.cap span', dv), url = $('.url b', dv);
    var show = function (i) { di.forEach(function (x) { x.classList.remove('prev'); }); di[dc].classList.add('prev'); di[dc].classList.remove('on'); di[i].classList.add('on'); dc = i; capB.textContent = url.textContent = di[i].dataset.t; capS.textContent = di[i].dataset.c; dv.classList.remove('flash'); void dv.offsetWidth; dv.classList.add('flash'); };
    var cyc = function () { clearTimeout(dt); if (!dvis || !MOVE || K.still) return; dt = setTimeout(function () { var n = (dc + 1) % di.length; di[n].loading = 'eager'; show(n); cyc(); }, 3400); };
    K.onView(dv, function (v) { dvis = v; cyc(); }); d.addEventListener('kit:still', cyc);
    if (K.FINE && MOVE) { dv.addEventListener('pointermove', function (e) { var r = dv.getBoundingClientRect(); dv.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); dv.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 10 + 'deg'); }); dv.addEventListener('pointerleave', function () { dv.style.removeProperty('--ry'); dv.style.removeProperty('--rx'); }); }
  }

  /* ---- бегущая строка: быстрее при прокрутке ---- */
  var bt = $('.band-t');
  if (bt && MOVE) { var bx = 0, bv = 0, ly = scrollY, half = 0, bon = true;
    K.onView(bt, function (v) { bon = v; });
    (function loop() { requestAnimationFrame(loop); var y = scrollY; bv += (Math.abs(y - ly) * .25 - bv) * .1; ly = y; if (!bon || K.still) return; half = half || bt.scrollWidth / 2; bx -= .6 + Math.min(bv, 14); if (-bx >= half) bx += half; bt.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,0,0)'; })(); }

  /* ---- каталог: вкладки и листание на телефоне ---- */
  var tabs = $$('.tabs [role=tab]');
  function track(p) { var g = $('.sp-g', p), cs = $$('.cd', g), pos = $('[data-pos]', p), ar = $$('.arr button', p);
    cs.forEach(function (c, i) { c.style.setProperty('--k', Math.min(i, 8)); });
    var cur = function () { var w = cs[0].offsetWidth + 14; return Math.min(cs.length - 1, Math.round(g.scrollLeft / w)); };
    var upd = function () { var i = g.scrollWidth > g.clientWidth + 4 ? cur() : 0; pos.textContent = i + 1; ar[0].disabled = i <= 0; ar[1].disabled = i >= cs.length - 1; };
    g.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    ar.forEach(function (b) { b.addEventListener('click', function () { var i = Math.max(0, Math.min(cs.length - 1, cur() + +b.dataset.dir)); g.scrollTo({ left: cs[i].offsetLeft - cs[0].offsetLeft, behavior: MOVE ? 'smooth' : 'auto' }); }); });
    upd(); p._upd = upd; }
  $$('.sp').forEach(track);
  var catEl = d.getElementById('concepts'); function tint(t) { if (catEl && t.dataset.tint) catEl.style.setProperty('--tint', t.dataset.tint); }
  if (tabs[0]) tint(tabs[0]);
  function pick(t, focus) { tint(t); tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; var p = d.getElementById(x.getAttribute('aria-controls')); p.classList.toggle('on', on); if (on) { $('.sp-g', p).scrollLeft = 0; p._upd(); } });
    if (focus) t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: MOVE ? 'smooth' : 'auto' }); }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) { var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (n) { e.preventDefault(); pick(tabs[(i + n + tabs.length) % tabs.length], true); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(tabs[e.key === 'Home' ? 0 : tabs.length - 1], true); } }); });

  /* ---- подсветка карточек за курсором ---- */
  if (K.FINE) $$('.cd').forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = $('.im', c).getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }); });

  /* ---- курсор с подписью и прогресс чтения ---- */
  var cu = $('.cur'), pr = $('.prog');
  if (cu && K.FINE && MOVE) { var lab = $('em', cu), ciu = $('.ci use', cu), px = -100, py = -100, qx = -100, qy = -100;
    addEventListener('pointerdown', function () { cu.classList.add('press'); }, { passive: true }); addEventListener('pointerup', function () { cu.classList.remove('press'); }, { passive: true });
    addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; var a = e.target.closest && e.target.closest('[data-cursor]'); cu.classList.toggle('lab', !!a); if (a) { lab.textContent = a.dataset.cursor; var ic = a.dataset.ico; cu.classList.toggle('has-ico', !!ic); if (ic) ciu.setAttribute('href', '#i-' + ic); } }, { passive: true });
    d.addEventListener('pointerleave', function () { cu.classList.add('off'); }); d.addEventListener('pointerenter', function () { cu.classList.remove('off'); });
    (function loop() { requestAnimationFrame(loop); qx += (px - qx) * .22; qy += (py - qy) * .22; cu.style.transform = 'translate3d(' + qx.toFixed(1) + 'px,' + qy.toFixed(1) + 'px,0)'; })(); }
  if (pr) { var pt = false; addEventListener('scroll', function () { if (pt) return; pt = true; requestAnimationFrame(function () { pt = false; var m = root.scrollHeight - innerHeight; pr.style.transform = 'scaleX(' + (m > 0 ? scrollY / m : 0) + ')'; }); }, { passive: true }); }

  /* ---- калькулятор: модель часов из КП (src/price.cjs, est) ---- */
  var cs = $('#calc'), cf = $('#cf'), last = '';
  if (cs && cf) {
    var RATE = +cs.dataset.rate, FIX = +cs.dataset.fix, rng = $('input[type=range]', cf), outp = $('output', cf), sumEl = $('[data-sum]', cs), verd = $('[data-verdict]', cs), parts = $('[data-parts]', cs), hEl = $('[data-hrs]', cs), crmBox = $('[data-crm]', cs), shown = 0, anim = 0;
    var count = function (to) { cancelAnimationFrame(anim); var from = shown, t0 = performance.now(); shown = to;
      if (!MOVE) { sumEl.innerHTML = '<small>от</small>' + ru(to) + '&nbsp;₽'; return; }
      (function s(t) { var p = Math.min(1, (t - t0) / 650), v = from + (to - from) * (1 - Math.pow(1 - p, 3)); sumEl.innerHTML = '<small>≈</small>' + ru(Math.round(v / 1000) * 1000) + '&nbsp;₽'; if (p < 1) anim = requestAnimationFrame(s); })(t0); };
    var calcRun = function () {
      var ty = $('input[name=type]:checked', cf), crm = ty.value === 'crm';
      cs.classList.toggle('is-crm', crm); crmBox.hidden = !crm;
      if (crm) { cancelAnimationFrame(anim); shown = 0; sumEl.textContent = 'По задаче'; verd.textContent = 'Цену назовём после короткого разговора: CRM зависит от ваших процессов.'; verd.classList.remove('over'); parts.innerHTML = ''; hEl.parentNode.hidden = true; last = 'CRM под задачу, цена после разговора'; return; }
      hEl.parentNode.hidden = false;
      var p = +rng.value, t = +ty.dataset.t, s = +$('input[name=s]:checked', cf).value, e = $('input[name=e]', cf).checked, fs = $$('input[name=f]:checked', cf);
      var f = fs.reduce(function (a, x) { return a + +x.dataset.h; }, 0);
      var g = [['Аналитика и структура', 14 + p * .25], ['Дизайн', 26 + t * 4.5], ['Вёрстка и motion', 22 + t * 5], ['Фирменный интерактив', [0, 14, 24, 38][s]], ['Функции', f], ['Перенос контента', p * .55], ['SEO, 152‑ФЗ, доступность', 16 + (e ? 18 : 0)], ['Тест и запуск', 22]];
      var h = Math.round(g.reduce(function (a, x) { return a + x[1]; }, 0)), cost = Math.round(h * RATE / 10000) * 10000, mx = Math.max.apply(0, g.map(function (x) { return x[1]; }));
      rng.style.setProperty('--v', (p - 5) / 195 * 100 + '%'); outp.textContent = p;
      count(cost); hEl.textContent = ru(h);
      parts.innerHTML = g.filter(function (x) { return x[1] > 0; }).map(function (x) { return '<li><span>' + x[0] + '</span><span class="num">' + Math.round(x[1]) + ' ч</span><i style="--w:' + (x[1] / mx * 100).toFixed(1) + '%"></i></li>'; }).join('');
      var fit = cost <= FIX; verd.classList.remove('over');
      verd.innerHTML = fit ? 'Цена до&nbsp;' + ru(FIX) + '&nbsp;₽ по&nbsp;акции до&nbsp;конца 2026&nbsp;года' : 'Расчёт по&nbsp;часам — около&nbsp;' + ru(cost) + '&nbsp;₽. <b>Итоговая цена по&nbsp;акции до&nbsp;конца 2026&nbsp;года — до&nbsp;' + ru(FIX) + '&nbsp;₽</b>';
      last = $('b', ty.nextElementSibling).textContent + ', ' + p + ' стр., анимация «' + $('b', $('input[name=s]:checked', cf).nextElementSibling).textContent + '»' + (fs.length ? ', ' + fs.map(function (x) { return x.value.toLowerCase(); }).join(', ') : '') + (e ? ', версия для слабовидящих' : '') + ' — около ' + ru(cost) + ' ₽ (' + h + ' ч), по акции до ' + ru(FIX) + ' ₽';
    };
    cf.addEventListener('input', function (e) { if (e.target.name === 'type' && +e.target.dataset.p) { rng.value = e.target.dataset.p; } calcRun(); if (e.target.type !== 'range') { sumEl.classList.remove('bump'); void sumEl.offsetWidth; sumEl.classList.add('bump'); } });
    calcRun();
    cf.addEventListener('submit', function (e) { e.preventDefault(); var f = $('#f'), tag = $('[data-calc-tag]', f);
      f.elements['Расчёт'].value = last; $('[data-calc-sum]', tag).textContent = last; tag.hidden = false;
      var ta = f.elements['Задача']; if (!ta.value.trim()) ta.value = 'Хотим обсудить сайт по расчёту выше.';
      var go = $('#contact'); if (K.lenis) K.lenis.scrollTo(go, { offset: -70 }); else go.scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto' });
      setTimeout(function () { tag.classList.remove('pulse'); void tag.offsetWidth; tag.classList.add('pulse'); f.elements['Компания'].focus({ preventScroll: true }); }, MOVE ? 900 : 0); });
  }

  /* ---- нижняя панель телефона не закрывает калькулятор и форму ---- */
  var mb = $('.mbar'); if (mb) { var inF = {}; ['#calc', '#contact'].forEach(function (s) { var el = $(s); if (el) K.onView(el, function (v) { inF[s] = v; mb.classList.toggle('away', inF['#calc'] || inF['#contact']); }, { rootMargin: '-30% 0px -30% 0px' }); }); }

  /* ---- стрелка наверх: появляется после первого экрана, кольцо = доля прочитанного ---- */
  var up = $('.up');
  if (up) { var ut = false, uu = function () { ut = false; var m = root.scrollHeight - innerHeight, y = scrollY; up.classList.toggle('on', y > innerHeight * .9); up.style.setProperty('--p', m > 0 ? (y / m).toFixed(3) : 0); if (mb) up.classList.toggle('low', !mb.classList.contains('on') || mb.classList.contains('away')); };
    addEventListener('scroll', function () { if (!ut) { ut = true; requestAnimationFrame(uu); } }, { passive: true }); uu();
    up.addEventListener('click', function (e) { e.preventDefault(); if (K.lenis) K.lenis.scrollTo(0, { duration: 1.4 }); else scrollTo({ top: 0, behavior: MOVE ? 'smooth' : 'auto' }); setTimeout(function () { (d.querySelector('.hdr a') || up).focus({ preventScroll: true }); }, 900); }); }

  /* ---- Яндекс Метрика: грузится только после согласия посетителя ---- */
  var YM = root.getAttribute('data-ym');
  if (YM) { var ckBox = $('.ck');
    var loadYM = function () { if (window.ym) return; (function (m, e, t, r, i) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date(); })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
      var k = document.createElement('script'); k.async = 1; k.src = 'https://mc.yandex.ru/metrika/tag.js'; document.head.appendChild(k);
      ym(+YM, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false, ecommerce: false }); };
    var st = null; try { st = localStorage.getItem('ck-ym'); } catch (e) {}
    if (st === '1') loadYM(); else if (st === null && ckBox) { ckBox.hidden = false; }
    if (ckBox) $$('[data-ck]', ckBox).forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.ck === '1' ? '1' : '0'; try { localStorage.setItem('ck-ym', v); } catch (e) {} ckBox.hidden = true; if (v === '1') loadYM(); }); });
  }

  /* ---- заявка: проверка, отправка в CRM, запасной путь через почту ---- */
  var lf = $('#f');
  if (lf) {
    var clr = $('[data-calc-clear]', lf); if (clr) clr.addEventListener('click', function () { lf.elements['Расчёт'].value = ''; $('[data-calc-tag]', lf).hidden = true; });
    $$('.fl :is(input,textarea)', lf).forEach(function (x) { x.addEventListener('input', function () { x.parentNode.classList.remove('bad'); }); });
    var T0 = Date.now(), LEAD = 'https://crm.xn--80aei4aeoy.xn--p1ai/lead.php', hint = $('.hint', lf), sb = $('button.btn:not([data-copy]):not([data-again])', lf), ag = lf.elements.agree;
    ag.addEventListener('change', function () { ag.parentNode.classList.remove('bad'); });
    // запасной путь, если сервер заявок недоступен: письмо из почты посетителя
    function viaMail(body, n) { var sent = $('.sent', lf); $('[data-letter]', sent).textContent = body; sent.hidden = false; sent.focus({ preventScroll: true }); hint.textContent = 'Открываем почту с готовым письмом.';
      location.href = 'mailto:info@фонарев.рф?subject=' + encodeURIComponent('Сайт для ' + n) + '&body=' + encodeURIComponent(body); }
    lf.addEventListener('submit', function (e) { e.preventDefault(); var bad = $$('.fl [required]', lf).filter(function (x) { return !x.value.trim(); });
      bad.forEach(function (x) { x.parentNode.classList.add('bad'); }); if (!ag.checked) ag.parentNode.classList.add('bad');
      if (bad.length || !ag.checked) { (bad[0] || ag).focus(); hint.textContent = bad.length ? 'Заполните отмеченные поля: компания, имя и контакт.' : 'Отметьте согласие на обработку данных.'; return; }
      var el = lf.elements, v = function (k) { return (el[k] && el[k].value || '').trim(); };
      var t = [], n = v('Компания'); new FormData(lf).forEach(function (x, k) { if (k !== 'agree' && k !== 'hp' && String(x).trim()) t.push(k + ': ' + x); });
      var data = { company: n, name: v('Имя'), contact: v('Контакт'), site: v('Сайт'), reply: (lf.querySelector('input[name="Ответ"]:checked') || {}).value || '', task: v('Задача'), calc: v('Расчёт'), consent: true, hp: v('hp'), page: location.href.split('#')[0], ts: T0 };
      sb.disabled = true; $('span', sb).textContent = 'Отправляем…'; hint.textContent = '';
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      fetch(LEAD, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl && ctl.signal })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j, st: r.status }; }); })
        .then(function (r) { clearTimeout(tm);
          if (r.ok) { lf.classList.add('is-done'); var dn = $('.done', lf); dn.hidden = false; dn.focus({ preventScroll: true }); return; }
          if (r.st >= 400 && r.st < 500 && r.j.error) { hint.textContent = r.j.error; return; }
          throw 0; })
        .catch(function () { clearTimeout(tm); viaMail(t.join('\n'), n); })
        .then(function () { sb.disabled = false; $('span', sb).textContent = 'Отправить заявку'; }); });
    var again = $('[data-again]', lf); if (again) again.addEventListener('click', function () { lf.reset(); lf.classList.remove('is-done'); $('.done', lf).hidden = true; $('[data-calc-tag]', lf).hidden = true; T0 = Date.now(); el0(); });
    function el0() { lf.elements.Компания.focus(); }
    var cp = $('[data-copy]', lf); if (cp) cp.addEventListener('click', function () { var tx = $('[data-letter]', lf).textContent, ok = function () { $('span', cp).textContent = 'Скопировано'; };
      if (navigator.clipboard) navigator.clipboard.writeText(tx).then(ok, function () {}); });
  }
})();
