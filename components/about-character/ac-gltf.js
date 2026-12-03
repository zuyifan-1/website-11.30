// GLB/glTF adapter for the About-section character. Same contract as AC.buildPrototype()
// ({root, apply(state, dt), dispose(), waveDuration, kind}), so about-character.js swaps
// assets without touching interaction/animation timing.
//
// Expected asset (see CLAUDE.md "About 3D 小人 / 正式模型"):
//   - clips named "Idle" (loop) and "Wave" (one-shot); matched case-insensitively
//   - a head bone matching /head/i, optional eye bones matching /eye/i
//   - optional morph targets matching /blink/i and /smile|happy/i
// GLTFLoader (vendor/three/GLTFLoader.js, classic build) is injected on demand, only when
// the stage has a data-model attribute. Loading over file:// is blocked by browsers, so
// a real model needs the page served over http (npm run dev / any static server).
(function(){
  var AC = window.AC = window.AC || {};

  function loadScript(src){
    return new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function(){ reject(new Error('Failed to load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function findClip(clips, re){
    for(var i = 0; i < clips.length; i++){ if(re.test(clips[i].name)) return clips[i]; }
    return null;
  }

  AC.loadGLTF = function(THREE, url, loaderSrc, targetHeight){
    var ready = THREE.GLTFLoader ? Promise.resolve() : loadScript(loaderSrc);
    return ready.then(function(){
      return new Promise(function(resolve, reject){
        new THREE.GLTFLoader().load(url, resolve, undefined, reject);
      });
    }).then(function(gltf){
      var model = gltf.scene;
      // normalise: feet on y=0, centred, same height as the prototype so framing holds
      var box = new THREE.Box3().setFromObject(model);
      var size = box.getSize(new THREE.Vector3());
      var k = targetHeight / (size.y || 1);
      model.scale.multiplyScalar(k);
      box.setFromObject(model);
      var c = box.getCenter(new THREE.Vector3());
      model.position.x -= c.x; model.position.z -= c.z; model.position.y -= box.min.y;
      var root = new THREE.Group();
      root.name = 'AC_GLTF';
      root.add(model);

      var head = null, eyes = [], blinkT = [], smileT = [];
      model.traverse(function(o){
        if(o.isBone || o.type === 'Object3D'){
          if(!head && /head$/i.test(o.name)) head = o;
          if(/eye/i.test(o.name)) eyes.push(o);
        }
        if(o.isMesh && o.morphTargetDictionary){
          for(var key in o.morphTargetDictionary){
            var ref = {mesh: o, i: o.morphTargetDictionary[key]};
            if(/blink/i.test(key)) blinkT.push(ref);
            if(/smile|happy/i.test(key)) smileT.push(ref);
          }
        }
      });

      var mixer = new THREE.AnimationMixer(model);
      var idleClip = findClip(gltf.animations, /idle/i);
      var waveClip = findClip(gltf.animations, /wave|hello|greet/i);
      var idle = idleClip ? mixer.clipAction(idleClip) : null;
      var wave = waveClip ? mixer.clipAction(waveClip) : null;
      if(idle) idle.play();
      if(wave){ wave.setLoop(THREE.LoopOnce, 1); wave.clampWhenFinished = true; wave.play(); wave.setEffectiveWeight(0); }

      var qOff = new THREE.Quaternion(), eOff = new THREE.Euler();
      return {
        kind: 'gltf',
        root: root,
        waveDuration: waveClip ? waveClip.duration : 2.2,
        apply: function(st, dt){
          if(idle) idle.setEffectiveTimeScale(st.motion > 0 ? 1 : 0).setEffectiveWeight(1 - st.wave);
          if(wave){ wave.setEffectiveWeight(st.wave); wave.time = Math.min(st.waveTime, waveClip.duration); }
          mixer.update(dt);
          // head/eye follow is layered on top of whatever pose the clips produced
          if(head){ head.quaternion.multiply(qOff.setFromEuler(eOff.set(st.headPitch, st.headYaw, 0))); }
          eyes.forEach(function(e){ e.quaternion.multiply(qOff.setFromEuler(eOff.set(-st.eyeY * 0.2, st.eyeX * 0.3, 0))); });
          blinkT.forEach(function(r){ r.mesh.morphTargetInfluences[r.i] = st.blink; });
          smileT.forEach(function(r){ r.mesh.morphTargetInfluences[r.i] = st.smile; });
        },
        dispose: function(){
          mixer.stopAllAction();
          mixer.uncacheRoot(model);
          AC.disposeTree(root);
        }
      };
    });
  };
})();
