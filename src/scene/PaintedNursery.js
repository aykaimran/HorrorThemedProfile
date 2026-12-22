import * as THREE from 'three';
import Nursery from './Nursery';

/*
  The title-screen staging of the nursery. The name is painted on the wall with the doll
  sitting between the two words, the flashlight comes from the floor so her
  shadow climbs the wallpaper, and a second message only shows in the dark.
*/

const paint = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

function word(text) {
  return paint(1400, 640, (g) => {
    g.fillStyle = '#efe2c8';
    g.textAlign = 'center';
    g.font = '430px "IM Fell English"';
    const k = Math.min(1, 1340 / g.measureText(text).width);
    g.font = `${430 * k}px "IM Fell English"`;
    g.fillText(text, 700, 400);
    // paint runs, starting only where there is paint
    const px = g.getImageData(0, 0, 1400, 640).data;
    for (let i = 0; i < 46; i++) {
      const x = 40 + ((i * 397) % 1320);
      let y = 600;
      while (y > 60 && px[(y * 1400 + x) * 4 + 3] < 200) y -= 3;
      if (y <= 60) continue;
      const len = 18 + ((i * 71) % 130);
      const w = 3 + (i % 4);
      g.fillRect(x, y - 6, w, len);
      g.beginPath();
      g.arc(x + w / 2, y - 6 + len, w * 0.9, 0, 7);
      g.fill();
    }
    // the plaster has worn through in places
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 1500; i++) {
      g.globalAlpha = 0.25 + ((i * 13) % 60) / 100;
      g.beginPath();
      g.arc((i * 733.7) % 1400, (i * 291.3) % 640, 0.6 + ((i * 7) % 26) / 9, 0, 7);
      g.fill();
    }
  });
}

function secret() {
  return paint(2048, 1024, (g) => {
    g.strokeStyle = g.fillStyle = '#d8191c';
    g.shadowColor = '#ff2010';
    g.shadowBlur = 26;
    g.textAlign = 'center';
    g.font = '300px "Reenie Beanie"';
    g.save();
    g.translate(470, 420);
    g.rotate(-0.07);
    g.fillText("don't", 0, 0);
    g.fillText('debug', 40, 230);
    g.restore();
    g.save();
    g.translate(1580, 500);
    g.rotate(0.06);
    g.font = '400px "Reenie Beanie"';
    g.fillText('alone', 0, 0);
    g.restore();
    // days counted on the wallpaper
    g.lineWidth = 7;
    g.lineCap = 'round';
    for (let n = 0; n < 7; n++) {
      const x = 1270 + (n % 4) * 165;
      const y = 640 + ((n / 4) | 0) * 122;
      g.beginPath();
      for (let i = 0; i < 4; i++) {
        g.moveTo(x + i * 24, y + ((i * 7) % 11));
        g.lineTo(x + i * 24 + 5, y + 92 - ((i * 5) % 9));
      }
      if (n < 6) {
        g.moveTo(x - 16, y + 74);
        g.lineTo(x + 92, y + 16);
      }
      g.stroke();
    }
  });
}

export default class PaintedNursery extends Nursery {
  static async load() {
    await Promise.all(['430px "IM Fell English"', '300px "Reenie Beanie"'].map((f) => document.fonts.load(f, 'AykaImrandebugl')));
  }

  initRenderer() {
    super.initRenderer();
    this.lit = 1; // eases to 0 when the flashlight is switched off
    this.torchOn = true;
    // relight the scene after the base class has set it up, just before each frame is drawn
    const draw = this.renderer.render.bind(this.renderer);
    this.renderer.render = (s, c) => {
      this.relight();
      draw(s, c);
    };
  }

