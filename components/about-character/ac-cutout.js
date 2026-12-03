// About-section character: the reference character-sheet art, cut out as a single figure.
// Idle float/breathing is pure CSS (see .ac-* in index.html); this file adds pointer parallax,
// the greeting bounce + speech bubble, and pausing while the section is off screen.
// The earlier procedural three.js prototype (ac-model.js / ac-gltf.js / about-character.js) is
// intentionally not loaded: primitives could not match the reference render's fidelity. Those
// files stay in the repo for a future GLB swap-in.
(function(){
  var AC = window.AC = window.AC || {};
  AC.i18n = AC.i18n || {};
  AC.i18n['ac-greet'] = {en: 'Say hi', zh: '打个招呼'};
  AC.i18n['ac-hi'] = {en: 'Hi!', zh: '嗨！'};

  var GREET_MS = 1700;
  var clamp = function(v, a, b){ return Math.max(a, Math.min(b, v)); };

  function init(){
    var stage = document.getElementById('aboutFigure');
    if(!stage) return;
    var img = stage.querySelector('.ac-cutout');
    if(!img) return;
    var btn = document.querySelector('.ac-greet');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var visible = true, greetTimer = 0;

    // parallax offsets live in CSS vars so the greet keyframes can build on them
    function set(x, y, tilt){
      img.style.setProperty('--ac-x', x.toFixed(2) + 'px');
      img.style.setProperty('--ac-y', y.toFixed(2) + 'px');
      img.style.setProperty('--ac-tilt', tilt.toFixed(2) + 'deg');
    }
    function reset(){ set(0, 0, 0); }
    function onMotionChange(){ reset(); }
    function onKey(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); greet(); }
    }

    function onMove(e){
      if(!visible || reduced.matches || e.pointerType === 'touch') return;
      if(stage.classList.contains('is-greeting')) return;
      var r = stage.getBoundingClientRect();
      if(!r.width || !r.height) return;
      // cursor position relative to the figure, normalised to the viewport half-size
      var nx = clamp((e.clientX - (r.left + r.width * 0.5)) / (window.innerWidth * 0.5), -1, 1);
      var ny = clamp((e.clientY - (r.top + r.height * 0.42)) / (window.innerHeight * 0.5), -1, 1);
      set(nx * 6, ny * 4, nx * 1.4);
    }

    function greet(){
      if(stage.classList.contains('is-greeting')) return; // ignore repeats mid-animation
      reset();
      stage.classList.add('is-greeting');
      img.classList.add('is-waving');
      greetTimer = setTimeout(function(){
        stage.classList.remove('is-greeting');
        img.classList.remove('is-waving');
      }, GREET_MS);
    }

    window.addEventListener('pointermove', onMove, {passive: true});
    document.addEventListener('mouseleave', reset);
    img.addEventListener('click', greet);
    img.addEventListener('keydown', onKey);
    if(reduced.addEventListener) reduced.addEventListener('change', onMotionChange);
    if(btn) btn.addEventListener('click', greet);

    // idle CSS animations only need to run while the figure is on screen
    var io = new IntersectionObserver(function(entries){
      visible = entries[0].isIntersecting;
      stage.classList.toggle('ac-paused', !visible);
      if(!visible) reset();
    }, {rootMargin: '80px'});
    io.observe(stage);

    window.addEventListener('pagehide', function(e){
      if(e.persisted) return; // bfcache restore keeps listeners intact
      clearTimeout(greetTimer);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', reset);
      img.removeEventListener('click', greet);
      img.removeEventListener('keydown', onKey);
      if(btn) btn.removeEventListener('click', greet);
      if(reduced.removeEventListener) reduced.removeEventListener('change', onMotionChange);
      io.disconnect();
      img.classList.remove('is-waving');
      stage.classList.remove('is-greeting', 'ac-paused');
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
