/**
 * KOPI KITA - CINEMATIC 3D COFFEE HERO
 * Interactive 3D Coffee Cup (Three.js)
 * Features:
 * - 360-degree smooth Y-axis auto-rotation + mouse/touch drag interaction
 * - Natural sine-wave floating bounce
 * - 10 Orbiting roasted coffee beans in 3D planetary trajectories
 * - Orbiting deep maroon satin ribbon
 * - Frosted condensation & ice cubes
 * - 3 Beverage variants with smooth GSAP color transitions
 */

(function () {
  'use strict';

  const VARIANTS = [
    {
      id: 'kopi-susu',
      name: 'Kopi Susu',
      liquidColor: 0x42200E,
      creamColor: 0xF3E0CD
    },
    {
      id: 'caramel-coffee',
      name: 'Caramel Coffee',
      liquidColor: 0x542B10,
      creamColor: 0xF7DDB0
    },
    {
      id: 'aren-coffee',
      name: 'Aren Coffee',
      liquidColor: 0x301507,
      creamColor: 0xECD5BD
    }
  ];

  let currentVariantIndex = 0;
  let isTransitioning = false;

  let scene, camera, renderer;
  let container;
  let cupGroup;
  let liquidMesh, liquidTopMesh;
  let cupMesh, lidMesh, rimMesh;
  let beansGroup;
  let ribbonMesh;
  let iceCubes = [];
  let isDragging = false;
  let previousMousePosition = { x: 0, y: 0 };
  let targetRotationY = 0;
  let currentRotationY = 0;
  let floatClock = 0;

  function init() {
    container = document.getElementById('hero-3d-canvas-container');
    if (!container) return;

    container.innerHTML = '';

    const width = container.clientWidth || window.innerWidth * 0.55;
    const height = container.clientHeight || 650;

    // Scene
    scene = new THREE.Scene();

    // Camera
    camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.set(0, 0.35, 4.4);

    // Renderer
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xFFF8F0, 1.3);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xFFF0DD, 2.8);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xFFDFBD, 2.2);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xD6B898, 1.2);
    fillLight.position.set(-3, -1, 2);
    scene.add(fillLight);

    const bottomWarm = new THREE.PointLight(0xF5A842, 1.6, 8);
    bottomWarm.position.set(0, -2.5, 1.5);
    scene.add(bottomWarm);

    // Cup Group
    cupGroup = new THREE.Group();
    scene.add(cupGroup);

    buildCupModel();
    buildOrbitingBeans();
    buildOrbitingRibbon();

    // Elegant tilt angle matching hero composition
    cupGroup.position.set(0.12, -0.15, 0);
    cupGroup.rotation.z = -0.09;
    cupGroup.rotation.x = 0.08;

    setupEvents();
    setupVariantButtons();
    animate();
  }

  function createLogoTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 1024, 512);

    // Maroon Heart Icon
    ctx.save();
    ctx.translate(512, 130);
    ctx.strokeStyle = '#6E1313';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-50, -40, -80, 20, 0, 80);
    ctx.bezierCurveTo(80, 20, 50, -40, 0, 20);
    ctx.stroke();
    ctx.restore();

    // Bold Script Text
    ctx.fillStyle = '#5A1212';
    ctx.font = 'bold 96px "Kaushan Script", "Playfair Display", Georgia, cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
    ctx.shadowBlur = 8;
    ctx.fillText('Kopi Kita', 512, 260);

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  }

  function createLatteSwirlTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0.0, '#3E1B0A');
    grad.addColorStop(0.25, '#783A16');
    grad.addColorStop(0.52, '#EAD3B9');
    grad.addColorStop(0.78, '#54280E');
    grad.addColorStop(1.0, '#260F05');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 30; i++) {
      ctx.save();
      ctx.beginPath();
      const sx = Math.random() * 1024;
      const sy = 180 + Math.random() * 640;
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + (Math.random() - 0.5) * 350, sy + (Math.random() - 0.5) * 200,
        sx + (Math.random() - 0.5) * 350, sy + (Math.random() - 0.5) * 200,
        sx + (Math.random() - 0.5) * 250, sy + 100 + Math.random() * 200
      );
      ctx.strokeStyle = (i % 2 === 0) ? 'rgba(252, 242, 228, 0.42)' : 'rgba(48, 18, 6, 0.38)';
      ctx.lineWidth = 16 + Math.random() * 28;
      ctx.lineCap = 'round';
      ctx.filter = 'blur(12px)';
      ctx.stroke();
      ctx.restore();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  function createBeanGeometry() {
    const geom = new THREE.SphereGeometry(0.14, 26, 20);
    geom.scale(1.35, 0.88, 0.95);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      if (z > 0 && Math.abs(y) < 0.08) {
        const factor = 1 - Math.abs(x) / 0.18;
        if (factor > 0) z -= 0.065 * factor;
      }
      pos.setXYZ(i, x, y, z);
    }
    geom.computeVertexNormals();
    return geom;
  }

  function buildCupModel() {
    const cupHeight = 2.45;
    const topRadius = 0.98;
    const bottomRadius = 0.68;

    // 1. Inner Liquid
    const liquidGeom = new THREE.CylinderGeometry(topRadius * 0.96, bottomRadius * 0.96, cupHeight * 0.90, 64, 16, false);
    const latteTex = createLatteSwirlTexture();
    const liquidMat = new THREE.MeshStandardMaterial({
      map: latteTex,
      roughness: 0.28,
      metalness: 0.08
    });
    liquidMesh = new THREE.Mesh(liquidGeom, liquidMat);
    liquidMesh.position.y = -cupHeight * 0.05;
    cupGroup.add(liquidMesh);

    // Cream Top
    const topGeom = new THREE.CircleGeometry(topRadius * 0.96, 48);
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xF3E0CD,
      roughness: 0.35,
      metalness: 0.05
    });
    liquidTopMesh = new THREE.Mesh(topGeom, topMat);
    liquidTopMesh.rotation.x = -Math.PI / 2;
    liquidTopMesh.position.y = -cupHeight * 0.05 + (cupHeight * 0.90) / 2;
    cupGroup.add(liquidTopMesh);

    // 2. Ice Cubes floating
    const iceGeom = new THREE.BoxGeometry(0.38, 0.36, 0.38);
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xF0F7FD,
      transparent: true,
      opacity: 0.85,
      roughness: 0.12,
      transmission: 0.88,
      ior: 1.31
    });

    const icePos = [
      { x: -0.26, y: 0.94, z: 0.14 },
      { x: 0.30, y: 0.96, z: -0.16 },
      { x: 0.04, y: 1.02, z: 0.25 },
      { x: -0.22, y: 0.80, z: -0.26 },
      { x: 0.25, y: 0.76, z: 0.22 }
    ];

    icePos.forEach((p, idx) => {
      const cube = new THREE.Mesh(iceGeom, iceMat);
      cube.position.set(p.x, p.y, p.z);
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      cupGroup.add(cube);
      iceCubes.push({ mesh: cube, baseY: p.y, seed: idx });
    });

    // 3. Clear Glass/Plastic Outer Cup
    const cupGeom = new THREE.CylinderGeometry(topRadius, bottomRadius, cupHeight, 64, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.40,
      roughness: 0.10,
      metalness: 0.05,
      transmission: 0.84,
      ior: 1.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    cupMesh = new THREE.Mesh(cupGeom, glassMat);
    cupGroup.add(cupMesh);

    // Rolled Top Rim
    const rimGeom = new THREE.TorusGeometry(topRadius, 0.045, 16, 64);
    const rimMat = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.75,
      roughness: 0.1
    });
    rimMesh = new THREE.Mesh(rimGeom, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = cupHeight / 2;
    cupGroup.add(rimMesh);

    // Plastic Lid Collar
    const lidGeom = new THREE.CylinderGeometry(topRadius * 1.04, topRadius * 1.02, 0.14, 64, 1, false);
    lidMesh = new THREE.Mesh(lidGeom, rimMat);
    lidMesh.position.y = cupHeight / 2 + 0.07;
    cupGroup.add(lidMesh);

    // 4. Logo Decal on Cup
    const logoTexture = createLogoTexture();
    const logoGeom = new THREE.CylinderGeometry(
      topRadius * 0.98, bottomRadius * 1.15, 0.92, 36, 1, true,
      -Math.PI * 0.32, Math.PI * 0.64
    );
    const logoMat = new THREE.MeshBasicMaterial({
      map: logoTexture,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const logoMesh = new THREE.Mesh(logoGeom, logoMat);
    logoMesh.position.set(0, 0.12, 0);
    logoMesh.rotation.y = Math.PI;
    cupGroup.add(logoMesh);
  }

  function buildOrbitingBeans() {
    beansGroup = new THREE.Group();
    scene.add(beansGroup);

    const beanGeom = createBeanGeometry();
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x3E1C0C,
      roughness: 0.28,
      metalness: 0.15
    });

    const configs = [
      { radius: 1.7, y: -0.6, speed: 0.65, offset: 0.0, scale: 1.35 },
      { radius: 2.0, y: 0.45, speed: -0.55, offset: 1.2, scale: 1.5 },
      { radius: 1.8, y: 0.85, speed: 0.75, offset: 2.4, scale: 1.25 },
      { radius: 2.3, y: -0.2, speed: -0.48, offset: 3.6, scale: 1.6 },
      { radius: 2.1, y: -0.9, speed: 0.6, offset: 4.8, scale: 1.2 },
      { radius: 1.6, y: 1.15, speed: -0.7, offset: 5.6, scale: 1.3 },
      { radius: 2.5, y: 0.65, speed: 0.42, offset: 0.9, scale: 1.65 },
      { radius: 2.2, y: 0.15, speed: -0.52, offset: 2.8, scale: 1.3 },
      { radius: 1.9, y: -0.45, speed: 0.68, offset: 4.1, scale: 1.45 },
      { radius: 2.4, y: 1.05, speed: -0.45, offset: 5.1, scale: 1.35 }
    ];

    configs.forEach((cfg) => {
      const bean = new THREE.Mesh(beanGeom, beanMat);
      bean.scale.setScalar(cfg.scale);
      beansGroup.add(bean);
      bean.userData = cfg;
    });
  }

  function buildOrbitingRibbon() {
    const points = [];
    const count = 72;
    const rx = 2.05;
    const rz = 1.75;

    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2;
      const x = Math.cos(t) * rx;
      const z = Math.sin(t) * rz;
      const y = Math.sin(t * 1.0) * 0.58 + Math.cos(t * 2.0) * 0.22;
      points.push(new THREE.Vector3(x, y, z));
    }

    const spline = new THREE.CatmullRomCurve3(points, true, 'centripetal');

    const shape = new THREE.Shape();
    shape.moveTo(-0.16, -0.015);
    shape.lineTo(0.16, -0.015);
    shape.lineTo(0.16, 0.015);
    shape.lineTo(-0.16, 0.015);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      steps: 160,
      bevelEnabled: false,
      extrudePath: spline
    });

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x6E1313,
      roughness: 0.24,
      metalness: 0.22,
      clearcoat: 0.85,
      side: THREE.DoubleSide
    });

    ribbonMesh = new THREE.Mesh(geom, ribbonMat);
    ribbonMesh.rotation.x = 0.26;
    ribbonMesh.rotation.z = -0.16;
    scene.add(ribbonMesh);
  }

  function setupEvents() {
    const el = renderer.domElement;

    el.addEventListener('pointerdown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
      el.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        previousMousePosition = { x: e.clientX, y: e.clientY };
        targetRotationY += deltaX * 0.008;
      }
    });

    window.addEventListener('pointerup', () => {
      isDragging = false;
      el.style.cursor = 'grab';
    });

    window.addEventListener('resize', onResize);
  }

  function onResize() {
    if (!container || !renderer || !camera) return;
    const width = container.clientWidth || window.innerWidth * 0.55;
    const height = container.clientHeight || 650;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function setupVariantButtons() {
    const prevBtn = document.getElementById('variant-prev');
    const nextBtn = document.getElementById('variant-next');
    const dots = document.querySelectorAll('.exact-dot');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        switchVariant((currentVariantIndex - 1 + VARIANTS.length) % VARIANTS.length);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        switchVariant((currentVariantIndex + 1) % VARIANTS.length);
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => switchVariant(idx));
    });
  }

  function switchVariant(idx) {
    if (idx === currentVariantIndex || isTransitioning) return;
    isTransitioning = true;
    currentVariantIndex = idx;
    const data = VARIANTS[idx];

    const dots = document.querySelectorAll('.exact-dot');
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));

    if (window.gsap) {
      // 3D spin on change
      gsap.to(cupGroup.rotation, {
        y: cupGroup.rotation.y + Math.PI * 2,
        duration: 1.1,
        ease: 'power3.inOut'
      });

      const tempCream = new THREE.Color(liquidTopMesh.material.color);
      const targetCream = new THREE.Color(data.creamColor);
      gsap.to(tempCream, {
        r: targetCream.r,
        g: targetCream.g,
        b: targetCream.b,
        duration: 0.9,
        onUpdate: () => liquidTopMesh.material.color.copy(tempCream),
        onComplete: () => { isTransitioning = false; }
      });
    } else {
      liquidTopMesh.material.color.setHex(data.creamColor);
      isTransitioning = false;
    }
  }

  function animate() {
    requestAnimationFrame(animate);

    floatClock += 0.016;

    // Continuous smooth Y rotation
    if (!isDragging) {
      targetRotationY += 0.005;
    }

    currentRotationY += (targetRotationY - currentRotationY) * 0.08;

    cupMesh.rotation.y = currentRotationY;
    liquidMesh.rotation.y = currentRotationY;
    lidMesh.rotation.y = currentRotationY;

    // Natural floating bounce
    cupGroup.position.y = -0.15 + Math.sin(floatClock) * 0.07;

    // Ice cube micro-float
    iceCubes.forEach((ice) => {
      ice.mesh.position.y = ice.baseY + Math.sin(floatClock * 2.0 + ice.seed) * 0.03;
      ice.mesh.rotation.y += 0.004;
    });

    // Orbiting Beans
    if (beansGroup) {
      beansGroup.children.forEach((b) => {
        const cfg = b.userData;
        const angle = floatClock * cfg.speed + cfg.offset;
        b.position.x = Math.cos(angle) * cfg.radius + 0.12;
        b.position.z = Math.sin(angle) * (cfg.radius * 0.85);
        b.position.y = cfg.y + Math.sin(floatClock * 1.5 + cfg.offset) * 0.16;
        b.rotation.x += 0.02;
        b.rotation.y += 0.03;
      });
    }

    // Orbiting Ribbon
    if (ribbonMesh) {
      ribbonMesh.rotation.y += 0.004;
      ribbonMesh.position.y = Math.sin(floatClock * 0.8) * 0.05;
    }

    renderer.render(scene, camera);
  }

  window.initKopiKita3DHero = init;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
