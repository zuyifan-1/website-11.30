// About-section character: autoplays the greeting video (blink -> smile -> wave) as sprite sheets.
// Built by _frames/build_v4.py: every video frame cut off its paper background, 12fps, split over
// images/about-sprite/greet-{a,b,c}.webp (5x4 cells of 702x627, row-major).
// The clip ends mid-wave, so it plays forward, holds, then plays back to the neutral first frame
// (a ping-pong) — jumping straight from the wave to frame 0 would pop.
(function(){
  var FPS = 12, HOLD_END = 1200, HOLD_START = 2600, BACK_SPEED = 1.8;
  var SHEETS = [
    {src: 'images/about-sprite/greet-a.webp', frames: 17},
    {src: 'images/about-sprite/greet-b.webp', frames: 16},
    {src: 'images/about-sprite/greet-c.webp', frames: 16}
  ];
  var COLS = 5, ROWS = 4;
  var TOTAL = SHEETS.reduce(function(n, s){ return n + s.frames; }, 0);

  function init(){
    var stage = document.getElementById('aboutFigure');
    if(!stage) return;
    var sprite = stage.querySelector('.ac-sprite');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var loaded = 0, visible = true, raf = 0, timer = 0, current = -1;

    function show(n){
      if(n === current) return;
      current = n;
      var k = 0;
      while(n >= SHEETS[k].frames){ n -= SHEETS[k].frames; k++; }
      var s = sprite.style;
      s.backgroundImage = 'url("' + SHEETS[k].src + '")';
      s.backgroundSize = (COLS * 100) + '% ' + (ROWS * 100) + '%';
      s.backgroundPosition = (n % COLS / (COLS - 1) * 100) + '% ' + (Math.floor(n / COLS) / (ROWS - 1) * 100) + '%';
    }

    function run(from, to, speed, done){
      var dir = to >= from ? 1 : -1, span = Math.abs(to - from), start = 0;
      function tick(t){
        if(!start) start = t;
        var step = Math.min(span, Math.floor((t - start) / 1000 * FPS * speed));
        show(from + dir * step);
        if(step < span) raf = requestAnimationFrame(tick);
        else done();
      }
      raf = requestAnimationFrame(tick);
    }

    function cycle(){
      if(!visible || reduced.matches) return;
      run(0, TOTAL - 1, 1, function(){
        timer = setTimeout(function(){
          run(TOTAL - 1, 0, BACK_SPEED, function(){ timer = setTimeout(cycle, HOLD_START); });
        }, HOLD_END);
      });
    }

    function stop(){ cancelAnimationFrame(raf); clearTimeout(timer); show(0); }

    // sheets are decoded up front so playback never shows a blank frame; until then the poster shows
    SHEETS.forEach(function(sh){
      var img = new Image();
      img.onload = function(){ if(++loaded === SHEETS.length){ stage.classList.add('is-ready'); cycle(); } };
      img.src = sh.src;
    });

    // only play while the figure is on screen; restart from the neutral frame when it comes back
    var io = new IntersectionObserver(function(entries){
      var now = entries[0].isIntersecting;
      stage.classList.toggle('ac-paused', !now);
      if(now === visible) return;
      visible = now;
      stop();
      if(visible && loaded === SHEETS.length) timer = setTimeout(cycle, 400);
    }, {rootMargin: '80px'});
    io.observe(stage);

    window.addEventListener('pagehide', function(e){
      if(e.persisted) return;
      stop();
      io.disconnect();
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
