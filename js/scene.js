/* ==========================================================================
   RAI HQ V20 · 3D Campus Engine (Three.js r128)
   Damped smooth camera transitions, real-time FPS telemetry, raycast picking.
   ========================================================================== */

window.RAI_SCENE = (() => {
  'use strict';

  const { DEPTS, FLOOR_META, agents } = window.RAI_DATA;
  const floorBase = { 1: 0.35, 2: 4.65, 3: 8.95, 4: 13.25, 5: 17.55 };

  let sceneReady = false;
  let paused = false;
  let showLabels = false;
  let showFlows = true;
  let autoRotate = false;
  let isolateFloor = false;
  let selectedFloor = 4;
  let selectedAgent = 'CORE-01';

  let raf = 0;
  let viewActive = true;
  let canvasEl = null;
  let lastW = 0;
  let lastH = 0;
  let resizeRaf = 0;
  let renderer = null;
  const _tmpVec = new THREE.Vector3();
  const _tmpTan = new THREE.Vector3();
  let scene = null;
  let camera = null;
  let controls = null;
  let clock = null;
  let raycaster = null;
  let mouse = null;
  let pmrem = null;

  let liftCar = null;
  let liftTargetY = 10.6;
  let ambientParticles = null;
  let roofCrystal = null;
  let gyroRing1 = null;
  let gyroRing2 = null;
  let coreHolo = null;
  let skyDome = null;
  let sunLight = null;
  let hemiLight = null;
  let atmosphereMode = 'night';
  let isOrbiting = false;
  const dcFans = [];
  const dcBlinkers = [];
  const dcPackets = [];
  const floorGroups = {};
  const agent3D = {};
  const pickMeshes = [];
  const commPackets = [];
  const commLines = [];
  const materials = {};
  const screenTexCache = {};
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Smooth camera flight state
  const camGoal = {
    active: false,
    pos: new THREE.Vector3(31, 23, 39),
    target: new THREE.Vector3(0, 8.3, 0)
  };

  // Real FPS telemetry & orbit/animation throttling
  let fpsFrames = 0;
  let fpsLast = performance.now();
  let lastOrbitAt = 0;
  let simTick = 0;
  let lastRenderMs = 0;
  let lastSimMs = 0;
  const matCache = new Map();
  const avatarRingGeo = new THREE.TorusGeometry(0.43, 0.024, 6, 28);
  const avatarSelGeo = new THREE.TorusGeometry(0.55, 0.02, 5, 32);
  const avatarMarkerGeo = new THREE.SphereGeometry(0.075, 8, 6);

  let callbacks = {
    onSelectAgent: () => {},
    onStatus: () => {},
    onFps: () => {},
    onMovingCount: () => {}
  };

  function statusColor(a) {
    if (a.state === 'RUNNING') return '#5fd19f';
    if (a.state === 'WAITING_APPROVAL') return '#eeaa6b';
    if (a.moving) return '#7cb9f0';
    return '#758399';
  }

  function mat(color, roughness = 0.7, metalness = 0.05, extra = {}) {
    const em = extra.emissive ? (extra.emissive.isColor ? extra.emissive.getHexString() : String(extra.emissive)) : '';
    const key = `${color}|${em}|${extra.emissiveIntensity || 0}|${extra.side || 0}|${extra.transparent ? 1 : 0}|${extra.opacity ?? 1}`;
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, ...extra });
      matCache.set(key, m);
    }
    return m;
  }

  function batchStaticGroup(root) {
    root.updateMatrixWorld(true);
    const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const relMat = new THREE.Matrix4();
    const buckets = new Map();
    const toRemove = [];

    root.traverse(obj => {
      if (!obj.isMesh || obj.isSkinnedMesh || obj.isInstancedMesh) return;
      if (obj.userData.dynamic || obj.userData.noBatch) return;
      let p = obj.parent;
      while (p && p !== root) {
        if (p.userData.dynamic || p.userData.noBatch) return;
        p = p.parent;
      }
      const m = obj.material;
      if (!m || Array.isArray(m) || (m.transparent && m !== materials.glass)) return;
      if (!obj.geometry?.attributes?.position) return;
      let list = buckets.get(m.uuid);
      if (!list) {
        list = { material: m, meshes: [] };
        buckets.set(m.uuid, list);
      }
      list.meshes.push(obj);
    });

    buckets.forEach(({ material, meshes }) => {
      if (meshes.length < 2) return;
      const parts = [];
      let totalVerts = 0;
      for (const mesh of meshes) {
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        relMat.multiplyMatrices(rootInv, mesh.matrixWorld);
        g.applyMatrix4(relMat);
        const pos = g.attributes.position;
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) {
          g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2));
        }
        parts.push(g);
        totalVerts += pos.count;
        toRemove.push(mesh);
      }
      const posArr = new Float32Array(totalVerts * 3);
      const normArr = new Float32Array(totalVerts * 3);
      const uvArr = new Float32Array(totalVerts * 2);
      let vOffset = 0;
      for (const g of parts) {
        const p = g.attributes.position;
        const n = g.attributes.normal;
        const u = g.attributes.uv;
        posArr.set(p.array, vOffset * 3);
        normArr.set(n.array, vOffset * 3);
        uvArr.set(u.array, vOffset * 2);
        vOffset += p.count;
        g.dispose();
      }
      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
      merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
      const batched = new THREE.Mesh(merged, material);
      batched.userData.noBatch = true;
      batched.matrixAutoUpdate = false;
      batched.updateMatrix();
      root.add(batched);
    });

    for (const mesh of toRemove) {
      if (mesh.parent) mesh.parent.remove(mesh);
    }
  }

  function box(parent, w, h, d, material, x, y, z, cast = false, receive = true) {
    const m = new THREE.Mesh(unitBoxGeo, material);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  function cyl(parent, rt, rb, h, segments, material, x, y, z, cast = false) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function sphere(parent, r, material, x, y, z, scale = [1, 1, 1], segments = 12) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, segments, Math.max(6, segments >> 1)), material);
    m.position.set(x, y, z);
    m.scale.set(...scale);
    m.castShadow = false;
    m.receiveShadow = false;
    parent.add(m);
    return m;
  }

  function canvasTexture(draw, w = 512, h = 256) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function makeForestGroundTexture() {
    return canvasTexture((g, w, h) => {
      g.fillStyle = '#0d261b';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        const shade = i % 3 === 0 ? '28,74,52' : i % 3 === 1 ? '18,52,37' : '11,30,22';
        g.fillStyle = `rgba(${shade},${0.25 + (i % 5) * 0.1})`;
        g.fillRect((i * 73) % w, (i * 137) % h, 2 + (i % 3), 2 + (i % 4));
      }
    }, 256, 256);
  }

  function makeConcreteTexture() {
    return canvasTexture((g, w, h) => {
      g.fillStyle = '#8c9297';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '20,26,32'},${Math.random() * 0.085})`;
        g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }
      g.strokeStyle = 'rgba(255,255,255,.055)';
      g.lineWidth = 1;
      for (let y = 0; y < h; y += 64) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      }
    }, 512, 512);
  }

  function makeWoodTexture() {
    return canvasTexture((g, w, h) => {
      g.fillStyle = '#71543d';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        g.strokeStyle = `rgba(${i % 3 === 0 ? '230,190,140' : '20,12,8'},${0.04 + Math.random() * 0.12})`;
        g.lineWidth = 0.5 + Math.random() * 2;
        g.beginPath();
        const y = Math.random() * h;
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y - 8, w * 0.7, y + 9, w, y + Math.random() * 5);
        g.stroke();
      }
    }, 512, 256);
  }

  function makeScreenTexture(code, color) {
    const key = code + '|' + color;
    if (screenTexCache[key]) return screenTexCache[key];
    const tex = canvasTexture((g, w, h) => {
      g.fillStyle = '#101a28';
      g.fillRect(0, 0, w, h);
      g.fillStyle = color;
      g.fillRect(0, 0, w, 7);
      g.fillStyle = '#dbe5ef';
      g.font = '700 23px Manrope, sans-serif';
      g.fillText(code + ' / WORKSPACE', 22, 42);
      g.fillStyle = '#74869d';
      g.font = '13px monospace';
      g.fillText('OPERATIONS MONITOR', 22, 64);
      g.strokeStyle = 'rgba(255,255,255,.12)';
      g.lineWidth = 1;
      for (let y = 88; y < 230; y += 32) {
        g.beginPath(); g.moveTo(20, y); g.lineTo(490, y); g.stroke();
      }
      g.strokeStyle = color;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(28, 190); g.lineTo(112, 160); g.lineTo(184, 174);
      g.lineTo(270, 120); g.lineTo(355, 142); g.lineTo(470, 98);
      g.stroke();
    }, 512, 256);
    screenTexCache[key] = tex;
    return tex;
  }

  function makeRoomSign(code, title, color) {
    const tex = canvasTexture((g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(11,18,29,.96)';
      g.fillRect(0, 0, w, h);
      g.fillStyle = color;
      g.fillRect(0, 0, 9, h);
      g.fillStyle = '#f0f3f7';
      g.font = '700 32px Manrope, sans-serif';
      g.fillText(title.toUpperCase(), 28, 54);
      g.fillStyle = '#91a0b3';
      g.font = '15px monospace';
      g.fillText(code + '  /  DEPARTMENT', 28, 84);
      g.fillStyle = color;
      g.globalAlpha = 0.5;
      g.fillRect(28, 104, 130, 3);
      g.globalAlpha = 1;
    }, 512, 128);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 0.88),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    m.position.set(0, 2.72, -6.82);
    return m;
  }

  const treeTrunkGeo = new THREE.CylinderGeometry(0.11, 0.22, 1.85, 7);
  const treeBranchGeo = new THREE.CylinderGeometry(0.05, 0.09, 1.0, 6);
  const treeCrownGeo = new THREE.DodecahedronGeometry(0.85, 1);
  const cypressGeo = new THREE.ConeGeometry(0.75, 2.8, 7);
  const trunkMat = new THREE.MeshLambertMaterial({ color: '#5c4332' });
  const rockMat = new THREE.MeshLambertMaterial({ color: '#2c3540' });
  const leafMats = [
    new THREE.MeshLambertMaterial({ color: '#1b5a44' }),
    new THREE.MeshLambertMaterial({ color: '#267556' }),
    new THREE.MeshLambertMaterial({ color: '#348e68' }),
    new THREE.MeshLambertMaterial({ color: '#144434' })
  ];

  function addTree(parent, x, z, scale = 1, y = -0.88) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);

    const trunk = new THREE.Mesh(treeTrunkGeo, trunkMat);
    trunk.position.y = 0.92;
    g.add(trunk);

    for (const [bx, bz, rz] of [[-0.22, 0.08, 0.52], [0.24, -0.1, -0.48]]) {
      const br = new THREE.Mesh(treeBranchGeo, trunkMat);
      br.position.set(bx, 1.55, bz);
      br.rotation.z = rz;
      g.add(br);
    }

    const clusters = [
      [0, 2.45, 0, 1.15, 0.92, 1.15, 0],
      [-0.68, 2.05, 0.25, 0.85, 0.78, 0.85, 1],
      [0.68, 2.1, -0.2, 0.82, 0.76, 0.82, 2],
      [0.12, 2.15, 0.62, 0.78, 0.72, 0.78, 1],
      [-0.15, 2.85, -0.15, 0.75, 0.7, 0.75, 2]
    ];
    clusters.forEach(([cx, cy, cz, sx, sy, sz, mi]) => {
      const crown = new THREE.Mesh(treeCrownGeo, leafMats[mi]);
      crown.position.set(cx, cy, cz);
      crown.scale.set(sx, sy, sz);
      g.add(crown);
    });
    parent.add(g);
  }

  function addCypress(parent, x, z, scale = 1, y = -0.88) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    const trunk = new THREE.Mesh(treeTrunkGeo, trunkMat);
    trunk.scale.set(0.8, 0.5, 0.8);
    trunk.position.y = 0.45;
    g.add(trunk);
    for (let i = 0; i < 3; i++) {
      const tier = new THREE.Mesh(cypressGeo, leafMats[i % 2 === 0 ? 3 : 0]);
      tier.position.y = 1.45 + i * 0.75;
      tier.scale.setScalar(1 - i * 0.2);
      g.add(tier);
    }
    parent.add(g);
  }

  function addHedge(parent, w, h, d, x, y, z) {
    const m = new THREE.Mesh(unitBoxGeo, leafMats[0]);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
  }

  function addPlant(parent, x, y, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    cyl(g, 0.26, 0.2, 0.38, 8, mat('#3c4653'), 0, 0.19, 0, false);
    const bush = new THREE.Mesh(treeCrownGeo, leafMats[1]);
    bush.position.y = 0.62;
    bush.scale.set(0.42, 0.55, 0.42);
    g.add(bush);
    parent.add(g);
  }

  function addChair(parent, x, y, z, material) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    cyl(g, 0.04, 0.22, 0.44, 6, material, 0, 0.22, 0, false);
    box(g, 0.48, 0.1, 0.46, material, 0, 0.48, 0, false);
    box(g, 0.46, 0.56, 0.09, material, 0, 0.81, 0.21, false);
    parent.add(g);
    return g;
  }

  function addDesk(parent, x, y, z, color, woodMat, darkMat, metalMat) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    // Clean low-draw-call executive desk + dual monitor + chair
    box(g, 1.72, 0.08, 0.86, woodMat, 0, 0.84, 0);
    box(g, 1.52, 0.78, 0.08, metalMat, 0, 0.4, -0.32);
    box(g, 0.94, 0.52, 0.045, darkMat, 0, 1.22, -0.28);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.45),
      new THREE.MeshBasicMaterial({ map: makeScreenTexture('RAI', color) })
    );
    screen.position.set(0, 1.22, -0.254);
    g.add(screen);
    box(g, 0.18, 0.04, 0.08, mat('#f4d28b', 0.2, 0.1, { emissive: '#e8bd6b', emissiveIntensity: 1.1 }), -0.6, 1.0, -0.18, false, false);
    addChair(g, 0, 0, 0.82, mat('#222c3c', 0.55, 0.28));
    parent.add(g);
  }

  function addCommonRoom(parent, code, cx, y, woodMat, darkMat, metalMat, accent) {
    const g = new THREE.Group();
    g.position.set(cx, y, 0);
    if (code === 'LAB' || code === 'WEB_LAB' || code === 'MEDIA_LAB') {
      cyl(g, 1.25, 1.25, 0.14, 24, woodMat, 0, 0.72, -1.1);
      cyl(g, 0.13, 0.18, 0.68, 12, metalMat, 0, 0.34, -1.1);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const c = addChair(g, Math.cos(a) * 1.85, 0, -1.1 + Math.sin(a) * 1.55, darkMat);
        c.rotation.y = -a;
      }
      box(g, 2.1, 1.18, 0.08, darkMat, 0, 2.1, -5.9);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.02), new THREE.MeshBasicMaterial({ map: makeScreenTexture('COLLAB', accent) }));
      plane.position.set(0, 2.1, -5.84);
      g.add(plane);
    } else if (code === 'STUDIO' || code === 'MEDIA_PUB') {
      box(g, 3.6, 0.16, 1.2, woodMat, 0, 0.9, -0.6);
      for (let i = 0; i < 3; i++) {
        const easel = new THREE.Group();
        easel.position.set(-2.2 + i * 2.2, 0, 2.1);
        box(easel, 0.08, 1.65, 0.08, metalMat, -0.4, 0.85, 0);
        box(easel, 0.08, 1.65, 0.08, metalMat, 0.4, 0.85, 0);
        box(easel, 0.9, 0.72, 0.07, darkMat, 0, 1.35, 0);
        box(easel, 0.84, 0.66, 0.025, mat(i === 1 ? '#a98ed7' : '#6fabc1', 0.7), 0, 1.35, 0.05, false);
        g.add(easel);
      }
    } else {
      for (const sx of [-2, 2]) {
        box(g, 2.3, 0.62, 0.9, mat('#465267', 0.85), sx, 0.45, -1.8);
        box(g, 2.3, 0.15, 0.2, mat('#64748a', 0.8), sx, 0.78, -1.8);
      }
      cyl(g, 0.9, 0.9, 0.16, 20, woodMat, 0, 0.62, 1.4);
      cyl(g, 0.13, 0.18, 0.58, 10, metalMat, 0, 0.3, 1.4);
    }
    addPlant(g, -3, 0, -3, 0.75);
    addPlant(g, 3, 0, -3, 0.75);
    parent.add(g);
  }

  function buildRoom(floorGroup, code, col, mats) {
    const cx = [-8, 0, 8][col];
    const { wood, dark, metal, carpet } = mats;
    const dept = DEPTS[code];
    const color = dept ? dept.color : '#8d9bad';

    const rug = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 12.4), carpet);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(cx, 0.02, 0);
    floorGroup.add(rug);

    box(floorGroup, 7.85, 0.13, 0.12, metal, cx, 3.22, -6.88, false);
    box(floorGroup, 7.85, 0.13, 0.12, metal, cx, 3.22, 6.85, false);
    box(floorGroup, 7.75, 3.2, 0.18, mat('#293747', 0.82, 0.08), cx, 1.62, -7.0);
    box(floorGroup, 5.7, 2.45, 0.08, mat('#344254', 0.85), cx, 1.72, -6.87);

    if (col < 2) {
      box(floorGroup, 0.12, 1.45, 6.7, mat('#364659', 0.82), cx + 3.94, 0.74, -2.9);
      const glass = new THREE.Mesh(
        unitBoxGeo,
        materials.glass
      );
      glass.scale.set(0.055, 1.55, 5.9);
      glass.position.set(cx + 3.94, 2.25, -2.9);
      floorGroup.add(glass);
    }

    if (dept) {
      const team = agents.filter(a => a.dept === code);
      const slots = [[-2.25, -2.8], [2.25, -2.8], [-2.25, 1.25], [2.25, 1.25]];
      team.forEach((_, i) => {
        const [dx, dz] = slots[i];
        addDesk(floorGroup, cx + dx, 0.05, dz - 0.9, color, wood, dark, metal);
      });
      if (code === 'CORE') {
        cyl(floorGroup, 0.75, 0.85, 0.14, 24, dark, cx, 0.12, 4.1, false);
        coreHolo = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.42, 0),
          new THREE.MeshBasicMaterial({ color: '#a28be5', wireframe: true })
        );
        coreHolo.userData.dynamic = true;
        coreHolo.position.set(cx, 1.15, 4.1);
        floorGroup.add(coreHolo);
      }
      addPlant(floorGroup, cx - 3.2, 0.05, 4.7, 0.62);
      addPlant(floorGroup, cx + 3.2, 0.05, -4.6, 0.55);
    } else {
      addCommonRoom(floorGroup, code, cx, 0.05, wood, dark, metal, color);
    }

    const commonLabels = {
      LAB: 'Sala de colaboración',
      STUDIO: 'Estudio creativo',
      LOUNGE: 'Lounge central',
      WEB_LAB: 'Laboratorio Web UI',
      WEB_QA: 'QA & Lighthouse',
      MEDIA_LAB: 'Estudio Guión & IA',
      MEDIA_PUB: 'Cabina Audiovisual'
    };
    const sign = makeRoomSign(code, dept ? dept.name : (commonLabels[code] || code), color);
    sign.position.x = cx;
    floorGroup.add(sign);

    const led = mat(color, 0.35, 0.1, { emissive: new THREE.Color(color), emissiveIntensity: 0.45 });
    box(floorGroup, 7.2, 0.035, 0.045, led, cx, 0.13, 6.78, false, false);
  }

  function buildFloor(floor) {
    const fy = floorBase[floor];
    const g = new THREE.Group();
    g.position.y = fy;
    g.userData.floor = floor;
    floorGroups[floor] = g;
    scene.add(g);

    const { concrete, metal, glass, wood, dark, accent } = materials;
    // Cantilevered architectural slab + warm soffit LED strip
    box(g, 25.4, 0.34, 15.2, concrete, 0, -0.12, 0);
    box(g, 25.5, 0.08, 15.3, dark, 0, 0.08, 0, false);
    const soffitLed = mat('#f3d48c', 0.2, 0.1, { emissive: '#e3b85e', emissiveIntensity: 0.7 });
    box(g, 24.4, 0.03, 0.06, soffitLed, 0, -0.29, 7.35, false, false);

    // Structural steel columns with base & capital collars
    for (const x of [-12, -4, 4, 12]) {
      for (const z of [6.95, -6.95]) {
        box(g, 0.24, 3.85, 0.24, metal, x, 1.95, z);
        box(g, 0.34, 0.12, 0.34, dark, x, 0.16, z, false);
        box(g, 0.34, 0.12, 0.34, dark, x, 3.68, z, false);
      }
    }

    // East/West architectural brise-soleil louvers (2 bold fins per side)
    for (const sx of [-12.22, 12.22]) {
      for (const ly of [1.2, 2.55]) {
        box(g, 0.18, 0.055, 13.4, dark, sx, ly, 0, false);
      }
    }

    const frontPane = new THREE.Mesh(unitBoxGeo, glass);
    frontPane.scale.set(23.8, 3.35, 0.045);
    frontPane.position.set(0, 1.88, 6.98);
    g.add(frontPane);

    for (const x of [-12.05, 12.05]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.45, 13.7), glass);
      side.position.set(x, 1.86, 0);
      g.add(side);
      for (let z = -6; z <= 6; z += 3) box(g, 0.08, 3.6, 0.08, metal, x, 1.9, z, false);
    }

    for (const x of [-12, -8, -4, 0, 4, 8, 12]) box(g, 0.075, 3.5, 0.09, metal, x, 1.85, 6.98, false);
    box(g, 24.2, 0.12, 0.14, metal, 0, 3.62, 6.98, false);
    box(g, 24.2, 0.12, 0.14, metal, 0, 0.12, 6.98, false);

    for (const x of [-8, 0, 8]) {
      box(g, 7.2, 0.11, 0.13, metal, x, 3.36, -0.3, false);
      const lightMat = mat('#f5d9a0', 0.25, 0.05, { emissive: '#f2c978', emissiveIntensity: 0.9 });
      box(g, 4.2, 0.045, 0.13, lightMat, x, 3.28, -0.2, false, false);
    }

    const rugMaterials = {
      MKT: mat('#372b43', 0.98), DIR: mat('#403a2c', 0.98), DEV: mat('#26394a', 0.98),
      VEN: mat('#2f2d49', 0.98), CORE: mat('#302c48', 0.98), AUD: mat('#243b37', 0.98),
      SUP: mat('#40372e', 0.98), REC: mat('#353344', 0.98), ANA: mat('#233d40', 0.98),
      LAB: mat('#273b48', 0.98), STUDIO: mat('#382f45', 0.98), LOUNGE: mat('#3b3940', 0.98)
    };

    const mats = { wood, dark, metal, accent, carpet: null };
    FLOOR_META[floor].rooms.forEach((code, col) => {
      mats.carpet = rugMaterials[code] || rugMaterials.LAB;
      buildRoom(g, code, col, mats);
    });

    const meta = FLOOR_META[floor];
    const plaque = canvasTexture((ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#190f2b');
      grad.addColorStop(1, '#0c0716');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle corner accent glow
      const glow = ctx.createRadialGradient(56, h / 2, 6, 56, h / 2, 110);
      glow.addColorStop(0, meta.color + '44');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 170, h);

      // Left accent bar & outer hairline border
      ctx.fillStyle = meta.color;
      ctx.fillRect(0, 0, 10, h);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);

      // Floor number + PISO label
      ctx.fillStyle = '#FFFDF8';
      ctx.font = '800 66px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('0' + floor, 72, 92);
      ctx.fillStyle = meta.color;
      ctx.font = '700 16px monospace';
      ctx.fillText('PISO', 72, 122);

      // Vertical divider
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(134, 24, 2, h - 48);

      // Floor title + department codes
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFDF8';
      ctx.font = '700 26px Manrope, sans-serif';
      ctx.fillText(meta.name, 154, 70);
      ctx.fillStyle = '#bfb4d4';
      ctx.font = '600 16px monospace';
      ctx.fillText(`${meta.rooms.join(' · ')}  |  ${meta.count} AG.`, 154, 106);
    }, 512, 160);

    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(-12.85, 2.05, 6.2);
    plaqueGroup.rotation.y = -0.28;
    box(plaqueGroup, 2.48, 0.82, 0.06, dark, 0, 0, -0.035, false);
    box(plaqueGroup, 0.6, 0.08, 0.08, metal, 1.05, 0, -0.06, false);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.75),
      new THREE.MeshBasicMaterial({ map: plaque })
    );
    plaqueGroup.add(sign);
    g.add(plaqueGroup);

    batchStaticGroup(g);
    g.userData.dynamic = true;
  }

  function buildArchitecture() {
    const concreteTex = makeConcreteTexture();
    const woodTex = makeWoodTexture();
    concreteTex.wrapS = concreteTex.wrapT = THREE.RepeatWrapping;
    concreteTex.repeat.set(3, 2);
    woodTex.wrapS = THREE.RepeatWrapping;
    woodTex.repeat.set(2, 1);

    materials.concrete = new THREE.MeshLambertMaterial({ color: '#453a5c', map: concreteTex });
    materials.wood = new THREE.MeshLambertMaterial({ color: '#b88a58', map: woodTex });
    materials.dark = mat('#1d1330');
    materials.metal = mat('#6f5b92');
    materials.accent = mat('#DDAA53', 0.25, 0.7, { emissive: '#94681c', emissiveIntensity: 0.32 });
    materials.glass = new THREE.MeshLambertMaterial({
      color: '#ab75e5', transparent: true, opacity: 0.14, side: THREE.FrontSide, depthWrite: false
    });

    // Architectural stepped podium & illuminated forecourt
    box(scene, 32, 0.62, 21, mat('#171025', 0.62, 0.38), 0, -0.53, 0);
    box(scene, 32.3, 0.07, 21.3, materials.accent, 0, -0.84, 0, false, false);
    box(scene, 30.2, 0.14, 19.2, mat('#25183c', 0.55, 0.3), 0, -0.19, 0, false);

    const forestTex = makeForestGroundTexture();
    forestTex.wrapS = forestTex.wrapT = THREE.RepeatWrapping;
    forestTex.repeat.set(24, 24);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshLambertMaterial({ color: '#ffffff', map: forestTex })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.88;
    scene.add(ground);

    // Organic grass meadow clearings around the campus
    const meadowGeo = new THREE.CircleGeometry(1, 16);
    const meadowMats = [
      new THREE.MeshLambertMaterial({ color: '#143c2a' }),
      new THREE.MeshLambertMaterial({ color: '#1a4b34' }),
      new THREE.MeshLambertMaterial({ color: '#103122' })
    ];
    for (let m = 0; m < 16; m++) {
      const ang = (m / 16) * Math.PI * 2 + 0.2;
      const dist = 24 + (m % 3) * 10;
      const patch = new THREE.Mesh(meadowGeo, meadowMats[m % 3]);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(Math.cos(ang) * dist - 5, -0.86, Math.sin(ang) * dist);
      patch.scale.set(11 + (m % 4) * 3, 9 + (m % 3) * 3, 1);
      scene.add(patch);
    }

    // Grand entrance walkway + twin reflecting water pools
    box(scene, 7.6, 0.1, 7.2, mat('#253142', 0.85, 0.1), 0, -0.14, 11.4, false);
    const poolWater = new THREE.MeshPhongMaterial({
      color: '#1b1140', shininess: 90, specular: '#5b3fa6'
    });
    for (const px of [-7.8, 7.8]) {
      box(scene, 6.2, 0.14, 5.8, mat('#20132E', 0.7), px, -0.22, 11.4, false);
      const water = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.4), poolWater);
      water.rotation.x = -Math.PI / 2;
      water.position.set(px, -0.14, 11.4);
      scene.add(water);
      box(scene, 5.6, 0.02, 0.04, mat('#AB75E5', 0.2, 0.1, { emissive: '#AB75E5', emissiveIntensity: 0.95 }), px, -0.13, 8.9, false, false);
    }
    // Entrance steps with warm LED risers
    for (let s = 0; s < 3; s++) {
      box(scene, 7.8 + s * 0.4, 0.12, 0.55, mat('#2a374a', 0.75), 0, -0.2 - s * 0.16, 14.9 + s * 0.55, false);
      box(scene, 7.6 + s * 0.4, 0.02, 0.04, mat('#f0cf88', 0.2, 0.1, { emissive: '#e0b35a', emissiveIntensity: 0.8 }), 0, -0.25 - s * 0.16, 15.16 + s * 0.55, false, false);
    }

    for (const x of [-4.3, 4.3]) box(scene, 0.24, 3.6, 0.26, materials.metal, x, 1.45, 7.35);
    box(scene, 9.0, 0.22, 0.32, materials.metal, 0, 3.16, 7.35);

    [1, 2, 3, 4, 5].forEach(buildFloor);

    // Rooftop terrace (above Floor 5), skylight dome, pergola & animated RAI Gyro-Core
    const roofY = 21.3;
    box(scene, 25.8, 0.36, 15.6, materials.concrete, 0, roofY, 0);
    box(scene, 25.9, 0.1, 15.7, materials.dark, 0, roofY + 0.2, 0, false);
    box(scene, 14, 0.06, 7.2, materials.wood, 0, roofY + 0.26, 0, false);
    for (const x of [-9, -6, -3, 0, 3, 6, 9]) box(scene, 0.09, 0.16, 13.6, materials.metal, x, roofY + 0.3, 0, false);
    for (const z of [-5.8, -2.9, 0, 2.9, 5.8]) box(scene, 19.8, 0.08, 0.08, materials.metal, 0, roofY + 0.38, z, false);

    cyl(scene, 2.2, 2.5, 0.22, 32, materials.dark, 0, roofY + 0.28, 0, false);
    roofCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.05, 0),
      new THREE.MeshPhongMaterial({ color: '#e6c26e', shininess: 100, specular: '#fff2c2', emissive: '#8c6622', emissiveIntensity: 0.45 })
    );
    roofCrystal.position.set(0, 23.15, 0);
    roofCrystal.castShadow = false;
    roofCrystal.userData.dynamic = true;
    scene.add(roofCrystal);

    gyroRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.038, 10, 64), materials.accent);
    gyroRing1.position.set(0, 23.15, 0);
    gyroRing1.rotation.x = Math.PI / 3;
    gyroRing1.userData.dynamic = true;
    scene.add(gyroRing1);

    gyroRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.028, 10, 64), materials.metal);
    gyroRing2.position.set(0, 23.15, 0);
    gyroRing2.rotation.y = Math.PI / 4;
    gyroRing2.userData.dynamic = true;
    scene.add(gyroRing2);

    const logoTex = canvasTexture((g, w, h) => {
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1a0f2e');
      grad.addColorStop(0.55, '#110a1f');
      grad.addColorStop(1, '#090612');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // Subtle gold radial glow behind emblem
      const glow = g.createRadialGradient(68, h / 2, 8, 68, h / 2, 130);
      glow.addColorStop(0, 'rgba(221, 170, 83, 0.28)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, 210, h);

      // Outer gold hairline frame & left accent bar
      g.fillStyle = '#DDAA53';
      g.fillRect(0, 0, 8, h);
      g.strokeStyle = 'rgba(221, 170, 83, 0.45)';
      g.lineWidth = 3;
      g.strokeRect(1.5, 1.5, w - 3, h - 3);

      // Geometric RAI diamond emblem (double stroke)
      g.strokeStyle = '#DDAA53';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(40, h / 2); g.lineTo(68, h / 2 - 30); g.lineTo(96, h / 2); g.lineTo(68, h / 2 + 30);
      g.closePath();
      g.stroke();
      g.fillStyle = 'rgba(221, 170, 83, 0.22)';
      g.fill();

      // Main brand title & subtitle
      g.fillStyle = '#FFFDF8';
      g.font = '800 44px Manrope, sans-serif';
      g.fillText('RAI AGENCY', 122, 66);
      g.fillStyle = '#DDAA53';
      g.font = '700 15px monospace';
      g.fillText('EDIFICIO EMPRESARIAL DE AGENTES', 124, 100);

      // Vertical divider
      g.fillStyle = 'rgba(255, 255, 255, 0.14)';
      g.fillRect(488, 24, 2, h - 48);

      // Right-hand architectural spec badge
      g.fillStyle = '#e4dcf2';
      g.font = '700 17px monospace';
      g.fillText('TORRE 5 PISOS · 44 AG.', 512, 62);
      g.fillStyle = '#AB75E5';
      g.font = '700 14px monospace';
      g.fillText('WEB & MEDIA FACTORIES', 512, 96);
    }, 768, 144);

    const brandGroup = new THREE.Group();
    brandGroup.position.set(0, 2.38, 7.46);
    box(brandGroup, 6.86, 1.32, 0.12, materials.dark, 0, 0, -0.065, false);
    box(brandGroup, 6.92, 0.045, 0.16, materials.accent, 0, 0.67, -0.05, false, false);
    box(brandGroup, 6.92, 0.045, 0.16, materials.accent, 0, -0.67, -0.05, false, false);
    const brandPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.72, 1.26),
      new THREE.MeshBasicMaterial({ map: logoTex })
    );
    brandGroup.add(brandPlane);
    scene.add(brandGroup);

    const liftX = 13.45;
    for (const x of [12.65, 14.25]) box(scene, 0.14, 21.6, 0.14, materials.metal, x, 10.6, 0.1);
    for (const z of [-1.05, 1.25]) box(scene, 1.72, 21.6, 0.13, materials.metal, liftX, 10.6, z);
    const liftGlass = new THREE.Mesh(unitBoxGeo, materials.glass);
    liftGlass.scale.set(1.55, 21.1, 0.04);
    liftGlass.position.set(liftX, 10.6, 1.18);
    scene.add(liftGlass);

    liftCar = new THREE.Group();
    liftCar.userData.dynamic = true;
    box(liftCar, 1.28, 2.25, 1.15, mat('#20132E', 0.34, 0.55), 0, 0, 0);
    const liftFace = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.85), new THREE.MeshBasicMaterial({ color: '#AB75E5', transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
    liftFace.position.set(0, 0.02, 0.59);
    liftCar.add(liftFace);
    box(liftCar, 1.12, 0.045, 0.05, materials.accent, 0, 0.72, 0.61, false, false);
    liftCar.position.set(liftX, floorBase[selectedFloor] + 1.2, 0);
    liftTargetY = floorBase[selectedFloor] + 1.2;
    scene.add(liftCar);

    // Lush campus trees, architectural cypresses, hedges & rooftop garden
    const canopyTrees = [
      [-15.5, 11.5, 1.15], [16.5, 10.5, 1.2], [18.5, -8.5, 1.25],
      [16.5, -13.5, 1.0], [-14.5, -13.5, 1.05], [-34.5, -9.5, 1.2],
      [-34.5, 7.5, 1.15], [-24.5, 12.5, 1.0], [-16.0, 17.5, 0.95],
      [15.0, 17.5, 0.95], [22.0, 2.0, 1.1], [-36.0, -1.0, 1.05]
    ];
    canopyTrees.forEach(([tx, tz, ts]) => addTree(scene, tx, tz, ts, -0.88));

    const cypresses = [
      [-11.8, 15.2, 0.95], [11.8, 15.2, 0.95],
      [-19.5, 10.2, 0.9], [-29.5, 10.2, 0.9],
      [16.2, 5.2, 0.85], [-15.8, -5.8, 0.85]
    ];
    cypresses.forEach(([cx, cz, cs]) => addCypress(scene, cx, cz, cs, -0.88));

    // Manicured hedges flanking entrance walkway and Data Center plaza
    addHedge(scene, 0.75, 0.55, 6.4, -4.1, -0.02, 11.4);
    addHedge(scene, 0.75, 0.55, 6.4, 4.1, -0.02, 11.4);
    addHedge(scene, 9.6, 0.5, 0.8, -24.5, -0.58, 8.2);

    // Rooftop Sky Garden planters (above Floor 5)
    for (const [rx, rz] of [[-9.5, 4.8], [9.5, 4.8], [-9.5, -4.8], [9.5, -4.8]]) {
      box(scene, 2.2, 0.48, 2.2, materials.dark, rx, 21.74, rz, false);
      addTree(scene, rx, rz, 0.58, 21.95);
    }

    buildForest();

    for (const x of [-10, -6, 6, 10]) {
      box(scene, 1.7, 0.45, 1.2, mat('#253b37', 0.95), x, -0.05, 9.1);
      addPlant(scene, x, -0.05, 9.1, 0.9);
    }
    for (const x of [-7, -3, 3, 7]) {
      cyl(scene, 0.06, 0.08, 1.2, 10, mat('#313f50', 0.5, 0.5), x, 0.48, 13.2);
      sphere(scene, 0.09, mat('#f1d28a', 0.3, 0.1, { emissive: '#e2b65d', emissiveIntensity: 1.2 }), x, 1.1, 13.2, [1, 1, 1], 12);
    }

    // Minimalist wood & concrete plaza benches beside reflecting pools
    for (const bx of [-4.6, 4.6]) {
      box(scene, 0.55, 0.34, 2.2, mat('#1e2938', 0.7), bx, 0.05, 11.4);
      box(scene, 0.6, 0.07, 2.25, materials.wood, bx, 0.25, 11.4);
    }

    // Rooftop glass balustrades & vertical golden beacon beam (above Floor 5)
    const roofBalY = 21.98;
    for (const z of [7.65, -7.65]) {
      const rGlass = new THREE.Mesh(unitBoxGeo, materials.glass);
      rGlass.scale.set(25.4, 0.95, 0.045);
      rGlass.position.set(0, roofBalY, z);
      scene.add(rGlass);
      box(scene, 25.5, 0.045, 0.07, materials.metal, 0, roofBalY + 0.48, z, false);
    }
    for (const x of [-12.7, 12.7]) {
      const sGlass = new THREE.Mesh(unitBoxGeo, materials.glass);
      sGlass.scale.set(0.045, 0.95, 15.3);
      sGlass.position.set(x, roofBalY, 0);
      scene.add(sGlass);
      box(scene, 0.07, 0.045, 15.4, materials.metal, x, roofBalY + 0.48, 0, false);
    }
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.35, 16, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: '#DDAA53', transparent: true, opacity: 0.085, side: THREE.DoubleSide, depthWrite: false })
    );
    beacon.position.set(0, 30.8, 0);
    scene.add(beacon);

    // Column uplight accents on front facade
    for (const x of [-12, -4, 4, 12]) {
      box(scene, 0.42, 0.05, 0.42, mat('#f4d28b', 0.2, 0.1, { emissive: '#e6b85c', emissiveIntensity: 0.9 }), x, -0.1, 7.15, false, false);
    }

    // Distant urban skyline silhouette (RAI ORBIT 2.0 palette)
    const towerMat = mat('#171025', 0.82, 0.2);
    const towers = [
      [-48, -38, 9, 28, 9], [-30, -44, 11, 36, 10], [-10, -48, 13, 24, 10],
      [14, -46, 10, 42, 11], [34, -38, 12, 30, 10], [48, -22, 9, 22, 9],
      [-52, -10, 10, 20, 10], [-50, 16, 8, 18, 9], [46, 12, 10, 25, 10],
      [38, 32, 9, 16, 8], [-44, 34, 10, 19, 9]
    ];
    towers.forEach(([tx, tz, tw, th, td], idx) => {
      box(scene, tw, th, td, towerMat, tx, th / 2 - 0.88, tz, false, false);
      const bandColor = idx % 3 === 0 ? '#6A2BB7' : idx % 3 === 1 ? '#335AD4' : '#DDAA53';
      box(scene, tw + 0.12, 0.22, td + 0.12, mat(bandColor, 0.35, 0.2, { emissive: bandColor, emissiveIntensity: 0.55 }), tx, th - 1.6, tz, false, false);
    });

    buildDataCenter();
    batchStaticGroup(scene);
  }

  function buildForest() {
    // Deterministic seeded RNG so forest layout is consistent and fast
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const isClearZone = (x, z) => {
      // Keep HQ footprint, Data Center footprint, and front entrance walkway clear
      if (x > -34 && x < 17.5 && z > -11.5 && z < 15.5) return true;
      if (Math.abs(x) < 11.5 && z >= 10 && z < 26) return true;
      return false;
    };

    const dummy = new THREE.Object3D();

    // 1. 135 Instanced 4-Tier Pine Trees (5 draw calls total!)
    const pineCount = 135;
    const trunkInst = new THREE.InstancedMesh(treeTrunkGeo, trunkMat, pineCount);
    const tier1Inst = new THREE.InstancedMesh(cypressGeo, leafMats[3], pineCount);
    const tier2Inst = new THREE.InstancedMesh(cypressGeo, leafMats[0], pineCount);
    const tier3Inst = new THREE.InstancedMesh(cypressGeo, leafMats[1], pineCount);
    const tier4Inst = new THREE.InstancedMesh(cypressGeo, leafMats[2], pineCount);

    let placed = 0;
    let guard = 0;
    while (placed < pineCount && guard < 1100) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const radius = 18 + rand() * 56;
      const x = Math.cos(angle) * radius - 5;
      const z = Math.sin(angle) * radius;
      if (isClearZone(x, z)) continue;

      const s = 0.85 + rand() * 1.3;
      const rotY = rand() * Math.PI * 2;
      const tiltX = (rand() - 0.5) * 0.05;
      const tiltZ = (rand() - 0.5) * 0.05;

      dummy.position.set(x, -0.88 + 0.58 * s, z);
      dummy.rotation.set(tiltX, rotY, tiltZ);
      dummy.scale.set(s * 0.85, s * 0.78, s * 0.85);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(x, -0.88 + 1.6 * s, z);
      dummy.scale.set(s * 1.2, s * 1.05, s * 1.2);
      dummy.updateMatrix();
      tier1Inst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(x, -0.88 + 2.55 * s, z);
      dummy.scale.set(s * 0.96, s * 0.95, s * 0.96);
      dummy.updateMatrix();
      tier2Inst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(x, -0.88 + 3.4 * s, z);
      dummy.scale.set(s * 0.74, s * 0.86, s * 0.74);
      dummy.updateMatrix();
      tier3Inst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(x, -0.88 + 4.1 * s, z);
      dummy.scale.set(s * 0.5, s * 0.75, s * 0.5);
      dummy.updateMatrix();
      tier4Inst.setMatrixAt(placed, dummy.matrix);

      placed++;
    }
    [trunkInst, tier1Inst, tier2Inst, tier3Inst, tier4Inst].forEach(inst => {
      inst.count = placed;
      inst.instanceMatrix.needsUpdate = true;
      inst.matrixAutoUpdate = false;
      inst.updateMatrix();
      scene.add(inst);
    });

    // 2. 70 Instanced Mossy Forest Rocks (1 draw call)
    const rockInst = new THREE.InstancedMesh(treeCrownGeo, rockMat, 70);
    let rPlaced = 0;
    guard = 0;
    while (rPlaced < 70 && guard < 600) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const radius = 16 + rand() * 52;
      const x = Math.cos(angle) * radius - 5;
      const z = Math.sin(angle) * radius;
      if (isClearZone(x, z)) continue;
      const s = 0.35 + rand() * 0.75;
      dummy.position.set(x, -0.88 + 0.18 * s, z);
      dummy.rotation.set(rand() * 2, rand() * 3, rand() * 2);
      dummy.scale.set(s * 1.4, s * 0.65, s * 1.1);
      dummy.updateMatrix();
      rockInst.setMatrixAt(rPlaced, dummy.matrix);
      rPlaced++;
    }
    rockInst.count = rPlaced;
    rockInst.instanceMatrix.needsUpdate = true;
    rockInst.matrixAutoUpdate = false;
    rockInst.updateMatrix();
    scene.add(rockInst);

    // 2. 110 Instanced Forest Shrubs + 220 Instanced Grass Tufts (2 draw calls total!)
    const shrubCount = 110;
    const shrubInst = new THREE.InstancedMesh(treeCrownGeo, leafMats[1], shrubCount);
    let sPlaced = 0;
    guard = 0;
    while (sPlaced < shrubCount && guard < 700) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const radius = 15 + rand() * 52;
      const x = Math.cos(angle) * radius - 5;
      const z = Math.sin(angle) * radius;
      if (isClearZone(x, z)) continue;
      const s = 0.45 + rand() * 0.65;
      dummy.position.set(x, -0.88 + 0.32 * s, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s * 1.25, s * 0.72, s * 1.15);
      dummy.updateMatrix();
      shrubInst.setMatrixAt(sPlaced, dummy.matrix);
      sPlaced++;
    }
    shrubInst.count = sPlaced;
    shrubInst.instanceMatrix.needsUpdate = true;
    shrubInst.matrixAutoUpdate = false;
    shrubInst.updateMatrix();
    scene.add(shrubInst);

    const grassGeo = new THREE.ConeGeometry(0.18, 0.72, 4);
    const grassInst = new THREE.InstancedMesh(grassGeo, leafMats[2], 220);
    let gPlaced = 0;
    guard = 0;
    while (gPlaced < 220 && guard < 900) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const radius = 13 + rand() * 50;
      const x = Math.cos(angle) * radius - 5;
      const z = Math.sin(angle) * radius;
      if (isClearZone(x, z)) continue;
      const s = 0.7 + rand() * 0.95;
      dummy.position.set(x, -0.88 + 0.25 * s, z);
      dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      grassInst.setMatrixAt(gPlaced, dummy.matrix);
      gPlaced++;
    }
    grassInst.count = gPlaced;
    grassInst.instanceMatrix.needsUpdate = true;
    grassInst.matrixAutoUpdate = false;
    grassInst.updateMatrix();
    scene.add(grassInst);
  }

  function buildDataCenter() {
    const dcX = -24.5;
    const dcZ = -0.5;
    const dc = new THREE.Group();
    dc.position.set(dcX, 0, dcZ);
    scene.add(dc);

    const chassisMat = mat('#171025', 0.5, 0.55);
    const ribMat = mat('#2B1A3E', 0.4, 0.65);
    const violetLed = mat('#AB75E5', 0.2, 0.2, { emissive: '#6A2BB7', emissiveIntensity: 1.25 });
    const cobaltLed = mat('#335AD4', 0.2, 0.2, { emissive: '#335AD4', emissiveIntensity: 1.2 });
    const goldLed = mat('#DDAA53', 0.2, 0.2, { emissive: '#DDAA53', emissiveIntensity: 1.1 });

    // Armored plinth & perimeter LED trim
    box(dc, 13.6, 0.68, 15.6, chassisMat, 0, -0.5, 0, false);
    box(dc, 13.8, 0.07, 15.8, violetLed, 0, -0.82, 0, false, false);
    box(dc, 12.6, 0.14, 14.4, ribMat, 0, -0.1, 0, false);

    // Main Data Center 2-tier monolithic shell (open front observation bay)
    box(dc, 11.8, 0.35, 13.4, chassisMat, 0, 0.15, 0, false);
    box(dc, 11.8, 11.8, 0.4, chassisMat, 0, 6.0, -6.5, true); // rear wall
    box(dc, 0.42, 11.8, 13.4, chassisMat, -5.7, 6.0, 0, true); // west wall
    box(dc, 0.42, 11.8, 13.4, chassisMat, 5.7, 6.0, 0, true);  // east wall
    box(dc, 12.2, 0.45, 13.8, chassisMat, 0, 12.0, 0, true);  // roof slab
    box(dc, 12.4, 0.08, 14.0, goldLed, 0, 12.26, 0, false, false);

    // Vertical armored cooling fins + vertical fiber-optic conduits
    for (let z = -5.4; z <= 5.4; z += 1.8) {
      box(dc, 0.24, 11.4, 0.22, ribMat, -5.98, 6.0, z, false);
      box(dc, 0.08, 10.6, 0.08, cobaltLed, -6.08, 6.0, z, false, false);
    }
    for (let x = -4.2; x <= 4.2; x += 2.8) {
      box(dc, 0.22, 11.4, 0.24, ribMat, x, 6.0, -6.78, false);
      box(dc, 0.08, 10.6, 0.08, violetLed, x, 6.0, -6.88, false, false);
    }

    // Front glass observation curtain wall (so server racks are visible!)
    const frontGlass = new THREE.Mesh(unitBoxGeo, materials.glass);
    frontGlass.scale.set(11.0, 11.2, 0.06);
    frontGlass.position.set(0, 5.9, 6.55);
    dc.add(frontGlass);
    for (const mx of [-5.5, -1.85, 1.85, 5.5]) {
      box(dc, 0.14, 11.5, 0.16, ribMat, mx, 6.0, 6.55, false);
    }
    box(dc, 11.4, 0.16, 0.22, ribMat, 0, 6.0, 6.55, false);

    // Mid-level perforated mezzanine inside Data Center
    box(dc, 11.0, 0.22, 12.6, mat('#20132E', 0.6, 0.4), 0, 5.85, 0, false);

    // 12 High-Density Server Racks (6 on ground floor, 6 on upper mezzanine)
    const rackMat = mat('#0d0816', 0.45, 0.65);
    const blinkGold = new THREE.MeshBasicMaterial({ color: '#DDAA53', transparent: true, opacity: 0.9 });
    const blinkCobalt = new THREE.MeshBasicMaterial({ color: '#335AD4', transparent: true, opacity: 0.85 });
    const blinkViolet = new THREE.MeshBasicMaterial({ color: '#AB75E5', transparent: true, opacity: 0.85 });
    dcBlinkers.push(
      { mat: blinkGold, phase: 0 },
      { mat: blinkCobalt, phase: 1.4 },
      { mat: blinkViolet, phase: 2.8 }
    );
    [0.35, 6.0].forEach((baseY, tier) => {
      for (const rx of [-3.4, 0, 3.4]) {
        for (const rz of [-2.8, 1.8]) {
          box(dc, 1.45, 4.3, 2.2, rackMat, rx, baseY + 2.15, rz, false);
          box(dc, 1.5, 0.06, 2.26, tier === 0 ? cobaltLed : violetLed, rx, baseY + 4.32, rz, false, false);
          for (let b = 0; b < 4; b++) {
            const bar = new THREE.Mesh(unitBoxGeo, b === 0 ? blinkGold : (tier === 0 ? blinkCobalt : blinkViolet));
            bar.scale.set(1.1, 0.08, 0.05);
            bar.position.set(rx, baseY + 1.0 + b * 0.85, rz + 1.12);
            dc.add(bar);
          }
        }
      }
      // Central liquid-cooling manifold spine
      cyl(dc, 0.22, 0.22, 10.6, 12, materials.metal, 0, baseY + 2.4, -5.2, false);
    });

    // Rooftop Chiller & HVAC Cooling Units with spinning fans
    for (const cx of [-3.2, 3.2]) {
      box(dc, 3.4, 1.35, 4.8, ribMat, cx, 12.9, -1.2, false);
      box(dc, 3.5, 0.08, 4.9, cobaltLed, cx, 13.58, -1.2, false, false);
      for (const fz of [-2.4, 0.0]) {
        cyl(dc, 0.85, 0.9, 0.2, 16, chassisMat, cx, 13.68, fz, false);
        const fan = new THREE.Group();
        fan.userData.dynamic = true;
        fan.position.set(cx, 13.78, fz);
        box(fan, 1.4, 0.04, 0.16, materials.accent, 0, 0, 0, false, false);
        box(fan, 0.16, 0.04, 1.4, materials.accent, 0, 0, 0, false, false);
        dc.add(fan);
        dcFans.push(fan);
      }
    }

    // Rooftop satellite / microwave uplink dish & glowing RAI Core Node
    cyl(dc, 0.12, 0.2, 2.2, 10, materials.metal, 0, 13.3, 3.6, false);
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 0.2, 0.45, 20),
      materials.metal
    );
    dish.position.set(0, 14.4, 3.6);
    dish.rotation.x = Math.PI / 3;
    dc.add(dish);
    sphere(dc, 0.22, goldLed, 0, 14.8, 3.9);

    // Data Center Signage Plaque
    const dcSignTex = canvasTexture((g, w, h) => {
      g.fillStyle = 'rgba(16, 9, 27, 0.96)';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#AB75E5';
      g.fillRect(0, 0, 10, h);
      g.fillStyle = '#FFFDF8';
      g.font = '700 30px Manrope, sans-serif';
      g.fillText('RAI DATA CENTER', 28, 46);
      g.fillStyle = '#DDAA53';
      g.font = '700 15px monospace';
      g.fillText('CLUSTER IA · NODOS Y MEMORIA', 28, 76);
    }, 512, 96);
    const dcSign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.05),
      new THREE.MeshBasicMaterial({ map: dcSignTex, transparent: true, side: THREE.DoubleSide })
    );
    dcSign.position.set(0, 11.2, 6.72);
    dc.add(dcSign);

    // Side Cryo-Cooling & UPS Battery Tower on West flank of Data Center
    box(dc, 2.4, 9.2, 6.4, ribMat, -7.1, 4.6, 0, false);
    for (let cy = 1.6; cy <= 7.6; cy += 2.0) {
      box(dc, 2.55, 0.08, 6.55, cobaltLed, -7.1, cy, 0, false, false);
    }

    // Rooftop Upper Link Hub on East flank of Data Center (docks Piso 04 Skybridge cleanly!)
    box(dc, 3.8, 4.35, 4.6, chassisMat, 3.9, 14.35, 0, false);
    box(dc, 4.0, 0.16, 4.8, ribMat, 3.9, 16.58, 0, false);
    box(dc, 4.06, 0.06, 4.86, goldLed, 3.9, 16.68, 0, false, false);
    box(dc, 4.02, 0.06, 4.82, violetLed, 3.9, 12.26, 0, false, false);
    for (const pz of [-2.15, 2.15]) {
      box(dc, 0.24, 4.4, 0.24, ribMat, 5.65, 14.35, pz, false);
    }

    // Elevated Glass & Steel Skybridges connecting HQ Piso 03 & Piso 04 to Data Center
    [9.05, 13.35].forEach((bridgeY, bIdx) => {
      const bridgeX = -15.6;
      box(scene, 7.2, 0.26, 2.84, chassisMat, bridgeX, bridgeY, -0.5, false);
      box(scene, 7.2, 0.18, 2.84, chassisMat, bridgeX, bridgeY + 2.75, -0.5, false);
      box(scene, 7.2, 0.05, 0.08, bIdx === 0 ? violetLed : goldLed, bridgeX, bridgeY - 0.1, 0.94, false, false);
      box(scene, 7.2, 0.05, 0.08, cobaltLed, bridgeX, bridgeY - 0.1, -1.94, false, false);
      for (const fx of [-18.5, -15.6, -12.7]) {
        for (const fz of [-1.85, 0.85]) {
          box(scene, 0.12, 2.75, 0.12, ribMat, fx, bridgeY + 1.38, fz, false);
        }
      }
      for (const bz of [-1.85, 0.85]) {
        const bGlass = new THREE.Mesh(unitBoxGeo, materials.glass);
        bGlass.scale.set(7.0, 2.55, 0.05);
        bGlass.position.set(bridgeX, bridgeY + 1.38, bz);
        scene.add(bGlass);
      }
      for (let i = 0; i < 4; i++) {
        const color = i % 2 === 0 ? '#AB75E5' : '#335AD4';
        const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color }));
        pkt.userData.dynamic = true;
        pkt.position.set(bridgeX, bridgeY + 0.35, i % 2 === 0 ? -0.1 : -0.9);
        scene.add(pkt);
        dcPackets.push({ mesh: pkt, phase: i * 0.25 + bIdx * 0.13, dir: i % 2 === 0 ? 1 : -1, y: bridgeY + 0.35, z: i % 2 === 0 ? -0.1 : -0.9 });
      }
    });
    batchStaticGroup(dc);
    dc.userData.dynamic = true;
  }

  function makeLabelSprite(agent) {
    const tex = canvasTexture((g, w, h) => {
      g.fillStyle = 'rgba(9,15,24,.9)';
      g.fillRect(0, 0, w, h);
      g.fillStyle = DEPTS[agent.dept].color;
      g.fillRect(0, 0, 7, h);
      g.fillStyle = '#f0f3f7';
      g.font = '700 25px Manrope, sans-serif';
      g.fillText(agent.id, 20, 34);
      g.fillStyle = '#a2afc0';
      g.font = '15px monospace';
      g.fillText(agent.name.slice(0, 24), 20, 58);
    }, 300, 80);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.96 }));
    s.scale.set(2.4, 0.64, 1);
    s.position.y = 2.55;
    s.visible = showLabels;
    return s;
  }

  function fallbackAvatar(agent) {
    const root = new THREE.Group();
    const shirt = mat(DEPTS[agent.dept].color, 0.65, 0.05);
    const skin = mat(agent.skin, 0.72);
    const pants = mat('#202a39', 0.8);
    const hair = mat(agent.hair, 0.88);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 4, 8), shirt);
    torso.position.y = 1.12;
    root.add(torso);
    sphere(root, 0.27, skin, 0, 1.75, 0, [1, 1.05, 0.95], 16);
    sphere(root, 0.275, hair, 0, 1.86, -0.02, [1, 0.58, 1], 14);
    for (const s of [-1, 1]) {
      cyl(root, 0.09, 0.1, 0.62, 8, pants, s * 0.12, 0.42, 0);
      cyl(root, 0.07, 0.08, 0.55, 8, shirt, s * 0.31, 1.15, 0);
      sphere(root, 0.07, skin, s * 0.31, 0.85, 0, [1, 1, 1], 8);
    }
    return root;
  }

  function recolorModel(model, agent) {
    const shirt = new THREE.Color(DEPTS[agent.dept].color);
    const skin = new THREE.Color(agent.skin);
    const hair = new THREE.Color(agent.hair);
    const gold = new THREE.Color('#d8b45c');
    model.traverse(o => {
      if (!o.isSkinnedMesh) return;
      o.geometry = o.geometry.clone();
      o.material = new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true });
      const uv = o.geometry.getAttribute('uv');
      const col = o.geometry.getAttribute('color');
      if (uv && col) {
        for (let i = 0; i < col.count; i++) {
          const kind = Math.round(uv.getX(i));
          let c = null;
          if (kind === 1) c = shirt.clone().lerp(new THREE.Color('#141d2b'), 0.48);
          else if (kind === 2) c = skin;
          else if (kind === 3) c = hair;
          else if (kind === 4) c = gold;
          if (c) {
            const shade = 0.82 + Math.min(0.24, (col.getX(i) + col.getY(i) + col.getZ(i)) * 0.08);
            col.setXYZ(i, c.r * shade, c.g * shade, c.b * shade);
          }
        }
      col.needsUpdate = true;
      }
    });
  }

  const sitClipCache = {};
  const boneOf = (root, name) => root.getObjectByName(name) || root.getObjectByName(name.replace(/\./g, ''));

  function poseClip(root, name, typing = false) {
    const SEAT_TOP = 0.48, FLOOR = 0.02, BACK = 0.02, THIGH = 6;
    const g = root.parent || root;
    g.updateWorldMatrix(true, true);
    const rq = new THREE.Quaternion();
    root.getWorldQuaternion(rq);
    const saved = new Map(), savedP = new Map();
    root.traverse(o => { if (o.isBone) { saved.set(o, o.quaternion.clone()); savedP.set(o, o.position.clone()); } });
    const hips = boneOf(root, 'Hips'), body = boneOf(root, 'Body') || hips;
    const legB = ['L', 'R'].map(sd => ({ ul: boneOf(root, 'UpperLeg.' + sd), ll: boneOf(root, 'LowerLeg.' + sd), ft: boneOf(root, 'Foot.' + sd) }));
    const ok = !!(hips && body && legB.every(l => l.ul && l.ll && l.ft));
    const restore = () => { saved.forEach((q, b) => b.quaternion.copy(q)); savedP.forEach((p, b) => b.position.copy(p)); root.updateWorldMatrix(true, true); };
    const childOf = b => b.children.find(c => c.isBone);
    const setDir = (b, cur, want) => {
      const delta = new THREE.Quaternion().setFromUnitVectors(cur.normalize(), want.normalize());
      const bw = new THREE.Quaternion(); b.getWorldQuaternion(bw);
      const pw = new THREE.Quaternion(); b.parent.getWorldQuaternion(pw);
      b.quaternion.copy(pw.invert().multiply(delta.multiply(bw)));
      b.updateWorldMatrix(false, true);
    };
    const aim = (bn, dir) => {
      const b = boneOf(root, bn), c = b && childOf(b);
      if (!b || !c || !b.parent) return;
      b.updateWorldMatrix(true, true);
      const bp = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
      const cp = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld);
      const cur = cp.sub(bp);
      if (cur.lengthSq() < 1e-10) return;
      setDir(b, cur, new THREE.Vector3(...dir).normalize().applyQuaternion(rq));
    };
    const meshes = [];
    root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
    const subsets = meshes.map(m => {
      const bi = m.skeleton.bones, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, pelvis = [], foot = [];
      for (let i = 0; i < si.count; i++) {
        let best = 0, bw = -1;
        for (let j = 0; j < 4; j++) { const w = sw.array[i * sw.itemSize + j]; if (w > bw) { bw = w; best = si.array[i * si.itemSize + j]; } }
        const n = (bi[best] && bi[best].name) || '';
        if (/^(Hips|UpperLeg)/.test(n)) pelvis.push(i);
        else if (/^Foot|^Toe/.test(n)) foot.push(i);
      }
      return { m, pelvis, foot };
    });
    const v3 = new THREE.Vector3(), gInv = () => g.matrixWorld.clone().invert();
    const measure = (key, zLo, zHi) => {
      root.updateWorldMatrix(true, true);
      const inv = gInv();
      let minY = 1e9;
      for (const s of subsets) {
        s.m.skeleton.update();
        for (const i of s[key]) {
          s.m.boneTransform(i, v3);
          v3.applyMatrix4(s.m.matrixWorld).applyMatrix4(inv);
          if (v3.z < zLo || v3.z > zHi) continue;
          if (v3.y < minY) minY = v3.y;
        }
      }
      return minY;
    };
    const wp = b => new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
    let hy = 0, footOff = 0, hipsRest = null, bodyRest = null;
    if (ok) {
      restore();
      const inv = gInv();
      hipsRest = wp(hips).applyMatrix4(inv);
      bodyRest = wp(body).applyMatrix4(inv);
      legB.forEach(l => { const fw = wp(l.ft); l.o = l.ll.worldToLocal(fw.clone()); l.L = fw.distanceTo(wp(l.ll)); });
      footOff = measure('foot', -9, 9) - wp(legB[0].ft).applyMatrix4(inv).y;
    }
    const putBody = (y) => {
      const t = new THREE.Vector3(bodyRest.x, bodyRest.y + (y - hipsRest.y), bodyRest.z + (BACK - hipsRest.z)).applyMatrix4(g.matrixWorld);
      body.position.copy(body.parent.worldToLocal(t));
      body.updateWorldMatrix(false, true);
    };
    const placeLegs = () => {
      const t = Math.tan(THIGH * Math.PI / 180);
      aim('UpperLeg.L', [0.07, -t, 1]);
      aim('UpperLeg.R', [-0.07, -t, 1]);
      const inv = gInv();
      for (const l of legB) {
        l.ll.updateWorldMatrix(true, true);
        const kw = wp(l.ll), kg = kw.clone().applyMatrix4(inv);
        const fy = FLOOR - footOff, drop = kg.y - fy, back = Math.sqrt(Math.max(0, l.L * l.L - drop * drop));
        const fW = new THREE.Vector3(kg.x, fy, kg.z + back).applyMatrix4(g.matrixWorld);
        setDir(l.ll, l.o.clone().transformDirection(l.ll.matrixWorld), fW.clone().sub(kw));
        l.ft.position.copy(l.ft.parent.worldToLocal(fW));
        l.ft.updateWorldMatrix(false, true);
      }
    };
    if (ok) {
      restore();
      hy = hipsRest.y - 0.28;
      putBody(hy);
      placeLegs();
      for (let k = 0; k < 3; k++) {
        const bot = measure('pelvis', BACK - 0.2, BACK + 0.22);
        if (bot > 1e8) break;
        hy += SEAT_TOP - bot;
        putBody(hy);
        placeLegs();
      }
    }
    const keepQ = new Map(), keepP = new Map();
    if (ok) {
      saved.forEach((q, b) => { if (!b.quaternion.equals(q)) keepQ.set(b, b.quaternion.clone()); });
      [body, legB[0].ft, legB[1].ft].forEach(b => keepP.set(b, b.position.clone()));
    }
    const snap = () => { const m = new Map(); saved.forEach((q, b) => { if (!b.quaternion.equals(q)) m.set(b, b.quaternion.clone()); }); return m; };
    const build = (armY) => {
      restore();
      if (ok) {
        keepQ.forEach((q, b) => b.quaternion.copy(q));
        keepP.forEach((p, b) => b.position.copy(p));
        root.updateWorldMatrix(true, true);
      }
      if (typing) {
        aim('UpperArm.L', [0.2, -0.8, 0.58]); aim('UpperArm.R', [-0.2, -0.8, 0.58]);
        aim('LowerArm.L', [-0.2, armY, 1]); aim('LowerArm.R', [0.2, armY, 1]);
      } else {
        aim('UpperArm.L', [0.14, -0.92, 0.3]); aim('UpperArm.R', [-0.14, -0.92, 0.3]);
        aim('LowerArm.L', [-0.12, -0.35, 1]); aim('LowerArm.R', [0.12, -0.35, 1]);
      }
      return { q: snap() };
    };
    const A = build(-0.08), B = typing ? build(0.06) : null;
    restore();
    const tracks = [];
    A.q.forEach((qa, b) => {
      const r = saved.get(b), qb = (B && B.q.get(b)) || qa;
      tracks.push(typing
        ? new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, [0, 0.18, 0.36], [...qa.toArray(), ...qb.toArray(), ...qa.toArray()])
        : new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, [0, 0.4], [...r.toArray(), ...qa.toArray()]));
    });
    keepP.forEach((p1v, b) => {
      const p0 = savedP.get(b).toArray(), p1 = p1v.toArray();
      tracks.push(new THREE.VectorKeyframeTrack(`${b.name}.position`, typing ? [0, 0.36] : [0, 0.4], typing ? [...p1, ...p1] : [...p0, ...p1]));
    });
    return new THREE.AnimationClip(name, typing ? 0.36 : 0.4, tracks);
  }

  function setAgentAnimation(agent) {
    const o = agent3D[agent.id];
    if (!o || !o.mixer) return;
    const wanted = agent.state === 'RUNNING' ? 'TypingPose' : 'SitPose';
    const action = o.actions[wanted] || o.actions.Idle || Object.values(o.actions)[0];
    if (!action || o.currentAction === wanted) return;
    const old = o.actions[o.currentAction];
    action.reset();
    if (wanted === 'TypingPose') {
      action.setLoop(THREE.LoopRepeat);
      action.clampWhenFinished = false;
    } else {
      action.setLoop(THREE.LoopOnce);
      action.clampWhenFinished = true;
    }
    action.fadeIn(0.25).play();
    if (old && old !== action) old.fadeOut(0.25);
    o.currentAction = wanted;
  }

  function addAvatar(agent, source) {
    const d = DEPTS[agent.dept];
    const floor = floorBase[d.floor];
    const cx = [-8, 0, 8][d.col];
    const team = agents.filter(a => a.dept === agent.dept);
    const slot = team.indexOf(agent);
    const slots = [[-2.25, -2.88], [2.25, -2.88], [-2.25, 1.17], [2.25, 1.17]];
    const p = slots[slot % 4] || [0, 0];

    const group = new THREE.Group();
    group.position.set(cx + p[0], 0.05, p[1]);
    group.rotation.y = Math.PI;
    group.userData.agentId = agent.id;

    const model = source ? THREE.SkeletonUtils.clone(source.scene) : fallbackAvatar(agent);
    if (source) {
      recolorModel(model, agent);
      const b = new THREE.Box3().setFromObject(model);
      const h = b.max.y - b.min.y || 2;
      model.scale.setScalar(1.82 / h);
      model.position.y = -b.min.y * model.scale.y;
      model.rotation.y = 0;
    }
    group.add(model);

    const status = statusColor(agent);
    const ring = new THREE.Mesh(avatarRingGeo, new THREE.MeshBasicMaterial({ color: status, transparent: true, opacity: 0.88 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.035;
    group.add(ring);

    const selection = new THREE.Mesh(avatarSelGeo, new THREE.MeshBasicMaterial({ color: '#e8c97a', transparent: true, opacity: 0 }));
    selection.rotation.x = -Math.PI / 2;
    selection.position.y = 0.045;
    group.add(selection);

    const marker = new THREE.Mesh(avatarMarkerGeo, new THREE.MeshBasicMaterial({ color: status }));
    marker.position.set(0.28, 1.78, 0);
    group.add(marker);

    const label = makeLabelSprite(agent);
    label.position.y = 2.05;
    group.add(label);
    floorGroups[d.floor].add(group);

    const mixer = source ? new THREE.AnimationMixer(model) : null;
    const actions = {};
    if (source) {
      source.animations.forEach(clip => { actions[clip.name] = mixer.clipAction(clip); });
      if (!sitClipCache[agent.model]) {
        sitClipCache[agent.model] = {
          SitPose: poseClip(model, 'SitPose', false),
          TypingPose: poseClip(model, 'TypingPose', true)
        };
      }
      actions.SitPose = mixer.clipAction(sitClipCache[agent.model].SitPose);
      actions.TypingPose = mixer.clipAction(sitClipCache[agent.model].TypingPose);
    }

    const home = new THREE.Vector3(cx + p[0], 0.05, p[1]);
    agent3D[agent.id] = { group, model, mixer, actions, ring, selection, marker, label, curve: null, home, phase: agent.index * 0.091, currentAction: '', walk: false, baseY: floor, floorGroup: floorGroups[d.floor], dtAcc: 0 };
    model.traverse(node => { if (node.isSkinnedMesh || node.isMesh) pickMeshes.push(node); });
    setAgentAnimation(agent);
    if (mixer) mixer.update(0.45);
  }

  function buildCommunication() {
    const pairs = [['CORE-01', 'MKT-03'], ['CORE-01', 'DEV-02'], ['DEV-02', 'AUD-01'], ['DIR-01', 'ANA-02']];
    pairs.forEach((pair, i) => {
      const a = agent3D[pair[0]], b = agent3D[pair[1]];
      if (!a || !b) return;
      const av = new THREE.Vector3(), bv = new THREE.Vector3();
      a.group.getWorldPosition(av);
      b.group.getWorldPosition(bv);
      av.y += 1.15;
      bv.y += 1.15;
      const mid1 = av.clone().lerp(bv, 0.34); mid1.y += 1.3;
      const mid2 = av.clone().lerp(bv, 0.68); mid2.y += 1.3;
      const curve = new THREE.CatmullRomCurve3([av, mid1, mid2, bv]);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
      const color = i % 2 === 0 ? '#d8b45c' : '#8e8ae5';
      const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.16, transparent: true, opacity: 0.32 }));
      line.computeLineDistances();
      scene.add(line);
      commLines.push(line);

      for (let k = 0; k < 2; k++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }));
        scene.add(p);
        commPackets.push({ mesh: p, curve, phase: k * 0.5 + i * 0.11, speed: 0.12 + i * 0.008 });
      }
    });
  }

  function makeSkyTexture(mode) {
    return canvasTexture((g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      if (mode === 'dusk') {
        grad.addColorStop(0, '#10091B');
        grad.addColorStop(0.5, '#2B154A');
        grad.addColorStop(0.84, '#6A2BB7');
        grad.addColorStop(1, '#261734');
      } else {
        grad.addColorStop(0, '#090412');
        grad.addColorStop(0.55, '#10091B');
        grad.addColorStop(0.86, '#23133B');
        grad.addColorStop(1, '#10091B');
      }
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    }, 64, 256);
  }

  function buildEnvironment() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#10091B');
    scene.fog = new THREE.FogExp2('#10091B', 0.0062);

    skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(125, 16, 10),
      new THREE.MeshBasicMaterial({ map: makeSkyTexture('night'), side: THREE.BackSide, depthWrite: false })
    );
    skyDome.userData.dynamic = true;
    scene.add(skyDome);

    hemiLight = new THREE.HemisphereLight('#e4d8f8', '#1d142c', 1.35);
    scene.add(hemiLight);
    sunLight = new THREE.DirectionalLight('#ffe8c6', 2.45);
    const sun = sunLight;
    sun.position.set(-22, 30, 24);
    scene.add(sun);

    const rim = new THREE.DirectionalLight('#AB75E5', 0.95);
    rim.position.set(24, 16, -22);
    scene.add(rim);

    buildArchitecture();

    const grid = new THREE.GridHelper(100, 50, '#263449', '#182436');
    grid.position.y = -0.865;
    grid.material.transparent = true;
    grid.material.opacity = 0.16;
    scene.add(grid);

    const count = 240;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 1] = Math.random() * 34;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 80 - 18;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    ambientParticles = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#a7b7cc', size: 0.045, transparent: true, opacity: 0.4, depthWrite: false }));
    scene.add(ambientParticles);
  }

  function flyTo(posVec, targetVec) {
    camGoal.pos.copy(posVec);
    camGoal.target.copy(targetVec);
    camGoal.active = true;
  }

  function focusFloor(f) {
    if (!controls || !camera) return;
    liftTargetY = (floorBase[f] || 0.35) + 1.2;
    const y = floorBase[f] + 1.7;
    flyTo(new THREE.Vector3(24, y + 5.5, 30), new THREE.Vector3(0, y, 0));
  }

  function focusAgent(id) {
    const o = agent3D[id];
    if (!o || !controls || !camera) return;
    const p = new THREE.Vector3();
    o.group.getWorldPosition(p);
    p.y += 1.05;
    flyTo(new THREE.Vector3(p.x + 5.2, p.y + 1.55, p.z + 6.4), p);
  }

  function resetCamera() {
    if (!controls || !camera) return;
    flyTo(new THREE.Vector3(28, 24, 44), new THREE.Vector3(-5, 8.2, 0));
  }

  function updateSelection() {
    Object.entries(agent3D).forEach(([id, o]) => {
      const sel = id === selectedAgent;
      o.selection.visible = sel;
      o.selection.material.opacity = sel ? 0.95 : 0;
      o.selection.scale.setScalar(sel ? 1.1 : 1);
      o.selection.updateMatrix();
      o.label.visible = showLabels || sel;
    });
  }

  function resize() {
    const wrap = document.getElementById('sceneWrap');
    if (!renderer || !camera || !wrap) return;
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function scheduleResize() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      resize();
    });
  }

  function pickAgent(e) {
    if (!raycaster || !sceneReady || !canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(pickMeshes, true)[0];
    if (!hit) return;
    let node = hit.object;
    while (node && !node.userData.agentId) node = node.parent;
    if (node?.userData.agentId) callbacks.onSelectAgent(node.userData.agentId);
  }

  function animate() {
    if (!viewActive || document.hidden) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.04);
    const t = clock.elapsedTime;

    // Smooth damped camera flight
    if (camGoal.active && camera && controls) {
      const k = 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(camGoal.pos, k);
      controls.target.lerp(camGoal.target, k);
      if (camera.position.distanceTo(camGoal.pos) < 0.08 && controls.target.distanceTo(camGoal.target) < 0.05) {
        camGoal.active = false;
      }
    }

    const now = performance.now();
    const orbitActive = isOrbiting || camGoal.active || (now - lastOrbitAt < 320);

    const simT0 = performance.now();
    if (!paused && !orbitActive) {
      simTick = (simTick + 1) & 1023;
      for (const a of agents) {
        const o = agent3D[a.id];
        if (!o || !o.floorGroup.visible) continue;
        if (o.mixer) {
          if (o.walk) {
            o.mixer.update(dt);
          } else {
            o.dtAcc += dt;
            if ((a.index & 3) === (simTick & 3)) {
              o.mixer.update(o.dtAcc);
              o.dtAcc = 0;
            }
          }
        }
        if (o.walk && o.curve) {
          const u = (t * 0.045 + o.phase) % 1;
          o.curve.getPoint(u, _tmpVec);
          o.curve.getTangent(u, _tmpTan);
          o.group.position.copy(_tmpVec);
          o.model.rotation.y = Math.atan2(_tmpTan.x, _tmpTan.z);
        } else {
          o.group.position.y = 0.05;
        }
        if (!o.walk && o.ring) {
          o.ring.material.opacity = a.state === 'RUNNING' ? 0.6 + 0.28 * Math.abs(Math.sin(t * 3 + o.phase)) : 0.74;
        }
      }
      if (liftCar) {
        liftCar.position.y += (liftTargetY - liftCar.position.y) * Math.min(1, 5.5 * dt);
      }
      if (roofCrystal) {
        roofCrystal.rotation.y = t * 0.45;
        roofCrystal.position.y = 23.15 + Math.sin(t * 1.6) * 0.14;
      }
      if (gyroRing1) { gyroRing1.rotation.z = t * 0.35; gyroRing1.rotation.y = t * 0.22; }
      if (gyroRing2) { gyroRing2.rotation.x = -t * 0.28; gyroRing2.rotation.z = t * 0.18; }
      if (coreHolo) {
        coreHolo.rotation.y = t * 0.7;
        coreHolo.rotation.x = t * 0.35;
        coreHolo.position.y = 1.15 + Math.sin(t * 2.1) * 0.08;
      }
      if (showFlows) {
        for (let i = 0; i < commPackets.length; i++) {
          const p = commPackets[i];
          const u = (t * p.speed + p.phase) % 1;
          p.curve.getPoint(u, _tmpVec);
          p.mesh.position.copy(_tmpVec);
          p.mesh.scale.setScalar(0.78 + 0.22 * Math.sin(t * 7 + p.phase));
        }
      }
      if (ambientParticles) ambientParticles.rotation.y = t * 0.002;
      for (let idx = 0; idx < dcFans.length; idx++) {
        dcFans[idx].rotation.y = t * (idx % 2 === 0 ? 5.5 : -5.5);
      }
      for (let i = 0; i < dcBlinkers.length; i++) {
        const b = dcBlinkers[i];
        b.mat.opacity = 0.45 + 0.55 * Math.abs(Math.sin(t * 3.2 + b.phase));
      }
      for (let i = 0; i < dcPackets.length; i++) {
        const p = dcPackets[i];
        const u = (t * 0.45 + p.phase) % 1;
        const x = p.dir > 0 ? (-12.2 - u * 6.6) : (-18.8 + u * 6.6);
        p.mesh.position.set(x, p.y, p.z);
      }
    }
    lastSimMs = +(performance.now() - simT0).toFixed(2);

    if (controls) controls.update();
    if (renderer && scene && camera) {
      const t0 = performance.now();
      renderer.render(scene, camera);
      lastRenderMs = +(performance.now() - t0).toFixed(2);
    }

    // Live FPS readout every 500ms
    fpsFrames++;
    const fpsNow = performance.now();
    if (fpsNow - fpsLast >= 500) {
      const fps = Math.round((fpsFrames * 1000) / (fpsNow - fpsLast));
      callbacks.onFps(fps);
      fpsFrames = 0;
      fpsLast = fpsNow;
    }
  }

  async function loadModels() {
    const names = ['Casual_2', 'Casual_Hoodie', 'Suit', 'Worker'];
    const loaded = {};
    if (!window.THREE || !THREE.GLTFLoader || !THREE.SkeletonUtils) throw new Error('Three.js o GLTFLoader no disponible');
    const loader = new THREE.GLTFLoader();
    for (const name of names) {
      try {
        const b64 = window.RAI_MODELS?.[name];
        if (!b64) continue;
        const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
        const gltf = await new Promise((resolve, reject) => loader.parse(bytes.buffer, '', resolve, reject));
        loaded[name] = gltf;
      } catch (err) {
        console.warn('Modelo ' + name + ' fallback:', err);
      }
    }
    return loaded;
  }

  async function init(cbs) {
    callbacks = { ...callbacks, ...cbs };
    try {
      if (!window.THREE || !THREE.OrbitControls) throw new Error('Three.js no disponible');
      const canvas = document.getElementById('raiScene');
      canvasEl = canvas;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(1);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.shadowMap.enabled = false;
      renderer.physicallyCorrectLights = false;

      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 180);
      camera.position.set(28, 24, 44);

      controls = new THREE.OrbitControls(camera, canvas);
      controls.target.set(-5, 8.2, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.22;
      controls.rotateSpeed = 1.0;
      controls.zoomSpeed = 1.35;
      controls.minDistance = 16;
      controls.maxDistance = 75;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.minPolarAngle = 0.12;
      controls.enablePan = true;
      controls.panSpeed = 0.75;
      controls.addEventListener('start', () => { camGoal.active = false; isOrbiting = true; lastOrbitAt = performance.now(); });
      controls.addEventListener('end', () => { isOrbiting = false; lastOrbitAt = performance.now(); });
      const onWheelOrbit = () => { lastOrbitAt = performance.now(); };
      canvas.addEventListener('wheel', onWheelOrbit, { passive: true });
      canvas._onWheelOrbit = onWheelOrbit;

      clock = new THREE.Clock();
      buildEnvironment();
      resize();
      window.addEventListener('resize', scheduleResize, { passive: true });

      raycaster = new THREE.Raycaster();
      mouse = new THREE.Vector2();
      canvas.addEventListener('click', pickAgent);
      canvas.addEventListener('dblclick', resetCamera);

      const models = await loadModels();
      for (const a of agents) addAvatar(a, models[a.model]);
      buildCommunication();
      sceneReady = true;

      callbacks.onStatus(`Torre 5 pisos activa · ${agents.length} unidades y Data Center`);
      callbacks.onMovingCount(agents.filter(a => a.moving).length);
      updateSelection();
      animate();
    } catch (err) {
      console.error(err);
      const fb = document.getElementById('fallback');
      if (fb) fb.style.display = 'block';
      callbacks.onStatus('Motor 3D no disponible · revisa WebGL o conexión');
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if (sceneReady && viewActive && !raf) {
      clock.start();
      animate();
    }
  });

  return {
    init,
    resize,
    setViewActive(active) {
      viewActive = Boolean(active);
      if (!viewActive) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else if (sceneReady && !document.hidden && !raf) {
        clock.start();
        scheduleResize();
        animate();
      }
    },
    focusFloor,
    focusAgent,
    resetCamera,
    setSelection(agentId, floor) {
      selectedAgent = agentId;
      selectedFloor = floor;
      liftTargetY = (floorBase[floor] || 0.35) + 1.2;
      if (sceneReady) updateSelection();
    },
    setIsolate(value, floor) {
      isolateFloor = value;
      selectedFloor = floor;
      Object.keys(floorGroups).forEach(k => {
        floorGroups[k].visible = !value || Number(k) === floor;
      });
      if (sceneReady) {
        if (value) focusFloor(floor);
        else resetCamera();
      }
      return isolateFloor;
    },
    toggleLabels() {
      showLabels = !showLabels;
      Object.values(agent3D).forEach(o => { if (o.label) o.label.visible = showLabels || o.group.userData.agentId === selectedAgent; });
      return showLabels;
    },
    toggleFlows() {
      showFlows = !showFlows;
      commLines.forEach(o => { o.visible = showFlows; });
      commPackets.forEach(o => { o.visible = showFlows; });
      return showFlows;
    },
    toggleRotate() {
      autoRotate = !autoRotate;
      if (controls) controls.autoRotate = autoRotate && !paused;
      return autoRotate;
    },
    getPerf() {
      if (!renderer) return null;
      return {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        programs: renderer.info.programs ? renderer.info.programs.length : 0,
        renderMs: lastRenderMs
      };
    },
    togglePause() {
      paused = !paused;
      if (controls) controls.autoRotate = autoRotate && !paused;
      return paused;
    },
    toggleAtmosphere() {
      atmosphereMode = atmosphereMode === 'night' ? 'dusk' : 'night';
      const isDusk = atmosphereMode === 'dusk';
      if (scene) {
        const bg = isDusk ? '#24123E' : '#10091B';
        scene.background.set(bg);
        if (scene.fog) scene.fog.color.set(bg);
      }
      if (skyDome) {
        skyDome.material.map?.dispose?.();
        skyDome.material.map = makeSkyTexture(atmosphereMode);
        skyDome.material.needsUpdate = true;
      }
      if (sunLight) {
        sunLight.color.set(isDusk ? '#ffbe7b' : '#ffe8c6');
        sunLight.intensity = isDusk ? 2.75 : 2.25;
        sunLight.position.set(isDusk ? -30 : -22, isDusk ? 18 : 30, isDusk ? 26 : 24);
      }
      if (hemiLight) {
        hemiLight.color.set(isDusk ? '#f5d2b8' : '#dbe8f5');
        hemiLight.intensity = isDusk ? 1.2 : 1.05;
      }
      return atmosphereMode;
    },
    setQualityMode(mode) {
      if (!renderer) return;
      renderer.setPixelRatio(mode === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);
      resize();
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      raf = 0;
      resizeRaf = 0;
      window.removeEventListener('resize', scheduleResize);
      if (canvasEl) {
        canvasEl.removeEventListener('click', pickAgent);
        canvasEl.removeEventListener('dblclick', resetCamera);
        if (canvasEl._onWheelOrbit) canvasEl.removeEventListener('wheel', canvasEl._onWheelOrbit);
      }
      if (controls) controls.dispose();
      if (renderer) renderer.dispose();
      sceneReady = false;
    },
    isReady: () => sceneReady
  };
})();
