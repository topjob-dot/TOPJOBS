/* festive.js (home page only)
   1. Waving hand that pops a "Submit your CV" message while people scroll or sit reading
   2. Gift box (bottom left) that opens a scholarship message
   3. Pauses the hero snow when the hero is off screen                                  */
(function () {
  'use strict';
  var cvSection = document.getElementById('cv-upload');
  if (!cvSection) return;                       // only run on the home page

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- build the two widgets ---------------- */
  var wave = document.createElement('div');
  wave.className = 'xm-wave';
  wave.innerHTML =
    '<a class="xm-wave-msg" href="#cv-upload" tabindex="-1">Submit your CV <i class="fas fa-arrow-down" aria-hidden="true"></i></a>' +
    '<a class="xm-wave-orb" href="#cv-upload" aria-label="Submit your CV">' +
      '<span class="xm-rip"></span><span class="xm-rip r2"></span><span class="xm-rip r3"></span>' +
      '<span class="xm-hand" aria-hidden="true">\uD83D\uDC4B</span>' +
    '</a>';

  var gift = document.createElement('div');
  gift.className = 'xm-gift';
  var confettiColors = ['#ffd36b', '#ff4d5e', '#ffffff', '#5fd08f', '#ff9aa5'];
  var confetti = '';
  for (var i = 0; i < 12; i++) {
    var ang = (Math.PI * 2 * i) / 12 - Math.PI / 2;
    var dist = 46 + (i % 3) * 14;
    confetti += '<span class="xm-confetti" style="--i:' + i + ';--c:' + confettiColors[i % confettiColors.length] +
      ';--x:' + Math.round(Math.cos(ang) * dist) + 'px;--y:' + Math.round(Math.sin(ang) * dist - 10) + 'px;--r:' + (i % 2 ? 220 : -220) + 'deg"></span>';
  }
  gift.innerHTML =
    '<div class="xm-gift-card" id="xmGiftCard" role="dialog" aria-labelledby="xmGiftTitle">' +
      '<button type="button" class="xm-gift-x" aria-label="Close">&times;</button>' +
      '<h3 id="xmGiftTitle">Stand your chance to win a scholarship to South Africa</h3>' +
      '<p>We are currently recruiting for the festive season.</p>' +
      '<a class="xm-gift-cta" href="#cv-upload">Submit your CV <i class="fas fa-arrow-right" aria-hidden="true"></i></a>' +
    '</div>' +
    '<button type="button" class="xm-gift-btn" aria-expanded="false" aria-controls="xmGiftCard" aria-label="Festive gift. Open to see our scholarship offer">' +
      '<svg class="xm-gift-svg" viewBox="0 0 64 64" aria-hidden="true">' +
        '<rect x="10" y="28" width="44" height="30" rx="5" fill="#d62839" stroke="#8f0f1f" stroke-width="2.5"/>' +
        '<rect x="14" y="32" width="7" height="22" rx="3" fill="#fff" opacity=".22"/>' +
        '<rect x="28" y="28" width="8" height="30" fill="#ffd36b" stroke="#c98f1c" stroke-width="2"/>' +
        '<g class="xm-gift-lid">' +
          '<rect x="6" y="17" width="52" height="13" rx="4" fill="#e63a4c" stroke="#8f0f1f" stroke-width="2.5"/>' +
          '<rect x="9" y="20" width="14" height="3" rx="1.5" fill="#fff" opacity=".35"/>' +
          '<rect x="28" y="17" width="8" height="13" fill="#ffd36b" stroke="#c98f1c" stroke-width="2"/>' +
          '<path d="M32 17 C22 2 11 9 19 16 C24 20 30 17 32 17Z" fill="#ffd36b" stroke="#c98f1c" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M32 17 C42 2 53 9 45 16 C40 20 34 17 32 17Z" fill="#ffd36b" stroke="#c98f1c" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="32" cy="17" r="4" fill="#ffc23d" stroke="#c98f1c" stroke-width="2"/>' +
        '</g>' +
      '</svg>' +
      '<span class="xm-gift-dot"></span>' +
    '</button>' + confetti;

  document.body.appendChild(wave);
  document.body.appendChild(gift);

  var msg = wave.querySelector('.xm-wave-msg');
  var giftBtn = gift.querySelector('.xm-gift-btn');
  var giftX = gift.querySelector('.xm-gift-x');
  var giftCta = gift.querySelector('.xm-gift-cta');

  /* ---------------- 1. waving hand message ---------------- */
  var hideTimer = 0, idleTimer = 0, lastShown = 0, autoPops = 0, cvInView = false, running = false;
  var MAX_AUTO_POPS = 7;

  function showMsg(ms) {
    if (!running || cvInView || autoPops >= MAX_AUTO_POPS) return;
    autoPops++; lastShown = Date.now();
    msg.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { msg.classList.remove('show'); }, ms || 3800);
  }
  function idleFire() { showMsg(4200); idleTimer = setTimeout(idleFire, 14000); }
  function resetIdle() { clearTimeout(idleTimer); if (running) idleTimer = setTimeout(idleFire, 6000); }

  window.addEventListener('scroll', function () {
    resetIdle();
    if (Date.now() - lastShown > 9000) showMsg(3600);   // someone is scrolling
  }, { passive: true });
  ['pointerdown', 'keydown', 'touchstart', 'mousemove'].forEach(function (ev) {
    window.addEventListener(ev, resetIdle, { passive: true });
  });

  // step aside while the CV form itself is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      cvInView = entries[0].isIntersecting;
      wave.classList.toggle('away', cvInView);
      if (cvInView) msg.classList.remove('show');
    }, { threshold: 0.2 }).observe(cvSection);
  }

  /* ---------------- 2. gift box ---------------- */
  var wiggleTimer = 0, seen = false;
  function setOpen(open) {
    gift.classList.toggle('open', open);
    giftBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !seen) {
      seen = true; gift.classList.add('seen');
      if (!reduceMotion) { gift.classList.add('burst'); setTimeout(function () { gift.classList.remove('burst'); }, 1400); }
    }
    if (open) msg.classList.remove('show');
  }
  giftBtn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!gift.classList.contains('open')); });
  giftX.addEventListener('click', function () { setOpen(false); giftBtn.focus(); });
  giftCta.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gift.classList.contains('open')) { setOpen(false); giftBtn.focus(); } });
  document.addEventListener('click', function (e) { if (gift.classList.contains('open') && !gift.contains(e.target)) setOpen(false); });

  function wiggleLoop() {
    if (seen || reduceMotion) return;
    gift.classList.add('wiggle');
    setTimeout(function () { gift.classList.remove('wiggle'); }, 1100);
    wiggleTimer = setTimeout(wiggleLoop, 10000);
  }

  /* ---------------- start once the loader has gone ---------------- */
  function start() {
    gift.classList.add('on');
    setTimeout(function () { wave.classList.add('on'); running = true; resetIdle(); }, 700);
    wiggleTimer = setTimeout(wiggleLoop, 3200);
  }
  if (document.readyState === 'complete') setTimeout(start, 1200);
  else window.addEventListener('load', function () { setTimeout(start, 1400); });

  /* ---------------- 3. pause hero snow off screen ---------------- */
  var shapes = document.querySelector('.hero-bg-shapes');
  if (shapes && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      shapes.classList.toggle('is-offscreen', !entries[0].isIntersecting);
    }, { rootMargin: '80px' }).observe(shapes);
  }
})();
