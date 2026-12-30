"use strict";
(function () {
  var canvas = document.getElementById("hero3d");
  if (!canvas || typeof THREE === "undefined") return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = window.innerWidth < 760;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !mobile });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060a, 0.045);
  var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  scene.add(new THREE.AmbientLight(0x8899ff, 0.55));
  var key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(5, 6, 8); scene.add(key);
  var rimG = new THREE.PointLight(0x34d399, 2.2, 30); rimG.position.set(-7, -3, 4); scene.add(rimG);
  var rimI = new THREE.PointLight(0x6366f1, 2.6, 30); rimI.position.set(7, 4, 3); scene.add(rimI);
  var rimP = new THREE.PointLight(0xa855f7, 1.6, 30); rimP.position.set(0, -6, 5); scene.add(rimP);

  var group = new THREE.Group(); scene.add(group);

  // Iridescent torus knot — the hero jewel
  var knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.55, 0.46, mobile ? 140 : 220, mobile ? 20 : 32),
    new THREE.MeshPhysicalMaterial({
      color: 0x4f46e5, metalness: 0.85, roughness: 0.16,
      clearcoat: 1, clearcoatRoughness: 0.12,
      emissive: 0x1e1b4b, emissiveIntensity: 0.55
    })
  );
  group.add(knot);

  // Wireframe shell counter-rotating
  var shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.85, 1),
    new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.16 })
  );
  group.add(shell);

  // Orbit rings
  var rings = [];
  [[3.4, 0x34d399, 0.5], [3.9, 0xa855f7, 0.32]].forEach(function (r, i) {
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(r[0], 0.016, 8, 140),
      new THREE.MeshBasicMaterial({ color: r[1], transparent: true, opacity: r[2] })
    );
    ring.rotation.x = 1.15 + i * 0.5; ring.rotation.y = i * 0.7;
    group.add(ring); rings.push(ring);
  });

  // Floating shards
  var shards = [];
  var shardGeo = new THREE.OctahedronGeometry(0.16, 0);
  var shardMats = [0x34d399, 0x818cf8, 0xc084fc].map(function (c) {
    return new THREE.MeshStandardMaterial({ color: c, metalness: 0.7, roughness: 0.25, emissive: c, emissiveIntensity: 0.35 });
  });
  for (var i = 0; i < (mobile ? 10 : 18); i++) {
    var s = new THREE.Mesh(shardGeo, shardMats[i % 3]);
    var a = (i / 18) * Math.PI * 2;
    s.position.set(Math.cos(a) * (3.6 + Math.random()), Math.sin(a) * 2.4 + (Math.random() - 0.5), (Math.random() - 0.5) * 3);
    s.userData = { a: a, r: 3.6 + Math.random() * 1.2, sp: 0.12 + Math.random() * 0.2, ph: Math.random() * 6.28 };
    group.add(s); shards.push(s);
  }

  // Particle field
  var count = mobile ? 420 : 1100;
  var pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  var palette = [[0.51, 0.55, 0.97], [0.2, 0.83, 0.6], [0.75, 0.52, 0.99], [1, 1, 1]];
  for (var j = 0; j < count; j++) {
    pos[j * 3] = (Math.random() - 0.5) * 26;
    pos[j * 3 + 1] = (Math.random() - 0.5) * 15;
    pos[j * 3 + 2] = (Math.random() - 0.5) * 9 - 2;
    var c = palette[j % 4];
    col[j * 3] = c[0]; col[j * 3 + 1] = c[1]; col[j * 3 + 2] = c[2];
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  var points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.055, vertexColors: true, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  scene.add(points);

  function layout() {
    var hero = canvas.parentElement;
    var w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    // RTL: copy sits right, jewel sits left on desktop; centered behind on mobile
    if (w > 900) { group.position.set(-4.3, -0.2, -0.5); group.scale.setScalar(0.88); }
    else { group.position.set(-0.6, 2.4, -4.2); group.scale.setScalar(0.72); }
    if (reduced) renderer.render(scene, camera);
  }
  layout();
  window.addEventListener("resize", layout);

  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener("pointermove", function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  var visible = true, raf = 0;
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }, { threshold: 0.02 })
    .observe(canvas.parentElement);
  document.addEventListener("visibilitychange", start);

  var accentColors={indigo:[0x6366f1,0xa855f7,0x4f46e5],green:[0x10b981,0x34d399,0x059669],orange:[0xf97316,0xf59e0b,0xea580c]};
  addEventListener("accent",function(e){var c=accentColors[e.detail];if(!c)return;
    rimI.color.setHex(c[0]);rimP.color.setHex(c[1]);knot.material.color.setHex(c[2]);});
  var scrollP=0;
  addEventListener("scroll",function(){scrollP=Math.min(window.scrollY/900,1)},{passive:true});
  var clock = new THREE.Clock();
  function frame() {
    raf = 0;
    if (!visible || document.hidden) return;
    raf = requestAnimationFrame(frame);
    var t = clock.getElapsedTime();
    mx += (tx - mx) * 0.045; my += (ty - my) * 0.045;
    knot.rotation.x = t * 0.22 + my * 0.5;
    knot.rotation.y = t * 0.3 + mx * 0.7;
    knot.position.y = Math.sin(t * 0.9) * 0.16;
    shell.rotation.y = -t * 0.07; shell.rotation.x = t * 0.045;
    rings[0].rotation.z = t * 0.25; rings[1].rotation.z = -t * 0.18;
    shards.forEach(function (s) {
      var u = s.userData, a = u.a + t * u.sp;
      s.position.x = Math.cos(a) * u.r;
      s.position.y = Math.sin(a) * 2.3 + Math.sin(t * 1.4 + u.ph) * 0.22;
      s.rotation.x = t * 1.2 + u.ph; s.rotation.y = t * 0.9;
    });
    points.rotation.y = t * 0.016 + mx * 0.05;
    camera.position.x = mx * 0.7; camera.position.y = -my * 0.45 + scrollP*1.6; camera.position.z = 11 - scrollP*2.6;
    knot.material.emissiveIntensity = 0.45 + Math.sin(t*1.6)*0.22;
    group.rotation.y = scrollP*0.9;
    camera.lookAt(group.position.x * 0.55, 0, 0);
    rimG.position.x = -7 + Math.sin(t * 0.6) * 2.5;
    rimI.position.y = 4 + Math.cos(t * 0.5) * 2;
    renderer.render(scene, camera);
  }
  function start() { if (reduced || raf) return; raf = requestAnimationFrame(frame); }
  if (reduced) { renderer.render(scene, camera); }
  else start();
})();
