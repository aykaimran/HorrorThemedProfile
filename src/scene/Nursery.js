import * as THREE from 'three';
import { blockTexture, dustSprite, eyeTexture, faceTexture, rng, wallpaperTexture, woodTexture } from './textures';

/*
  The haunted nursery: an original porcelain doll ("Annabelle") in a
  rocking chair, lit by a flickering bulb and the visitor's flashlight.
  Everything is built from real 3D geometry: no flat cut-outs.
*/

const HEAD_R = 0.2;

class Helix extends THREE.Curve {
  constructor(start, outward, length, radius, turns) {
    super();
    this.start = start;
    this.out = outward.clone().setY(0).normalize();
    this.side = new THREE.Vector3(-this.out.z, 0, this.out.x);
    this.length = length;
    this.radius = radius;
    this.turns = turns;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    const r = this.radius * (0.4 + t * 0.8); // ringlets widen as they fall
    return target
      .copy(this.start)
      .addScaledVector(this.out, Math.cos(a) * r + t * 0.05)
      .addScaledVector(this.side, Math.sin(a) * r)
      .setY(this.start.y - t * this.length);
  }
}

export default class Nursery {
  constructor(mount, { onPoke } = {}) {
    this.mount = mount;
    this.onPoke = onPoke;
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.lightsOn = false;
    this.steps = 0; // how many times she has crept closer
    this.mouse = new THREE.Vector2(0.3, 0);
    this.pointerSeen = false;
    this.disposables = [];
    this.clock = new THREE.Clock();
    this.pokeUntil = 0;
    this.darkUntil = 0;
    this.nextTwitch = 4;
    this.nextBlink = 2;
    this.visible = true;

    this.initRenderer();
    this.buildRoom();
    this.buildChair();
    this.buildDoll();
    this.buildProps();
    this.buildLights();
    this.bindEvents();
    this.resize();
    this.camera.position.copy(this.camBase);
    this.camera.lookAt(this.lookAt);
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  t(obj) {
    this.disposables.push(obj);
    return obj;
  }

  mat(params, Kind = THREE.MeshStandardMaterial) {
    return this.t(new Kind(params));
  }

  mesh(geo, mat, { cast = true, receive = false } = {}) {
    const m = new THREE.Mesh(this.t(geo), mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }

  initRenderer() {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.25;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.setClearColor(0x050403);
    this.renderer = r;
    this.mount.appendChild(r.domElement);
    r.domElement.style.display = 'block';

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x070504, 0.11);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.05, 40);
    this.camBase = new THREE.Vector3(0, 1.3, 4.6);
    this.lookAt = new THREE.Vector3(0.55, 0.85, -0.6);
  }

