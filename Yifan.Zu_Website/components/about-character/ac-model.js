// Procedural PROTOTYPE of the About-section doll (see CLAUDE.md "About 3D 小人").
// Built from primitives at runtime: no mesh/rig assets ship with the site. It is a stand-in
// that follows the character sheet's proportions, palette and outfit, not a high-fidelity
// sculpt. Exposes the same adapter contract as ac-gltf.js:
//   { root, apply(state, dt), dispose(), waveDuration, kind }
// so about-character.js can drive either one with identical state.
(function(){
  var AC = window.AC = window.AC || {};

  AC.disposeTree = function(obj){
    obj.traverse(function(o){
      if(o.geometry) o.geometry.dispose();
      if(o.material){
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function(m){
          for(var k in m){ if(m[k] && m[k].isTexture) m[k].dispose(); }
          m.dispose();
        });
      }
    });
  };

  function canvasTex(THREE, size, draw, repeatU, repeatV, color){
    var c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatU || 1, repeatV || 1);
    if(color) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // vertical rib columns with chevron stitches, used as both colour and bump map
  function knitDraw(base, dark, light){
    return function(g, s){
      g.fillStyle = base; g.fillRect(0, 0, s, s);
      var cols = 4, rows = 8, cw = s / cols, rh = s / rows;
      g.lineWidth = cw * 0.22; g.lineCap = 'round';
      for(var i = 0; i < cols; i++){
        for(var j = 0; j < rows; j++){
          var x = i * cw + cw / 2, y = j * rh;
          g.strokeStyle = dark;
          g.beginPath(); g.moveTo(x - cw * 0.34, y + rh * 0.15); g.lineTo(x, y + rh * 0.85); g.lineTo(x + cw * 0.34, y + rh * 0.15); g.stroke();
          g.strokeStyle = light;
          g.beginPath(); g.moveTo(x - cw * 0.22, y + rh * 0.05); g.lineTo(x, y + rh * 0.6); g.lineTo(x + cw * 0.22, y + rh * 0.05); g.stroke();
        }
        g.fillStyle = dark; g.fillRect(i * cw, 0, cw * 0.05, s);
      }
    };
  }

  function stripeDraw(g, s){
    g.fillStyle = '#efe6d6'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#26201c';
    for(var k = -2; k < 4; k++){
      g.beginPath();
      g.moveTo(k * s / 2, 0); g.lineTo(k * s / 2 + s * 0.24, 0);
      g.lineTo(k * s / 2 + s * 0.24 + s, s); g.lineTo(k * s / 2 + s, s);
      g.closePath(); g.fill();
    }
  }

  function blushDraw(g, s){
    var grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, 'rgba(240,138,128,0.55)');
    grd.addColorStop(1, 'rgba(240,138,128,0)');
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
  }

  function materials(THREE){
    var std = function(color, rough, extra){
      var p = {color: color, roughness: rough, metalness: 0};
      for(var k in extra) p[k] = extra[k];
      return new THREE.MeshStandardMaterial(p);
    };
    var knit = canvasTex(THREE, 128, knitDraw('#d4c0a2', '#ad9677', '#e6d6bd'), 22, 9, true);
    var knitBump = canvasTex(THREE, 128, knitDraw('#808080', '#202020', '#ffffff'), 22, 9, false);
    var stripes = canvasTex(THREE, 64, stripeDraw, 18, 18, true);
    return {
      skin: std(0xf7ddcc, 0.6, {emissive: 0x3a1a10, emissiveIntensity: 0.12}),
      cheek: std(0xf6d6c6, 0.6, {emissive: 0x3a1a10, emissiveIntensity: 0.12}),
      hair: std(0x1b1715, 0.45, {side: THREE.DoubleSide}),
      hairHi: std(0xd8bd8e, 0.5, {side: THREE.DoubleSide}),
      shirt: std(0xf5f1ea, 0.85),
      vest: std(0xffffff, 0.95, {map: knit, bumpMap: knitBump, bumpScale: 0.35, side: THREE.DoubleSide}),
      tie: std(0xffffff, 0.7, {map: stripes}),
      pants: std(0xbea07a, 0.92),
      pocket: std(0xb39570, 0.92),
      boot: std(0x8c5a33, 0.88),
      sole: std(0x4a3222, 0.8),
      lace: std(0x5a3a22, 0.8),
      button: std(0x3b2b22, 0.5),
      bag: std(0x9c5a2a, 0.48),
      bagDark: std(0x7d4520, 0.55),
      gold: std(0xd2ad5c, 0.32, {metalness: 0.75}),
      silver: std(0xe4e4e8, 0.25, {metalness: 0.7}),
      sclera: new THREE.MeshBasicMaterial({color: 0xf6f0ea}),
      iris: std(0x4a3426, 0.3),
      pupil: new THREE.MeshBasicMaterial({color: 0x140d0a}),
      shine: new THREE.MeshBasicMaterial({color: 0xffffff}),
      lash: new THREE.MeshBasicMaterial({color: 0x1a1310}),
      lip: std(0xd9807a, 0.45),
      nose: std(0xf2c6b6, 0.6),
      freckle: new THREE.MeshBasicMaterial({color: 0xb47e66}),
      blush: new THREE.MeshBasicMaterial({map: canvasTex(THREE, 64, blushDraw, 1, 1, true), transparent: true, depthWrite: false})
    };
  }

  // Tapered, flattened tube along a curve. `out` is the direction the flat side faces
  // (away from the head), so locks lie against the skull instead of twisting randomly.
  function lockGeo(THREE, points, r0, r1, flat, out){
    var curve = new THREE.CatmullRomCurve3(points);
    var seg = 20, radial = 8, pos = [], idx = [];
    var T, B = new THREE.Vector3(), N = new THREE.Vector3(), p, v = new THREE.Vector3();
    for(var i = 0; i <= seg; i++){
      var u = i / seg;
      p = curve.getPointAt(u);
      T = curve.getTangentAt(u);
      B.crossVectors(T, out).normalize();
      N.crossVectors(B, T).normalize();
      var r = (r0 + (r1 - r0) * u) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 8)));
      for(var j = 0; j <= radial; j++){
        var a = j / radial * Math.PI * 2;
        v.copy(p).addScaledVector(B, Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
        pos.push(v.x, v.y, v.z);
      }
    }
    for(i = 0; i < seg; i++){
      for(j = 0; j < radial; j++){
        var a0 = i * (radial + 1) + j, b0 = a0 + radial + 1;
        idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // Lock geometry is authored in head-centre space; re-root it on a pivot at its first
  // point so the whole strand can swing from the scalp.
  function addLock(THREE, parent, points, r0, r1, flat, out, mat){
    var root = points[0].clone();
    var pivot = new THREE.Group();
    pivot.position.copy(root);
    var g = lockGeo(THREE, points, r0, r1, flat, out);
    g.translate(-root.x, -root.y, -root.z);
    pivot.add(new THREE.Mesh(g, mat));
    parent.add(pivot);
    return pivot;
  }

  AC.buildPrototype = function(THREE){
    // treat hex colours as sRGB
    // r147-r151: legacyMode = false enables proper sRGB handling
    // r152+: legacyMode removed, use ColorManagement.enabled = true instead
    if(THREE.ColorManagement) {
      if('legacyMode' in THREE.ColorManagement) {
        THREE.ColorManagement.legacyMode = false;
      } else {
        THREE.ColorManagement.enabled = true;
      }
    }
    var M = materials(THREE);
    var SPH = new THREE.SphereGeometry(1, 32, 24);
    var CYL = new THREE.CylinderGeometry(1, 1, 1, 28);
    var V = function(x, y, z){ return new THREE.Vector3(x, y, z); };

    function mesh(geo, mat, parent, pos, scale, rot){
      var m = new THREE.Mesh(geo, mat);
      if(pos) m.position.set(pos[0], pos[1], pos[2]);
      if(scale) m.scale.set(scale[0], scale[1], scale[2]);
      if(rot) m.rotation.set(rot[0], rot[1], rot[2]);
      parent.add(m);
      return m;
    }
    function ell(parent, mat, pos, r, rot){ return mesh(SPH, mat, parent, pos, r, rot); }
    function group(parent, pos){
      var g = new THREE.Group();
      if(pos) g.position.set(pos[0], pos[1], pos[2]);
      parent.add(g);
      return g;
    }
    function lathe(parent, mat, pts, zScale, phiStart, phiLength){
      var g = new THREE.LatheGeometry(pts.map(function(p){ return new THREE.Vector2(p[0], p[1]); }), 40, phiStart || 0, phiLength || Math.PI * 2);
      var m = new THREE.Mesh(g, mat);
      m.scale.z = zScale || 1;
      parent.add(m);
      return m;
    }
    function rrectShape(w, h, r){
      var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    function rbox(parent, mat, w, h, d, r, pos){
      var g = new THREE.ExtrudeGeometry(rrectShape(w, h, r), {depth: d, bevelEnabled: true, bevelThickness: Math.min(0.012, d / 3), bevelSize: Math.min(0.01, r / 2), bevelSegments: 3, curveSegments: 6});
      g.translate(0, 0, -d / 2);
      return mesh(g, mat, parent, pos);
    }

    // ---- hierarchy: root > body > hips(legs) > spine > chest > neck > head ----
    var root = new THREE.Group();
    root.name = 'AC_Prototype';
    var body = group(root);
    var hips = group(body, [0, 1.02, 0]);
    var spine = group(hips, [0, 0.04, 0]);
    var chest = group(spine);
    var neck = group(chest, [0, 0.6, 0]);
    var head = group(neck, [0, 0.04, 0]);
    var face = group(head, [0, 0.46, 0.02]); // head centre

    // ---- boots (planted on root, so idle weight shift doesn't slide the feet) ----
    [-1, 1].forEach(function(s){
      var b = group(root, [s * 0.14, 0, 0]);
      b.rotation.y = s * 0.1;
      mesh(new THREE.CylinderGeometry(0.1, 0.112, 0.2, 24), M.boot, b, [0, 0.18, 0]);
      ell(b, M.boot, [0, 0.09, 0.05], [0.112, 0.088, 0.168]);
      ell(b, M.boot, [0, 0.085, 0.13], [0.1, 0.072, 0.095]);
      mesh(CYL, M.sole, b, [0, 0.022, 0.05], [0.122, 0.044, 0.198]);
      for(var k = 0; k < 4; k++){
        mesh(new THREE.BoxGeometry(0.07, 0.009, 0.012), M.lace, b, [0, 0.12 + k * 0.035, 0.112 - k * 0.006], null, [0, 0, (k % 2 ? 1 : -1) * 0.35]);
      }
    });

    // ---- wide cargo trousers ----
    ell(hips, M.pants, [0, 0.02, 0], [0.275, 0.17, 0.205]);
    var legProfile = [[0.001, 0.02], [0.15, 0], [0.158, -0.15], [0.163, -0.35], [0.172, -0.52], [0.158, -0.6], [0.176, -0.67], [0.163, -0.74], [0.174, -0.79], [0.152, -0.82], [0.001, -0.82]];
    [-1, 1].forEach(function(s){
      var leg = group(hips, [s * 0.135, 0, 0]);
      lathe(leg, M.pants, legProfile, 0.95);
      ell(leg, M.pocket, [s * 0.163, -0.42, 0], [0.026, 0.085, 0.08]);
      ell(leg, M.pants, [s * 0.165, -0.345, 0], [0.03, 0.022, 0.085]);
    });

    // ---- shirt + knit vest ----
    lathe(chest, M.shirt, [[0.262, 0], [0.268, 0.05], [0.246, 0.2], [0.236, 0.4], [0.22, 0.52], [0.16, 0.6], [0.06, 0.64]], 0.72);
    lathe(chest, M.vest, [[0.272, 0.07], [0.258, 0.2], [0.248, 0.38], [0.244, 0.44]], 0.75);
    lathe(chest, M.vest, [[0.244, 0.43], [0.234, 0.5], [0.175, 0.585], [0.12, 0.615]], 0.75, 0.6, Math.PI * 2 - 1.2);
    [0.14, 0.26, 0.37].forEach(function(y, i){
      var r = [0.257, 0.25, 0.246][i] * 0.75;
      mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 16), M.button, chest, [0, y, r + 0.006], null, [Math.PI / 2, 0, 0]);
    });
    mesh(new THREE.TorusGeometry(0.082, 0.024, 10, 28), M.shirt, chest, [0, 0.615, 0.01], [1, 1, 0.95], [Math.PI / 2 - 0.15, 0, 0]);
    [-1, 1].forEach(function(s){
      ell(chest, M.shirt, [s * 0.068, 0.595, 0.12], [0.085, 0.032, 0.05], [0.25, 0, s * 0.62]);
    });
    ell(chest, M.tie, [0, 0.585, 0.14], [0.034, 0.034, 0.024]);
    var tieShape = new THREE.Shape();
    tieShape.moveTo(-0.026, 0); tieShape.lineTo(0.026, 0); tieShape.lineTo(0.044, -0.17); tieShape.lineTo(0, -0.205); tieShape.lineTo(-0.044, -0.17); tieShape.closePath();
    var tie = mesh(new THREE.ExtrudeGeometry(tieShape, {depth: 0.01, bevelEnabled: false}), M.tie, chest, [0, 0.57, 0.158]);
    tie.rotation.x = -0.09;

    // ---- arms: shoulder > elbow > wrist; left forearm carries the bag ----
    function arm(s){
      var shoulder = group(chest, [s * 0.305, 0.5, 0]);
      ell(shoulder, M.shirt, [0, -0.01, 0], [0.088, 0.088, 0.088]);
      mesh(new THREE.CapsuleGeometry(0.074, 0.2, 6, 16), M.shirt, shoulder, [0, -0.15, 0]);
      var elbow = group(shoulder, [0, -0.3, 0]);
      ell(elbow, M.shirt, [0, 0, 0], [0.072, 0.072, 0.072]);
      mesh(new THREE.CylinderGeometry(0.074, 0.068, 0.07, 20), M.shirt, elbow, [0, -0.04, 0]);
      mesh(new THREE.TorusGeometry(0.068, 0.02, 10, 24), M.shirt, elbow, [0, -0.085, 0], null, [Math.PI / 2, 0, 0]);
      mesh(new THREE.CapsuleGeometry(0.05, 0.1, 6, 14), M.skin, elbow, [0, -0.16, 0]);
      var wrist = group(elbow, [0, -0.235, 0]);
      ell(wrist, M.skin, [0, -0.05, 0.005], [0.054, 0.068, 0.04]);
      ell(wrist, M.skin, [-s * 0.04, -0.03, 0.02], [0.02, 0.035, 0.02], [0, 0, s * 0.4]);
      return {shoulder: shoulder, elbow: elbow, wrist: wrist};
    }
    var armL = arm(1), armR = arm(-1);

    // ---- caramel two-pocket handbag (from the first reference image) ----
    // bagPivot hangs in the left elbow crook; apply() keeps it gravity-aligned.
    var bagPivot = group(armL.elbow, [0, -0.06, 0.0]);
    var bagSwing = group(bagPivot);
    var bag = group(bagSwing, [0, -0.25, 0]);
    bag.scale.setScalar(1.2);
    rbox(bag, M.bag, 0.27, 0.19, 0.1, 0.045);
    mesh(new THREE.BoxGeometry(0.22, 0.008, 0.06), M.bagDark, bag, [0, 0.106, 0]);
    [-1, 1].forEach(function(s){
      rbox(bag, M.bag, 0.105, 0.085, 0.018, 0.022, [s * 0.064, -0.04, 0.064]);
      rbox(bag, M.bagDark, 0.112, 0.04, 0.012, 0.018, [s * 0.064, 0.006, 0.076]);
      mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 14), M.gold, bag, [s * 0.064, -0.006, 0.086], null, [Math.PI / 2, 0, 0]);
      // gold D-rings at the top corners
      mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 16), M.gold, bag, [s * 0.088, 0.118, 0]);
    });
    [-0.028, 0.028].forEach(function(z){
      mesh(new THREE.TorusGeometry(0.088, 0.011, 8, 28, Math.PI), M.bag, bag, [0, 0.118, z]);
    });

    // ---- neck + head ----
    mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 18), M.skin, neck, [0, 0.03, 0]);
    ell(face, M.skin, [0, 0, 0], [0.46, 0.44, 0.42]);
    [-1, 1].forEach(function(s){
      ell(face, M.cheek, [s * 0.17, -0.16, 0.17], [0.2, 0.16, 0.2]);
      ell(face, M.skin, [s * 0.43, -0.07, 0.1], [0.045, 0.07, 0.035]);
      mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 20), M.silver, face, [s * 0.44, -0.165, 0.115], null, [0, s * 1.2, 0]);
      var bl = mesh(new THREE.CircleGeometry(0.075, 24), M.blush, face, [s * 0.25, -0.12, 0.386], null, [0, s * 0.45, 0]);
      bl.renderOrder = 2;
      [[0.2, -0.07], [0.235, -0.085], [0.265, -0.07]].forEach(function(f){
        ell(face, M.freckle, [s * f[0], f[1], 0.392 - (f[0] - 0.2) * 0.45], [0.0055, 0.0055, 0.003], [0, s * 0.45, 0]);
      });
    });
    ell(face, M.nose, [0, -0.12, 0.4], [0.024, 0.02, 0.022]);
    var mouthPout = ell(face, M.lip, [0, -0.232, 0.352], [0.036, 0.017, 0.014]);
    var mouthSmile = mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 20, Math.PI), M.lip, face, [0, -0.215, 0.355], null, [0, 0, Math.PI]);
    mouthSmile.visible = false;

    // eyes: lid group (sclera + gaze-driven iris) squashes vertically for blinks
    function eye(s){
      var e = group(face, [s * 0.165, -0.01, 0.372]);
      e.rotation.y = s * 0.38;
      var lid = group(e);
      ell(lid, M.sclera, [0, 0, 0], [0.098, 0.106, 0.028]);
      var iris = group(lid, [0, -0.005, 0.012]);
      ell(iris, M.iris, [0, 0, 0], [0.078, 0.088, 0.022]);
      ell(iris, M.pupil, [0, -0.004, 0.012], [0.042, 0.05, 0.014]);
      ell(iris, M.shine, [s * 0.028, 0.035, 0.026], [0.02, 0.022, 0.008]);
      ell(iris, M.shine, [-s * 0.025, -0.038, 0.026], [0.01, 0.01, 0.005]);
      var lash = mesh(new THREE.TorusGeometry(0.1, 0.011, 6, 24, Math.PI), M.lash, lid, [0, 0, 0.012], [1, 1.02, 0.6]);
      mesh(new THREE.ConeGeometry(0.012, 0.05, 8), M.lash, lid, [s * 0.105, 0.03, 0.012], null, [0, 0, -s * 1.0]);
      var happy = mesh(new THREE.TorusGeometry(0.07, 0.011, 6, 20, Math.PI), M.lash, e, [0, -0.02, 0.02], [1, 0.8, 0.6]);
      happy.visible = false;
      return {group: e, lid: lid, iris: iris, lash: lash, happy: happy};
    }
    var eyeL = eye(1), eyeR = eye(-1);

    // ---- hair: crown cap + back/side mass + wavy locks + bangs ----
    var cap = mesh(new THREE.SphereGeometry(0.515, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.hair, face, [0, 0.015, -0.02], [1.02, 1, 0.95]);
    cap.rotation.x = -0.3;
    mesh(new THREE.SphereGeometry(0.53, 40, 24, 2.87, Math.PI * 2 - 2.6, 0, Math.PI * 0.72), M.hair, face, [0, 0.01, -0.03], [1.04, 1.04, 1]);

    var tips = [];
    function longLock(psiDeg, rOff, len, r0, phase, mat){
      var psi = psiDeg * Math.PI / 180;
      var dir = V(Math.sin(psi), 0, -Math.cos(psi));
      var side = V(Math.cos(psi), 0, Math.sin(psi));
      var front = Math.abs(psiDeg) > 95;
      var pts = [];
      for(var i = 0; i <= 6; i++){
        var t = i / 6;
        var R = 0.47 + rOff + 0.11 * Math.sin(Math.min(t * 1.6, 1) * Math.PI / 2) - 0.03 * t + (front ? 0.03 * t : 0);
        var p = dir.clone().multiplyScalar(R + 0.022 * Math.sin(t * 6.3 + phase));
        p.addScaledVector(side, 0.032 * Math.sin(t * 9.4 + phase) * t);
        p.y = 0.05 - len * t;
        pts.push(p);
      }
      var pv = addLock(THREE, face, pts, r0, 0.03, 0.5, dir, mat);
      pv.userData.phase = phase;
      pv.userData.side = Math.sign(psiDeg) || 1;
      tips.push(pv);
    }
    var outer = 18;
    for(var h = 0; h < outer; h++){
      var psiO = -120 + h * 240 / (outer - 1);
      var hiO = Math.abs(psiO) > 98 && Math.abs(psiO) < 115;
      longLock(psiO, 0, 0.92 + 0.06 * Math.sin(h * 1.7), 0.088, h * 1.31, hiO ? M.hairHi : M.hair);
    }
    for(h = 0; h < outer - 1; h++){
      var psiI = -113 + h * 226 / (outer - 2);
      longLock(psiI, -0.05, 0.84 + 0.05 * Math.cos(h * 2.1), 0.08, h * 0.97 + 0.5, Math.abs(Math.abs(psiI) - 104) < 8 ? M.hairHi : M.hair);
    }

    // bangs follow the face ellipsoid (slightly inflated) from the crown to the brow line
    function faceZ(x, y, m){
      return (0.43 + m) * Math.sqrt(Math.max(0.03, 1 - Math.pow(x / 0.47, 2) - Math.pow(y / 0.45, 2)));
    }
    [-0.3, -0.225, -0.15, -0.075, 0, 0.075, 0.15, 0.225, 0.3].forEach(function(x0, i){
      var tipY = 0.1 + 0.025 * Math.sin(i * 2.3);
      var pts = [
        V(x0 * 0.6, 0.42, 0.05),
        V(x0 * 0.95, 0.33, faceZ(x0 * 0.95, 0.33, 0.04)),
        V(x0, 0.22, faceZ(x0, 0.22, 0.045)),
        V(x0 * 1.03, tipY, faceZ(x0 * 1.03, tipY, 0.035))
      ];
      addLock(THREE, face, pts, 0.075, 0.03, 0.42, V(x0 * 0.8, 0.3, 1).normalize(), M.hair);
    });
    [-1, 1].forEach(function(s){
      var x0 = s * 0.37;
      var pts = [V(x0 * 0.7, 0.36, 0.1), V(x0, 0.2, faceZ(x0, 0.2, 0.06)), V(x0 * 1.04, 0.0, faceZ(x0 * 1.04, 0.0, 0.06)), V(x0 * 1.06, -0.2, faceZ(x0 * 1.06, -0.2, 0.06))];
      var pv = addLock(THREE, face, pts, 0.07, 0.03, 0.45, V(s, 0.1, 0.8).normalize(), M.hair);
      pv.userData.phase = s * 2; pv.userData.side = s;
      tips.push(pv);
    });

    var lerp = function(a, b, k){ return a + (b - a) * k; };
    var qElbow = new THREE.Quaternion(), qRoot = new THREE.Quaternion();

    // state: see about-character.js frame(); everything here is pose, no timing logic
    function apply(st){
      var m = st.motion, w = st.wave, t = st.t;
      var br = Math.sin(t * Math.PI * 2 / 3.6) * m;
      var sh = Math.sin(t * Math.PI * 2 / 7) * m;

      body.position.y = -0.004 * Math.abs(sh);
      hips.position.x = 0.012 * sh;
      hips.rotation.z = 0.02 * sh;
      spine.rotation.z = -0.03 * sh - 0.05 * w;
      chest.scale.set(1 + 0.008 * br, 1 + 0.012 * br, 1 + 0.01 * br);

      neck.rotation.set(st.headPitch * 0.3, st.headYaw * 0.35, 0);
      head.rotation.set(
        st.headPitch * 0.7 + 0.015 * Math.sin(t * 0.9) * m,
        st.headYaw * 0.65,
        0.025 * Math.sin(t * 0.7) * m + 0.1 * w
      );

      armL.shoulder.rotation.set(-0.05, 0, 0.36 + 0.015 * br);
      armL.elbow.rotation.set(-0.75, 0, -0.1);
      armR.shoulder.rotation.set(lerp(0, -0.25, w), 0, lerp(-0.13 - 0.015 * br, -2.3, w));
      armR.elbow.rotation.set(lerp(-0.15, -0.2, w), 0, w * (-0.75 + 0.38 * Math.sin(st.wavePhase)));
      armR.wrist.rotation.set(0, 0, w * 0.2 * Math.sin(st.wavePhase + 0.6));
      armL.shoulder.position.y = armR.shoulder.position.y = 0.5 + 0.006 * br;

      [eyeL, eyeR].forEach(function(e){
        var happy = st.smile > 0.5;
        e.lid.visible = !happy;
        e.happy.visible = happy;
        e.lid.scale.y = 1 - 0.9 * st.blink;
        e.iris.position.set(st.eyeX * 0.018, st.eyeY * 0.014 - 0.005, 0.012);
      });
      mouthPout.visible = st.smile <= 0.5;
      mouthSmile.visible = st.smile > 0.5;

      tips.forEach(function(p){
        var ph = p.userData.phase;
        p.rotation.z = p.userData.side * 0.02 * Math.sin(t * 1.3 + ph) * m;
        p.rotation.x = 0.015 * Math.sin(t * 1.1 + ph) * m + 0.02 * w * Math.sin(st.wavePhase + ph);
      });

      // keep the bag hanging straight down whatever the elbow/drag rotation is
      root.updateMatrixWorld(true);
      armL.elbow.getWorldQuaternion(qElbow);
      root.getWorldQuaternion(qRoot);
      bagPivot.quaternion.copy(qElbow.invert().multiply(qRoot));
      bagSwing.rotation.set(0.03 * Math.sin(t * 1.2) * m, -0.2, 0.05 * Math.sin(t * 1.6) * m + 0.04 * br);
    }

    return {
      kind: 'prototype',
      root: root,
      apply: apply,
      waveDuration: 2.2,
      dispose: function(){ AC.disposeTree(root); }
    };
  };
})();
