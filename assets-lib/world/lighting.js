// world/lighting.js — Pencahayaan sinematik, langit, kabut, dan post-processing (Bloom)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { texSkyDome } from './textures.js';

export const MOODS = {
  siang: {
    sky: { top: '#2474D6', mid: '#78C2F8', bottom: '#E5F4FF', stars: 0, moon: false },
    fog: { color: '#CDE8FA', density: 0.011 },
    hemi: [0xCBE7FF, 0x5B7A4A, 1.05],
    sun: { color: 0xFFF7E4, intensity: 2.2, pos: [14, 24, 12] },
    rim: { color: 0x99CCFF, intensity: 0.45, pos: [-12, 8, -14] },
    clouds: true, exposure: 1.08, bloom: 0.22,
  },
  senja: {
    sky: { top: '#23204F', mid: '#C85B52', bottom: '#FFB56B', stars: 35, moon: false },
    fog: { color: '#C8775A', density: 0.015 },
    hemi: [0xFFAA75, 0x3D2B4C, 0.85],
    sun: { color: 0xFF8C42, intensity: 2.3, pos: [-16, 10, -10] },
    rim: { color: 0x7A6BFF, intensity: 0.55, pos: [12, 7, 10] },
    clouds: true, exposure: 1.05, bloom: 0.35,
  },
  malam: {
    sky: { top: '#070E22', mid: '#14284C', bottom: '#233D66', stars: 260, moon: true },
    fog: { color: '#14233C', density: 0.018 },
    hemi: [0x7CA6E8, 0x1D2838, 1.05],
    sun: { color: 0xC8DFFF, intensity: 1.85, pos: [12, 18, 14] },
    rim: { color: 0x629CFF, intensity: 0.85, pos: [-12, 10, -12] },
    clouds: false, exposure: 1.2, bloom: 0.45,
  },
  horor: {
    sky: { top: '#060D16', mid: '#122733', bottom: '#203E47', stars: 220, moon: true },
    fog: { color: '#152B33', density: 0.026 },
    hemi: [0x70A8BA, 0x1A2628, 1.0],
    sun: { color: 0xB8E2F0, intensity: 1.75, pos: [10, 16, 14] },
    rim: { color: 0x42E5C4, intensity: 0.72, pos: [-12, 8, -10] },
    clouds: false, exposure: 1.22, bloom: 0.5,
  },
  hujan: {
    sky: { top: '#0A101E', mid: '#17233B', bottom: '#26344F', stars: 0, moon: false },
    fog: { color: '#1A2438', density: 0.024 },
    hemi: [0x82A2DC, 0x202230, 1.05],
    sun: { color: 0xAEC9F5, intensity: 1.55, pos: [8, 16, 12] },
    rim: { color: 0xFF4EB0, intensity: 0.9, pos: [-10, 7, -8] },
    clouds: false, exposure: 1.2, bloom: 0.62,
  },
  ruang: {
    sky: { top: '#11161F', mid: '#18202B', bottom: '#18202B', stars: 0, moon: false },
    fog: { color: '#141A24', density: 0.018 },
    hemi: [0x9FB7D6, 0x262C34, 0.72],
    sun: { color: 0xE8F1FF, intensity: 1.25, pos: [5, 11, 6] },
    rim: { color: 0x4EC5FF, intensity: 0.45, pos: [-6, 6, -6] },
    clouds: false, exposure: 1.08, bloom: 0.45,
  },
  angkasa: {
    sky: { top: '#02030A', mid: '#050818', bottom: '#080D24', stars: 520, moon: false },
    fog: { color: '#050816', density: 0.006 },
    hemi: [0x5C84D6, 0x141224, 0.65],
    sun: { color: 0xFFF5E0, intensity: 2.35, pos: [18, 16, 10] },
    rim: { color: 0x4CA6FF, intensity: 0.7, pos: [-14, 6, -12] },
    clouds: false, exposure: 1.1, bloom: 0.52,
  },
};

export function createRenderer(canvas, w = 1080, h = 1920) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

export function createComposer(renderer, scene, camera, opts = {}) {
  const size = renderer.getSize(new THREE.Vector2());
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(size.x, size.y),
    opts.strength ?? 0.38,
    opts.radius ?? 0.45,
    opts.threshold ?? 0.96
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return { composer, bloom };
}

function makeLowPolyCloud(seed = 1, tint = 0xffffff) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.95, metalness: 0, flatShading: true });
  const parts = [
    [0, 0, 0, 1.5], [-1.3, -0.2, 0.2, 1.05], [1.4, -0.25, -0.1, 1.15],
    [0.4, 0.55, 0.2, 0.95], [-0.5, 0.35, -0.3, 0.85],
  ];
  parts.forEach(([x, y, z, r], i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
    m.position.set(x, y, z);
    m.scale.set(1.15, 0.72 + ((seed + i) % 3) * 0.08, 0.9);
    g.add(m);
  });
  return g;
}

export function applyMood(scene, moodName = 'siang', opts = {}) {
  const m = MOODS[moodName] || MOODS.siang;
  const envGroup = new THREE.Group();
  envGroup.name = 'envMood';

  // kabut
  scene.fog = new THREE.FogExp2(opts.fogColor ?? m.fog.color, opts.fogDensity ?? m.fog.density);
  scene.background = new THREE.Color(m.fog.color);

  // sky dome
  const skyTex = texSkyDome(m.sky);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(95, 24, 16), skyMat);
  envGroup.add(skyDome);

  // lampu hemisphere
  const hemi = new THREE.HemisphereLight(m.hemi[0], m.hemi[1], m.hemi[2]);
  envGroup.add(hemi);

  // lampu utama + bayangan lembut
  const sun = new THREE.DirectionalLight(m.sun.color, m.sun.intensity);
  sun.position.set(...m.sun.pos);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.shadowSize || 2048, opts.shadowSize || 2048);
  const d = opts.shadowSpan || 18;
  sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
  sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  envGroup.add(sun);

  // rim light
  const rim = new THREE.DirectionalLight(m.rim.color, m.rim.intensity);
  rim.position.set(...m.rim.pos);
  envGroup.add(rim);

  // awan low-poly (siang / senja)
  const clouds = [];
  if (m.clouds && opts.clouds !== false) {
    const tint = moodName === 'senja' ? 0xFFD0AE : 0xFFFFFF;
    const coords = [[-16, 15, -28, 1.5], [14, 17, -34, 1.9], [-4, 18, -40, 1.4], [24, 14, -22, 1.2], [-26, 16, -18, 1.3]];
    coords.forEach(([x, y, z, sc], i) => {
      const c = makeLowPolyCloud(i + 1, tint);
      c.position.set(x, y, z);
      c.scale.setScalar(sc);
      c.userData.baseX = x;
      c.userData.speed = 0.25 + (i % 3) * 0.12;
      envGroup.add(c);
      clouds.push(c);
    });
  }

  scene.add(envGroup);
  return {
    group: envGroup,
    sun,
    hemi,
    rim,
    exposure: m.exposure,
    bloom: m.bloom,
    animate(t) {
      clouds.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.12 * c.userData.speed) * 2.5;
      });
    },
  };
}