  buildRoom() {
    const floorTex = this.t(woodTexture());
    const floor = this.mesh(
      new THREE.PlaneGeometry(14, 14),
      this.mat({ map: floorTex, roughness: 0.85, color: 0x9c8b7a }),
      { cast: false, receive: true }
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const wallTex = this.t(wallpaperTexture());
    const wallMat = this.mat({ map: wallTex, roughness: 0.95, color: 0xa08f84 });
    const back = this.mesh(new THREE.PlaneGeometry(14, 6), wallMat, { cast: false, receive: true });
    back.position.set(0, 3, -2.3);
    this.scene.add(back);
    const left = this.mesh(new THREE.PlaneGeometry(14, 6), wallMat, { cast: false, receive: true });
    left.rotation.y = Math.PI / 2;
    left.position.set(-3.2, 3, 0);
    this.scene.add(left);

    // skirting board
    const skirtMat = this.mat({ color: 0x1c1310, roughness: 0.7 });
    const skirting = this.mesh(new THREE.BoxGeometry(14, 0.18, 0.05), skirtMat, { cast: false, receive: true });
    skirting.position.set(0, 0.09, -2.27);
    this.scene.add(skirting);

    // an empty picture frame, slightly crooked
    const frame = new THREE.Group();
    const frameMat = this.mat({ color: 0x3a2412, roughness: 0.45, metalness: 0.2 });
    const inner = this.mesh(new THREE.PlaneGeometry(0.62, 0.82), this.mat({ color: 0x0d0907, roughness: 1 }), { cast: false });
    frame.add(inner);
    [
      [0, 0.44, 0.76, 0.07],
      [0, -0.44, 0.76, 0.07],
      [0.35, 0, 0.07, 0.95],
      [-0.35, 0, 0.07, 0.95],
    ].forEach(([x, y, w, h]) => {
      const b = this.mesh(new THREE.BoxGeometry(w, h, 0.05), frameMat);
      b.position.set(x, y, 0.02);
      frame.add(b);
    });
    frame.position.set(-1.3, 1.95, -2.26);
    frame.rotation.z = 0.06;
    this.scene.add(frame);
  }

  buildChair() {
    const wood = this.mat({ color: 0x2a170d, roughness: 0.55, metalness: 0.05 });
    const chair = new THREE.Group();
    const seat = this.mesh(new THREE.BoxGeometry(0.72, 0.06, 0.62), wood);
    seat.position.y = 0.56;
    chair.add(seat);

    const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 12);
    [[-0.32, 0.26], [0.32, 0.26], [-0.32, -0.26], [0.32, -0.26]].forEach(([x, z]) => {
      const leg = this.mesh(cyl(0.025, 0.42), wood);
      leg.position.set(x, 0.35, z);
      chair.add(leg);
    });
    [-0.33, 0.33].forEach((x) => {
      const post = this.mesh(cyl(0.03, 1.05), wood);
      post.position.set(x, 1.05, -0.28);
      post.rotation.x = -0.12;
      chair.add(post);
      const knob = this.mesh(new THREE.SphereGeometry(0.045, 16, 12), wood);
      knob.position.set(x, 1.58, -0.35);
      chair.add(knob);
      // rockers
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x, 0.2, -0.62),
        new THREE.Vector3(x, -0.07, 0),
        new THREE.Vector3(x, 0.2, 0.62)
      );
      chair.add(this.mesh(new THREE.TubeGeometry(curve, 40, 0.025, 8), wood));
      // arm rest
      const arm = this.mesh(new THREE.BoxGeometry(0.05, 0.04, 0.56), wood);
      arm.position.set(x, 0.84, 0.0);
      chair.add(arm);
      const armPost = this.mesh(cyl(0.02, 0.28), wood);
      armPost.position.set(x, 0.7, 0.22);
      chair.add(armPost);
    });
    const rail = this.mesh(new THREE.BoxGeometry(0.72, 0.1, 0.04), wood);
    rail.position.set(0, 1.48, -0.34);
    rail.rotation.x = -0.12;
    chair.add(rail);
    for (let i = 0; i < 5; i++) {
      const sp = this.mesh(cyl(0.012, 0.86), wood);
      sp.position.set(-0.22 + i * 0.11, 1.02, -0.29);
      sp.rotation.x = -0.12;
      chair.add(sp);
    }

    this.chair = chair;
    this.chairBase = new THREE.Vector3(0.75, 0, -0.75);
    chair.position.copy(this.chairBase);
    chair.rotation.y = -0.35;
    this.scene.add(chair);
  }

  buildDoll() {
    const doll = new THREE.Group();
    doll.position.set(0, 0.59, 0.02);
    this.chair.add(doll);
    this.doll = doll;

    const dress = this.mat({ color: 0x3e0f14, roughness: 0.92, sheen: 1, sheenColor: new THREE.Color(0x7a2a30), sheenRoughness: 0.5 }, THREE.MeshPhysicalMaterial);
    const lace = this.mat({ color: 0xcdbfa8, roughness: 0.9 });
    const porcelain = { color: 0xe6d7c4, roughness: 0.36, clearcoat: 0.85, clearcoatRoughness: 0.25 };
    const skin = this.mat(porcelain, THREE.MeshPhysicalMaterial);
    const hair = this.mat({ color: 0x2b150d, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color(0x6b3a22) }, THREE.MeshPhysicalMaterial);
    const ribbon = this.mat({ color: 0x5a0c12, roughness: 0.4, clearcoat: 0.4 }, THREE.MeshPhysicalMaterial);
    const stocking = this.mat({ color: 0xd8ccbb, roughness: 0.95 });
    const shoe = this.mat({ color: 0x0b0908, roughness: 0.25, clearcoat: 1 }, THREE.MeshPhysicalMaterial);

    // Bell skirt, pushed forward because she is sitting
    const skirtPts = [
      [0.0, 0.0], [0.3, 0.0], [0.37, 0.04], [0.36, 0.12], [0.3, 0.24], [0.2, 0.36], [0.13, 0.44], [0.115, 0.5],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const skirt = this.mesh(new THREE.LatheGeometry(skirtPts, 64), dress);
    skirt.scale.set(1, 1, 1.25);
    skirt.position.z = 0.06;
    doll.add(skirt);
    const hem = this.mesh(new THREE.TorusGeometry(0.33, 0.025, 10, 64), lace);
    hem.rotation.x = Math.PI / 2;
    hem.scale.set(1, 1.25, 1);
    hem.position.set(0, 0.03, 0.06);
    doll.add(hem);
    // ruffled petticoat peeking out
    const ruffle = this.mesh(new THREE.TorusGeometry(0.31, 0.03, 6, 48), lace);
    ruffle.rotation.x = Math.PI / 2;
    ruffle.scale.set(1, 1.25, 0.6);
    ruffle.position.set(0, -0.01, 0.06);
    doll.add(ruffle);

    // Bodice, collar and neck
    const bodice = this.mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.2, 32), dress);
    bodice.position.y = 0.56;
    doll.add(bodice);
    const collar = this.mesh(new THREE.TorusGeometry(0.085, 0.032, 10, 32), lace);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.66;
    doll.add(collar);
    const brooch = this.mesh(new THREE.SphereGeometry(0.022, 16, 12), ribbon);
    brooch.position.set(0, 0.64, 0.11);
    doll.add(brooch);
    const neck = this.mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.08, 16), skin);
    neck.position.y = 0.7;
    doll.add(neck);

    // Arms: puffed sleeves, sleeves, porcelain forearms, hands in the lap
    [-1, 1].forEach((s) => {
      const puff = this.mesh(new THREE.SphereGeometry(0.075, 24, 16), dress);
      puff.position.set(s * 0.14, 0.6, 0);
      puff.scale.set(1, 0.9, 1);
      doll.add(puff);
      const upper = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.15, 0.58, 0),
        new THREE.Vector3(s * 0.19, 0.46, 0.05),
        new THREE.Vector3(s * 0.18, 0.4, 0.1),
      ]);
      doll.add(this.mesh(new THREE.TubeGeometry(upper, 20, 0.04, 12), dress));
      const cuff = this.mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 20), lace);
      cuff.position.set(s * 0.18, 0.4, 0.1);
      cuff.rotation.x = 1.2;
      doll.add(cuff);
      const fore = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.18, 0.4, 0.1),
        new THREE.Vector3(s * 0.13, 0.37, 0.18),
        new THREE.Vector3(s * 0.06, 0.37, 0.24),
      ]);
      doll.add(this.mesh(new THREE.TubeGeometry(fore, 20, 0.03, 12), skin));
      const hand = this.mesh(new THREE.SphereGeometry(0.036, 20, 16), skin);
      hand.position.set(s * 0.05, 0.37, 0.25);
      hand.scale.set(1, 0.75, 1.15);
      doll.add(hand);
    });

    // Legs hanging over the seat edge
    [-1, 1].forEach((s) => {
      const leg = this.mesh(new THREE.CapsuleGeometry(0.035, 0.26, 8, 16), stocking);
      leg.position.set(s * 0.09, -0.08, 0.36);
      leg.rotation.x = 0.12;
      doll.add(leg);
      const sh = this.mesh(new THREE.SphereGeometry(0.05, 20, 16), shoe);
      sh.scale.set(0.85, 0.6, 1.5);
      sh.position.set(s * 0.09, -0.25, 0.41);
      doll.add(sh);
      const strap = this.mesh(new THREE.TorusGeometry(0.038, 0.006, 6, 20), shoe);
      strap.position.set(s * 0.09, -0.22, 0.4);
      strap.rotation.x = Math.PI / 2;
      doll.add(strap);
    });

    // Head on a pivot at the neck so it can turn and tilt
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.72, 0);
    doll.add(pivot);
    this.headPivot = pivot;
    const head = new THREE.Group();
    head.position.y = 0.19;
    pivot.add(head);
    this.head = head;

    const faceMat = this.mat({ ...porcelain, color: 0xffffff, map: this.t(faceTexture()) }, THREE.MeshPhysicalMaterial);
    const skull = this.mesh(new THREE.SphereGeometry(HEAD_R, 96, 64), faceMat);
    skull.scale.set(1, 1.06, 0.97);
    head.add(skull);

    // Glass eyes (they follow you) with heavy porcelain lids
    const eyeTex = this.t(eyeTexture());
    this.eyeMat = this.mat(
      { map: eyeTex, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, emissive: 0x000000 },
      THREE.MeshPhysicalMaterial
    );
    const lidMat = this.mat({ ...porcelain, color: 0xd8c4ae }, THREE.MeshPhysicalMaterial);
    this.eyes = [];
    this.lids = [];
    const lon = 0.3;
    const lat = 0.06;
    [-1, 1].forEach((s) => {
      const dir = new THREE.Vector3(Math.sin(s * lon) * Math.cos(lat), Math.sin(lat), Math.cos(s * lon) * Math.cos(lat));
      const pos = dir.clone().multiplyScalar(HEAD_R - 0.03);
      pos.y *= 1.06;
      pos.z *= 0.97;
      const eye = this.mesh(new THREE.SphereGeometry(0.052, 40, 28), this.eyeMat, { cast: false });
      eye.position.copy(pos);
      head.add(eye);
      this.eyes.push(eye);

      const lidPivot = new THREE.Group();
      lidPivot.position.copy(pos);
      // point the lid's +z outward along the eye direction (head-local, no world maths needed)
      lidPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
      head.add(lidPivot);
      const lid = this.mesh(new THREE.SphereGeometry(0.055, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), lidMat, { cast: false });
      lid.rotation.x = -0.1; // wide-open glass stare
      lidPivot.add(lid);
      this.lids.push(lid);
    });

    // Hair: a cap tilted back off the forehead, covered in tight curls
    const hairCap = new THREE.Group();
    hairCap.rotation.x = -0.5;
    head.add(hairCap);
    const cap = this.mesh(new THREE.SphereGeometry(HEAD_R + 0.012, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.56), hair);
    cap.scale.set(1.02, 1.08, 1.02);
    hairCap.add(cap);
    const curlGeo = this.t(new THREE.SphereGeometry(1, 12, 10));
    const curlRand = rng(17);
    for (let i = 0; i < 150; i++) {
      // spread evenly-ish over the cap, denser along the hairline
      const theta = Math.PI * (0.06 + Math.pow(curlRand(), 0.6) * 0.5);
      const phi = curlRand() * Math.PI * 2;
      const r = HEAD_R + 0.016;
      const curl = new THREE.Mesh(curlGeo, hair);
      curl.castShadow = true;
      const size = 0.022 + curlRand() * 0.016;
      curl.scale.set(size, size * 0.8, size);
      curl.position.set(
        Math.sin(theta) * Math.cos(phi) * r * 1.02,
        Math.cos(theta) * r * 1.08,
        Math.sin(theta) * Math.sin(phi) * r * 1.02
      );
      hairCap.add(curl);
    }
    const rand = rng(41);
    for (let i = 0; i < 18; i++) {
      // ringlets go around the sides and back, never over the face
      const a = Math.PI * (0.32 + (i / 17) * 1.36) + (rand() - 0.5) * 0.08;
      const out = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); // a = 0 is the face, a = PI the back
      const start = out.clone().multiplyScalar(HEAD_R * 0.92);
      start.y = 0.02 - rand() * 0.04;
      const curve = new Helix(start, out, 0.3 + rand() * 0.16, 0.03, 3 + rand() * 1.5);
      head.add(this.mesh(new THREE.TubeGeometry(curve, 90, 0.017, 8), hair));
    }

    // Ribbon bow
    const bow = new THREE.Group();
    [-1, 1].forEach((s) => {
      const loop = this.mesh(new THREE.SphereGeometry(0.06, 20, 14), ribbon);
      loop.scale.set(1.3, 0.75, 0.35);
      loop.position.x = s * 0.07;
      loop.rotation.z = s * 0.35;
      bow.add(loop);
      const tail = this.mesh(new THREE.BoxGeometry(0.03, 0.14, 0.008), ribbon);
      tail.position.set(s * 0.03, -0.08, 0);
      tail.rotation.z = s * 0.3;
      bow.add(tail);
    });
    bow.add(this.mesh(new THREE.SphereGeometry(0.028, 16, 12), ribbon));
    bow.position.set(0.12, 0.17, 0.04);
    bow.rotation.set(-0.3, 0.4, -0.55);
    head.add(bow);
  }

  buildProps() {
    // Alphabet blocks on the floor spell what's haunting this house
    const letters = [
      ['B', '#5b1015', [-0.35, 0.07, 0.35], 0.4],
      ['U', '#2b3a28', [-0.13, 0.07, 0.5], -0.25],
      ['G', '#5b1015', [0.07, 0.07, 0.42], 0.15],
    ];
    const geo = this.t(new THREE.BoxGeometry(0.14, 0.14, 0.14));
    letters.forEach(([l, c, p, r]) => {
      const m = this.mat({ map: this.t(blockTexture(l, c)), roughness: 0.75 });
      const b = new THREE.Mesh(geo, m);
      b.castShadow = b.receiveShadow = true;
      b.position.set(...p);
      b.rotation.y = r;
      this.scene.add(b);
    });
    // one fallen block
    const fallen = new THREE.Mesh(geo, this.mat({ map: this.t(blockTexture('?', '#5b1015')), roughness: 0.75 }));
    fallen.castShadow = true;
    fallen.position.set(0.32, 0.07, 0.75);
    fallen.rotation.set(0, 0.8, Math.PI / 2);
    this.scene.add(fallen);

    // Dust motes
    const count = 450;
    const pos = new Float32Array(count * 3);
    const rand = rng(99);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 6;
      pos[i * 3 + 1] = rand() * 3;
      pos[i * 3 + 2] = (rand() - 0.5) * 4;
    }
    const g = this.t(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(
      g,
      this.mat(
        { map: this.t(dustSprite()), size: 0.025, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9b0 },
        THREE.PointsMaterial
      )
    );
    this.scene.add(this.dust);
  }

  buildLights() {
    this.ambient = new THREE.HemisphereLight(0x7a6050, 0x120a07, 0.4);
    this.scene.add(this.ambient);

    // Hanging bulb
    const bulbPos = new THREE.Vector3(1.55, 2.45, -0.2);
    const cord = this.mesh(new THREE.CylinderGeometry(0.006, 0.006, 3, 6), this.mat({ color: 0x0a0807 }), { cast: false });
    cord.position.set(bulbPos.x, bulbPos.y + 1.55, bulbPos.z);
    this.scene.add(cord);
    this.bulbMat = this.mat({ color: 0xffd9a0, emissive: 0xffb060, emissiveIntensity: 2.2 });
    const bulb = this.mesh(new THREE.SphereGeometry(0.055, 16, 12), this.bulbMat, { cast: false });
    bulb.position.copy(bulbPos);
    this.scene.add(bulb);
    this.bulb = new THREE.PointLight(0xffa860, 7, 9, 1.7);
    this.bulb.position.copy(bulbPos).add(new THREE.Vector3(0, -0.08, 0));
    this.scene.add(this.bulb);

    // The visitor's flashlight
    this.torch = new THREE.SpotLight(0xfff1d6, 38, 12, 0.32, 0.55, 1.5);
    this.torch.castShadow = true;
    this.torch.shadow.mapSize.set(1024, 1024);
    this.torch.shadow.bias = -0.0015;
    this.scene.add(this.torch);
    this.scene.add(this.torch.target);
  }

  bindEvents() {
    this.ray = new THREE.Raycaster();
    this.onMove = (e) => {
      const r = this.renderer.domElement.getBoundingClientRect();
      this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.pointerSeen = true;
    };
    this.onClick = (e) => {
      const r = this.renderer.domElement.getBoundingClientRect();
      const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(p, this.camera);
      if (this.ray.intersectObject(this.doll, true).length) this.poke();
    };
    window.addEventListener('pointermove', this.onMove, { passive: true });
    this.renderer.domElement.addEventListener('click', this.onClick);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.mount);
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
    this.io.observe(this.mount);
  }

  resize() {
    const { width, height } = this.mount.getBoundingClientRect();
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = width / height;
    // on tall phone screens, centre the doll and step back
    const narrow = width / height < 0.9;
    this.camBase.set(narrow ? 0.55 : 0, narrow ? 1.0 : 1.3, narrow ? 5.6 : 4.6);
    this.lookAt.set(narrow ? 0.6 : 0.55, narrow ? 0.25 : 0.85, -0.6);
    this.camera.fov = narrow ? 46 : 38;
    this.camera.updateProjectionMatrix();
  }

  /* Public controls */
  poke() {
    const now = this.clock.elapsedTime;
    if (now < this.pokeUntil) return;
    this.darkUntil = now + 0.35;
    this.pokeUntil = now + 1.8;
    this.onPoke?.();
  }

  creepCloser() {
    if (this.steps >= 3) return false;
    this.steps += 1;
    return true;
  }

  setLightsOn(on) {
    this.lightsOn = on;
  }

  loop() {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visible) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const calm = this.reduceMotion || this.lightsOn;
    // frame-rate independent easing: k(0.04) behaves the same at 30 or 144 fps
    const k = (f) => 1 - Math.pow(1 - f, dt * 60);

    // idle visitors: let the flashlight wander by itself
    const m = this.pointerSeen ? this.mouse : new THREE.Vector2(Math.sin(t * 0.4) * 0.5 + 0.2, Math.sin(t * 0.27) * 0.2);

    // Camera breathes and leans with the cursor
    const cam = this.camera.position;
    cam.x += (this.camBase.x + m.x * 0.25 - cam.x) * k(0.04);
    cam.y += (this.camBase.y + m.y * 0.12 + (calm ? 0 : Math.sin(t * 0.8) * 0.015) - cam.y) * k(0.04);
    cam.z = this.camBase.z;
    this.camera.lookAt(this.lookAt);

    // She creeps closer each time you come back
    const targetZ = this.chairBase.z + this.steps * 0.55;
    const targetX = this.chairBase.x - this.steps * 0.18;
    this.chair.position.z += (targetZ - this.chair.position.z) * k(0.02);
    this.chair.position.x += (targetX - this.chair.position.x) * k(0.02);

    // Rocking
    this.chair.rotation.x = calm ? 0 : Math.sin(t * 0.9) * 0.05;

    // Flashlight aims where the cursor points
    this.ray.setFromCamera(m, this.camera);
    const aim = this.ray.ray.at(4.2, new THREE.Vector3());
    this.torch.position.copy(cam).add(new THREE.Vector3(0.25, -0.2, 0));
    this.torch.target.position.lerp(aim, k(0.15));

    // Head turns slowly toward you; eyes follow instantly
    const gaze = this.ray.ray.at(0.3, new THREE.Vector3()); // just in front of the viewer, so she always looks at you
    const poked = t < this.pokeUntil;
    const local = this.headPivot.parent.worldToLocal(gaze.clone());
    const yaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -0.75, 0.75);
    const pitch = THREE.MathUtils.clamp(-Math.atan2(local.y - 0.9, Math.hypot(local.x, local.z)) * 0.6, -0.25, 0.3);
    const speed = k(poked ? 0.35 : 0.025);
    this.headPivot.rotation.y += (yaw - this.headPivot.rotation.y) * speed;
    this.headPivot.rotation.x += (pitch - this.headPivot.rotation.x) * speed;

    // Occasional twitch of the head
    let tilt = 0.14;
    if (!calm && t > this.nextTwitch) {
      if (t > this.nextTwitch + 0.25) this.nextTwitch = t + 5 + Math.random() * 7;
      else tilt = -0.32;
    }
    this.headPivot.rotation.z += (tilt - this.headPivot.rotation.z) * (tilt < 0 ? 0.6 : 0.08);

    this.eyes.forEach((eye) => eye.lookAt(gaze));

    // Blinking (slow, and not quite together)
    if (t > this.nextBlink + 0.5) this.nextBlink = t + 2.5 + Math.random() * 4;
    this.lids.forEach((lid, i) => {
      const bt = t - this.nextBlink - i * 0.06;
      const closed = bt > 0 && bt < 0.22 ? 1 : 0;
      lid.rotation.x += ((closed ? 1.55 : -0.1) - lid.rotation.x) * 0.45;
    });

    // Eyes glow red briefly after being poked
    this.eyeMat.emissive.setRGB(poked ? 0.45 * (this.pokeUntil - t) : 0, 0, 0);

    // Bulb flicker: mostly steady, sometimes it stutters
    let flick = 1;
    if (!calm) {
      const n = Math.sin(t * 13.1) * Math.sin(t * 7.3) * Math.sin(t * 2.1);
      if (n > 0.55) flick = 0.15 + Math.random() * 0.5;
      else flick = 0.9 + Math.random() * 0.1;
    }
    const dark = t < this.darkUntil;
    this.bulb.intensity = dark ? 0 : (this.lightsOn ? 14 : 7) * flick;
    this.bulbMat.emissiveIntensity = dark ? 0.05 : 2.2 * flick;
    this.torch.intensity = dark ? 0 : this.lightsOn ? 20 : 38;
    this.ambient.intensity = this.lightsOn ? 1.6 : 0.4;
    this.scene.fog.density = this.lightsOn ? 0.04 : 0.11;

    // Dust drifts down slowly
    if (!this.reduceMotion) {
      this.dust.rotation.y += dt * 0.01;
      this.dust.position.y = Math.sin(t * 0.1) * 0.1;
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this.onMove);
    this.renderer.domElement.removeEventListener('click', this.onClick);
    this.ro.disconnect();
    this.io.disconnect();
    this.disposables.forEach((d) => d.dispose?.());
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