  buildRoom() {
    super.buildRoom();
    // widen the room and take the picture frame down: the wall belongs to the name now
    this.scene.children.forEach((o) => {
      if (o.isMesh && o.position.x === -3.2) o.position.x = -5.2;
      if (o.isGroup) o.visible = false;
    });
    const wall = (tex, w, h, Kind, extra) => {
      const m = new THREE.Mesh(
        this.t(new THREE.PlaneGeometry(w, h)),
        this.mat({ map: this.t(tex), transparent: true, depthWrite: false, ...extra }, Kind)
      );
      m.position.z = -2.285;
      this.scene.add(m);
      return m;
    };
    this.words = ['Ayka', 'Imran'].map((s) => {
      const tex = word(s);
      const m = wall(tex, 3.3, 1.51, THREE.MeshStandardMaterial, { roughness: 0.75, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.1 });
      m.receiveShadow = true;
      return m;
    });
    this.secret = wall(secret(), 7.6, 3.8, THREE.MeshBasicMaterial, { opacity: 0, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
  }

  buildChair() {
    super.buildChair();
    this.chairBase.set(0, 0, 0.15);
    this.chair.position.copy(this.chairBase);
    this.chair.rotation.y = -0.12;
  }

  buildProps() {
    super.buildProps();
    // blocks to one side, out from under her feet
    this.scene.children.filter((o) => o.isMesh && Math.abs(o.position.y - 0.07) < 0.001).forEach((o) => {
      o.position.x -= 1.05;
      o.position.z += 0.55;
    });
  }

  resize() {
    super.resize();
    const a = this.camera.aspect;
    const tall = a < 0.95;
    this.camBase.set(0, tall ? 1.35 : 1.1, tall ? 6 : 4.5);
    this.lookAt.set(0, tall ? 1.55 : 1.2, -1);
    this.camera.fov = tall ? 44 : 36;
    this.camera.updateProjectionMatrix();
    // how much wall is in view, so the name always fits
    const half = Math.tan((this.camera.fov * Math.PI) / 360) * (this.camBase.z + 2.3) * a;
    const [first, last] = this.words;
    if (tall) {
      const s = Math.min(1, (half * 1.8) / 3.3);
      first.position.set(0, 2.98, first.position.z);
      last.position.set(0, 2.42, last.position.z);
      first.scale.setScalar(s * 0.8);
      last.scale.setScalar(s * 0.86);
      this.secret.scale.setScalar((half * 1.9) / 7.6);
      this.secret.position.y = 2.75;
    } else {
      const s = Math.min(1.12, (half - 0.75) / 3.3);
      const x = 0.62 + 1.65 * s;
      first.position.set(-x, 1.62, first.position.z);
      last.position.set(x, 1.62, last.position.z);
      first.scale.setScalar(s);
      last.scale.setScalar(s);
      this.secret.scale.setScalar(Math.min(1, (half * 1.92) / 7.6));
      this.secret.position.y = 1.62;
    }
  }

  setTorch(on) {
    this.torchOn = on;
  }

  creepCloser() {
    if (!super.creepCloser()) return false;
    // she comes straight at you here, in smaller steps, so she never hides the whole name
    this.chairBase.x += 0.18;
    this.chairBase.z -= 0.25;
    return true;
  }

  relight() {
    const t = this.clock.elapsedTime;
    this.lit += ((this.torchOn ? 1 : 0) - this.lit) * (this.torchOn ? 0.25 : 0.4);
    const k = this.lit;
    const cut = t < this.darkUntil; // the short blackout after she is poked

    // The old bulb's flicker, as a 0..1 value, now also felt across the wall
    const bulbFlick = Math.min(1, this.bulb.intensity / 7);
    // ...and the stutter the old title had: two quick dips every seven seconds
    let titleFlick = 1;
    if (!this.reduceMotion) {
      const p = (t % 7) / 7;
      if (p > 0.93 && p < 0.945) titleFlick = 0.4;
      else if (p > 0.96 && p < 0.975) titleFlick = 0.15;
    }
    const power = cut ? 0 : (0.35 + 0.65 * bulbFlick) * titleFlick;

    // the flashlight is held low and close, so she throws a huge shadow
    const m = this.pointerSeen ? this.mouse : { x: Math.sin(t * 0.5) * 0.45, y: 0.15 };
    this.torch.position.set(m.x * -1.1, 0.35, 3.1);
    this.torch.angle = 0.52;
    this.torch.penumbra = 0.7;
    this.torch.decay = 0.35; // an even beam: the wall gets as much light as she does
    const half = Math.tan((this.camera.fov * Math.PI) / 360) * 6.8;
    this.torch.target.position.set(m.x * half * this.camera.aspect, this.lookAt.y + m.y * half, -2.3);
    this.torch.intensity *= 0.3 * k * (0.55 + 0.45 * power);
    this.bulb.intensity *= k;
    this.bulbMat.emissiveIntensity *= k;
    this.ambient.intensity *= (0.12 + 0.95 * k) * (0.3 + 0.7 * power);
    this.words.forEach((w) => {
      w.material.emissiveIntensity = 0.42 * k * power;
      w.material.opacity = k; // unlit paint must not cover the message underneath
      w.visible = k > 0.02;
    });
    const dark = 1 - k;
    this.secret.material.opacity = dark * (0.86 + Math.sin(t * 9) * 0.05);
    if (dark > 0.05) this.eyeMat.emissive.setRGB(0.9 * dark, 0.02 * dark, 0.02 * dark);
  }
}
