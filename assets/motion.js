/* Ayekoo motion layer. Runs after app.js; does nothing for reduced motion. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canIO = 'IntersectionObserver' in window;
  var root = document.documentElement;

  /* 2. Step illustrations play only while on screen */
  var arts = Array.prototype.slice.call(document.querySelectorAll('.step-art'));
  arts.forEach(function(a){ a.classList.add('art-paused'); });
  if (canIO && !reduce) {
    var artIO = new IntersectionObserver(function(es){
      es.forEach(function(e){ e.target.classList.toggle('art-paused', !e.isIntersecting); });
    }, {threshold: 0.2});
    arts.forEach(function(a){ artIO.observe(a); });
  }

  if (reduce || !canIO) return;
  root.classList.add('m-on');

  /* 1. Fade sections up once as they enter the screen */
  var CARDS = '.cat,.pro-card,.why,.chan,.step,.cost,.pack,.rev';
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      var t = e.target;
      t.classList.add('m-in'); io.unobserve(t);
      // Hand the card back to its normal hover styles once it has arrived.
      setTimeout(function(){ t.classList.remove('m-reveal', 'm-in'); t.style.removeProperty('--d'); }, 1300);
    });
  }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});

  function prepare(view){
    if (!view || view.dataset.mReady) return;
    view.dataset.mReady = '1';
    var targets = [];
    view.querySelectorAll('section.block > .wrap').forEach(function(wrap){
      Array.prototype.forEach.call(wrap.children, function(child){
        var cards = child.querySelectorAll(':scope > ' + CARDS.split(',').join(',:scope > '));
        if (cards.length >= 2) {
          Array.prototype.forEach.call(cards, function(c, i){
            c.style.setProperty('--d', Math.min(i * 70, 420) + 'ms');
            targets.push(c);
          });
        } else {
          targets.push(child);
        }
      });
    });
    var fold = window.innerHeight;
    targets.forEach(function(t){
      // Anything already on screen stays put, so nothing flickers on load.
      if (t.getBoundingClientRect().top < fold * 0.9) return;
      t.classList.add('m-reveal');
      io.observe(t);
    });
  }
  prepare(document.querySelector('.view.active'));
  var mo = new MutationObserver(function(muts){
    muts.forEach(function(m){
      if (m.target.classList.contains('active')) requestAnimationFrame(function(){ prepare(m.target); });
    });
  });
  document.querySelectorAll('.view').forEach(function(v){ mo.observe(v, {attributes: true, attributeFilter: ['class']}); });

  /* 3. Gentle tilt on cards, for mouse users only */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var TILT = '.cat,.pro-card,.pack', cur = null, raf = 0, last = null;
    function reset(el){ el.classList.remove('m-tilting'); el.style.transform = ''; }
    document.addEventListener('pointermove', function(e){
      var el = e.target.closest && e.target.closest(TILT);
      if (cur && cur !== el) { reset(cur); cur = null; }
      if (!el) return;
      cur = el; el.classList.add('m-tilt', 'm-tilting'); last = e;
      if (raf) return;
      raf = requestAnimationFrame(function(){
        raf = 0;
        if (!cur || !last) return;
        var r = cur.getBoundingClientRect();
        var x = (last.clientX - r.left) / r.width - 0.5;
        var y = (last.clientY - r.top) / r.height - 0.5;
        cur.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 5).toFixed(2) + 'deg) translateY(-3px)';
      });
    }, {passive: true});
    document.addEventListener('pointerleave', function(){ if (cur) { reset(cur); cur = null; } });
  }

  /* 3. Hero background moves slower than the page (wide screens only) */
  var media = document.querySelector('#view-home .hero-media');
  var home = document.getElementById('view-home');
  if (media && home) {
    var ticking = false;
    function para(){
      ticking = false;
      if (!home.classList.contains('active') || window.innerWidth < 900) { media.style.transform = ''; return; }
      var y = Math.min(window.scrollY, 900);
      media.style.transform = 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)';
    }
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(para); } }, {passive: true});
    window.addEventListener('resize', para, {passive: true});
  }
})();
