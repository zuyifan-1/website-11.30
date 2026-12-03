// About-section 3D character stage: renderer, lights, camera framing, animation state,
// pointer/keyboard interaction and lifecycle. The character itself comes from an adapter
// (ac-model.js prototype, or ac-gltf.js when the stage has data-model="path/to.glb").
// Falls back to the static about-photo.png background when THREE/WebGL is unavailable.
(function(){
  var AC = window.AC = window.AC || {};
  AC.i18n = {
    'ac-greet': {en: 'Say hi', zh: '打个招呼'},
    'ac-loading': {en: 'Loading 3D…', zh: '3D 加载中…'},
    'ac-model-failed': {en: 'Model failed to load, showing prototype', zh: '模型加载失败，已显示原型'}
  };

  var HEIGHT = 2.86;           // prototype height in scene units, GLB is normalised to it
  var DRAG_THRESHOLD = 6;      // px before a press becomes a drag instead of a click
  var PITCH_MIN = -0.08, PITCH_MAX = 0.22;

  function hasWebGL(){
    try{
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    }catch(e){ return false; }
  }
  var clamp = function(v, a, b){ return Math.max(a, Math.min(b, v)); };
  var damp = function(cur, target, lambda, dt){ return cur + (target - cur) * (1 - Math.exp(-lambda * dt)); };
  var smooth = function(e0, e1, x){ var k = clamp((x - e0) / (e1 - e0), 0, 1); return k * k * (3 - 2 * k); };
  var wrapPi = function(a){ return Math.atan2(Math.sin(a), Math.cos(a)); };

  function shadowTexture(THREE){
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(60,45,30,0.42)');
    grd.addColorStop(0.55, 'rgba(60,45,30,0.16)');
    grd.addColorStop(1, 'rgba(60,45,30,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function Stage(el){
    var THREE = window.THREE;
    var self = this;
    this.el = el;
    var btn = el.parentNode.querySelector('.ac-greet');
    var status = el.querySelector('.ac-status');
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    var reduced = motionQuery.matches;

    var renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'low-power'});
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    var canvas = renderer.domElement;
    canvas.className = 'ac-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    el.insertBefore(canvas, el.firstChild);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(22, 3 / 4, 0.1, 50);
    scene.add(new THREE.HemisphereLight(0xfff8ef, 0xd8c9b2, 0.9));
    var key = new THREE.DirectionalLight(0xfff0dc, 1.25); key.position.set(2.2, 4, 3.5); scene.add(key);
    var fill = new THREE.DirectionalLight(0xe6edfa, 0.45); fill.position.set(-3, 2, 2); scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(0, 3, -4); scene.add(rim);

    var turntable = new THREE.Group(); // drag rotation lives here, the character never sees it
    scene.add(turntable);
    var shadowMat = new THREE.MeshBasicMaterial({map: shadowTexture(THREE), transparent: true, depthWrite: false});
    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.8), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.002;
    turntable.add(shadow);

    var character = null;
    function setCharacter(c){
      if(character){ turntable.remove(character.root); character.dispose(); }
      character = c;
      turntable.add(c.root);
    }
    setCharacter(AC.buildPrototype(THREE));

    // ---- framing: whole body incl. boots and bag, for any yaw ----
    var target = new THREE.Vector3(0, HEIGHT / 2 - 0.02, 0);
    var dist = 10;
    function resize(){
      var w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var tanH = Math.tan(camera.fov * Math.PI / 360);
      dist = Math.max((HEIGHT / 2 + 0.1) / tanH, 0.72 / (tanH * camera.aspect));
      camera.updateProjectionMatrix();
      needsRender = true;
    }

    // ---- animation state, consumed by character.apply() ----
    var st = {t: 0, motion: reduced ? 0 : 1, headYaw: 0, headPitch: 0, eyeX: 0, eyeY: 0,
              blink: 0, wave: 0, waveTime: 0, wavePhase: 0, smile: 0};
    var yaw = 0, yawVel = 0, pitch = 0.06, pitchTarget = 0.06;
    var waving = false, waveStart = 0;
    var nextBlink = 2, blinkStart = -1, doubleBlink = false;
    var mouse = null, lastMouseAt = -10, lastInteract = 0;
    var needsRender = true, rafId = 0, lastTs = 0;
    var visible = false;

    function greet(){
      if(waving) return; // ignore repeat triggers until the current wave has finished
      waving = true;
      waveStart = st.t;
      lastInteract = st.t;
      wake();
    }
    this.greet = greet;

    function frame(ts){
      rafId = 0;
      var dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
      lastTs = ts;
      st.t += dt;
      var t = st.t;
      var active = dragging || waving || Math.abs(yawVel) > 0.0005;

      // drag inertia, then drift back to the front view after a quiet spell
      if(!dragging){
        yaw += yawVel * dt;
        yawVel *= Math.exp(-4 * dt);
        if(t - lastInteract > 6){
          var front = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
          yaw = damp(yaw, front, 1.2, dt);
          if(Math.abs(yaw - front) > 0.002) active = true;
        }
      }
      pitch = damp(pitch, pitchTarget, 8, dt);
      turntable.rotation.y = yaw;

      // head + gaze follow the mouse relative to the canvas, clamped to a natural range
      var yawT = 0, pitchT = 0, ex = 0, ey = 0;
      if(mouse && !reduced && t - lastMouseAt < 4){
        var r = el.getBoundingClientRect();
        var desired = Math.atan2(mouse.x - (r.left + r.width / 2), 700);
        var rel = wrapPi(desired - yaw);
        if(Math.abs(rel) < 1.3){
          yawT = clamp(rel, -0.42, 0.42);
          ex = clamp((rel - yawT) * 2 + rel * 0.6, -1, 1);
        }
        var up = Math.atan2((r.top + r.height * 0.25) - mouse.y, 700);
        pitchT = clamp(-up * 0.8, -0.18, 0.2);
        ey = clamp(up * 1.5, -1, 1);
      }
      if(waving){ yawT *= 0.3; pitchT = -0.05; }
      st.headYaw = damp(st.headYaw, yawT, 5, dt);
      st.headPitch = damp(st.headPitch, pitchT, 5, dt);
      st.eyeX = damp(st.eyeX, ex, 10, dt);
      st.eyeY = damp(st.eyeY, ey, 10, dt);

      // blink: random 2.5-5.5s interval, occasional double blink
      if(!reduced && blinkStart < 0 && t > nextBlink){ blinkStart = t; doubleBlink = Math.random() < 0.2; }
      if(blinkStart >= 0){
        var b = (t - blinkStart) / 0.15;
        st.blink = b < 1 ? Math.sin(b * Math.PI) : 0;
        if(b >= 1){
          if(doubleBlink){ doubleBlink = false; blinkStart = t + 0.08; }
          else { blinkStart = -1; nextBlink = t + 2.5 + Math.random() * 3; }
        }
      }

      // wave envelope: ease in, wave, ease out back to idle
      if(waving){
        var dur = character.waveDuration;
        var wt = t - waveStart;
        st.waveTime = wt;
        st.wave = smooth(0, 0.35, wt) * (1 - smooth(dur - 0.45, dur, wt));
        st.wavePhase = (wt - 0.3) * Math.PI * 2 * 2.1;
        st.smile = st.wave;
        if(wt >= dur){ waving = false; st.wave = st.smile = 0; }
      }
      st.motion = damp(st.motion, reduced ? 0 : 1, 3, dt);

      character.apply(st, dt);
      camera.position.set(target.x, target.y + Math.sin(pitch) * dist, target.z + Math.cos(pitch) * dist);
      camera.lookAt(target);

      // reduced motion: only render while something is actually changing
      if(!reduced || active || needsRender || st.blink > 0 || Math.abs(st.motion) > 0.001){
        renderer.render(scene, camera);
        needsRender = false;
      }
      if(visible && !document.hidden && (!reduced || active || st.motion > 0.001)) rafId = requestAnimationFrame(frame);
    }

    function wake(){
      needsRender = true;
      if(!visible || document.hidden || rafId) return;
      lastTs = 0;
      rafId = requestAnimationFrame(frame);
    }

    // ---- pointer: horizontal drag orbits, a short press on the character waves ----
    // touch-action:pan-y (CSS) lets vertical swipes scroll the page; the browser then sends
    // pointercancel and we drop the gesture.
    var raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
    var dragging = false, press = null;
    function hitCharacter(x, y){
      var r = canvas.getBoundingClientRect();
      ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(character.root, true).length > 0;
    }
    function onDown(e){
      if(e.button > 0) return;
      press = {id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: performance.now()};
      yawVel = 0;
    }
    function onMove(e){
      if(e.pointerType === 'mouse'){ mouse = {x: e.clientX, y: e.clientY}; lastMouseAt = st.t; wake(); }
      if(!press || e.pointerId !== press.id) return;
      var dx = e.clientX - press.x, dy = e.clientY - press.y;
      if(!dragging && Math.abs(dx) > DRAG_THRESHOLD && Math.abs(dx) > Math.abs(dy)){
        dragging = true;
        el.classList.add('is-dragging');
        try{ canvas.setPointerCapture(e.pointerId); }catch(err){}
      }
      if(!dragging) return;
      var now = performance.now();
      var step = (e.clientX - press.lastX) * 0.012;
      yaw += step;
      yawVel = step / Math.max(0.008, (now - press.lastT) / 1000);
      yawVel = clamp(yawVel, -12, 12);
      pitchTarget = clamp(0.06 + dy * 0.002, PITCH_MIN, PITCH_MAX);
      press.lastX = e.clientX; press.lastT = now;
      lastInteract = st.t;
      wake();
    }
    function onUp(e){
      if(!press || e.pointerId !== press.id) return;
      var wasDrag = dragging;
      var moved = Math.hypot(e.clientX - press.x, e.clientY - press.y);
      press = null;
      endDrag();
      if(e.type === 'pointerup' && !wasDrag && moved < DRAG_THRESHOLD && hitCharacter(e.clientX, e.clientY)) greet();
    }
    function endDrag(){
      if(!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
      pitchTarget = 0.06;
      lastInteract = st.t;
      wake();
    }
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, {passive: true});
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    if(btn){
      btn.hidden = false;
      btn.addEventListener('click', greet);
    }

    // ---- lifecycle: only animate while on screen and the tab is visible ----
    var io = new IntersectionObserver(function(entries){
      visible = entries[0].isIntersecting;
      if(visible) wake();
    }, {rootMargin: '80px'});
    io.observe(el);
    var ro = new ResizeObserver(function(){ resize(); wake(); });
    ro.observe(el);
    function onVis(){ if(!document.hidden) wake(); }
    document.addEventListener('visibilitychange', onVis);
    function onMotionPref(e){ reduced = e.matches; wake(); }
    if(motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionPref);
    function onLost(e){ e.preventDefault(); self.destroy(); el.classList.remove('ac-ready'); if(btn) btn.hidden = true; }
    canvas.addEventListener('webglcontextlost', onLost);

    resize();
    el.classList.remove('ac-boot');
    el.classList.add('ac-ready');

    // optional production model: <div class="photo" data-model="models/character.glb">
    var modelUrl = el.getAttribute('data-model');
    if(modelUrl){
      setStatus('ac-loading');
      AC.loadGLTF(THREE, modelUrl, 'vendor/three/GLTFLoader.js', HEIGHT).then(function(c){
        if(destroyed){ c.dispose(); return; }
        setCharacter(c);
        setStatus(null);
        wake();
      }, function(err){
        console.warn('[about-character] model failed, keeping prototype:', err);
        setStatus('ac-model-failed');
        setTimeout(function(){ setStatus(null); }, 4000);
      });
    }
    function setStatus(k){
      if(!status) return;
      status.hidden = !k;
      if(k){
        status.setAttribute('data-i18n', k);
        var lang = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
        status.textContent = AC.i18n[k][lang];
      }
    }

    var destroyed = false;
    this.destroy = function(){
      if(destroyed) return;
      destroyed = true;
      if(rafId) cancelAnimationFrame(rafId);
      io.disconnect(); ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('visibilitychange', onVis);
      if(motionQuery.removeEventListener) motionQuery.removeEventListener('change', onMotionPref);
      if(btn) btn.removeEventListener('click', greet);
      character.dispose();
      shadow.geometry.dispose(); shadowMat.map.dispose(); shadowMat.dispose();
      renderer.dispose();
      if(canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }

  AC.init = function(){
    var el = document.getElementById('aboutCharacter');
    if(!el) return;
    if(!window.THREE || !AC.buildPrototype || !hasWebGL()){
      el.classList.remove('ac-boot'); // static about-photo.png stays as the fallback
      return;
    }
    try{
      AC.stage = new Stage(el);
    }catch(err){
      console.warn('[about-character] 3D init failed, using static photo:', err);
      el.classList.remove('ac-boot', 'ac-ready');
      var stray = el.querySelector('canvas');
      if(stray) stray.parentNode.removeChild(stray);
      return;
    }
    window.addEventListener('pagehide', function(e){ if(!e.persisted && AC.stage) AC.stage.destroy(); });
  };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', AC.init);
  else AC.init();
})();
