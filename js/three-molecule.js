/**
 * ChemTrack — Interactive Three.js 3D Molecular Bond Canvas
 * Renders glowing Guava-shaded covalent molecular assemblies with orbital HUD rings,
 * drag-to-orbit interaction, theme-reactive materials, and Canvas 2D 3D-projected fallback.
 */
(function (global) {
  'use strict';

  const MOLECULES = {
    benzene: {
      name: 'Benzene · C₆H₆',
      cas: '71-43-2',
      atoms: [
        // Aromatic carbon hexagon
        { pos: [1.55, 0.0, 0.0], el: 'C', r: 0.42 },
        { pos: [0.775, 1.342, 0.0], el: 'C', r: 0.42 },
        { pos: [-0.775, 1.342, 0.0], el: 'C', r: 0.42 },
        { pos: [-1.55, 0.0, 0.0], el: 'C', r: 0.42 },
        { pos: [-0.775, -1.342, 0.0], el: 'C', r: 0.42 },
        { pos: [0.775, -1.342, 0.0], el: 'C', r: 0.42 },
        // Outer hydrogens with subtle z-tilt
        { pos: [2.72, 0.0, 0.14], el: 'H', r: 0.25 },
        { pos: [1.36, 2.355, -0.14], el: 'H', r: 0.25 },
        { pos: [-1.36, 2.355, 0.14], el: 'H', r: 0.25 },
        { pos: [-2.72, 0.0, -0.14], el: 'H', r: 0.25 },
        { pos: [-1.36, -2.355, 0.14], el: 'H', r: 0.25 },
        { pos: [1.36, -2.355, -0.14], el: 'H', r: 0.25 }
      ],
      bonds: [
        [0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1],
        [0, 6, 1], [1, 7, 1], [2, 8, 1], [3, 9, 1], [4, 10, 1], [5, 11, 1]
      ]
    },
    acetone: {
      name: 'Acetone · C₃H₆O',
      cas: '67-64-1',
      atoms: [
        { pos: [0, 0.15, 0], el: 'C', r: 0.46 },
        { pos: [0, 1.68, 0], el: 'O', r: 0.48 },
        { pos: [-1.38, -0.78, 0.18], el: 'C', r: 0.43 },
        { pos: [1.38, -0.78, -0.18], el: 'C', r: 0.43 },
        { pos: [-2.25, -0.22, 0.68], el: 'H', r: 0.25 },
        { pos: [-1.72, -1.35, -0.68], el: 'H', r: 0.25 },
        { pos: [-1.1, -1.62, 0.92], el: 'H', r: 0.25 },
        { pos: [2.25, -0.22, -0.68], el: 'H', r: 0.25 },
        { pos: [1.72, -1.35, 0.68], el: 'H', r: 0.25 },
        { pos: [1.1, -1.62, -0.92], el: 'H', r: 0.25 }
      ],
      bonds: [
        [0, 1, 2], [0, 2, 1], [0, 3, 1],
        [2, 4, 1], [2, 5, 1], [2, 6, 1],
        [3, 7, 1], [3, 8, 1], [3, 9, 1]
      ]
    },
    sulfuric: {
      name: 'Sulfuric Acid · H₂SO₄',
      cas: '7664-93-9',
      atoms: [
        { pos: [0, 0, 0], el: 'S', r: 0.56 },
        { pos: [1.32, 1.05, 0.72], el: 'O', r: 0.44 },
        { pos: [-1.32, 1.05, -0.72], el: 'O', r: 0.44 },
        { pos: [1.22, -1.12, -0.76], el: 'O', r: 0.44 },
        { pos: [-1.22, -1.12, 0.76], el: 'O', r: 0.44 },
        { pos: [2.16, -1.22, -0.34], el: 'H', r: 0.26 },
        { pos: [-2.16, -1.22, 0.34], el: 'H', r: 0.26 }
      ],
      bonds: [
        [0, 1, 2], [0, 2, 2], [0, 3, 1], [0, 4, 1], [3, 5, 1], [4, 6, 1]
      ]
    },
    ethanol: {
      name: 'Ethanol · C₂H₅OH',
      cas: '64-17-5',
      atoms: [
        { pos: [-1.15, -0.2, 0.1], el: 'C', r: 0.45 },
        { pos: [0.35, 0.35, -0.1], el: 'C', r: 0.45 },
        { pos: [1.55, -0.45, 0.15], el: 'O', r: 0.46 },
        { pos: [2.35, 0.15, 0.45], el: 'H', r: 0.26 },
        { pos: [-1.5, -0.95, -0.75], el: 'H', r: 0.25 },
        { pos: [-1.35, -0.7, 1.1], el: 'H', r: 0.25 },
        { pos: [-1.85, 0.65, -0.05], el: 'H', r: 0.25 },
        { pos: [0.42, 1.18, 0.62], el: 'H', r: 0.25 },
        { pos: [0.45, 0.85, -1.08], el: 'H', r: 0.25 }
      ],
      bonds: [
        [0, 1, 1], [1, 2, 1], [2, 3, 1],
        [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]
      ]
    }
  };

  function getPalette() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const palName = document.documentElement.getAttribute('data-palette') || 'viridian';
    if (palName === 'prism') {
      return {
        isDark,
        C: isDark ? 0x818CF8 : 0x6366F1,
        O: isDark ? 0xF472B6 : 0xEC4899,
        S: 0x22D3EE,
        H: isDark ? 0xE0F2FE : 0x06B6D4,
        bond: isDark ? 0xF9A8D4 : 0x475569,
        ring: isDark ? 0xF472B6 : 0x6366F1,
        particle: isDark ? 0x22D3EE : 0xEC4899
      };
    }
    if (palName === 'solar') {
      return {
        isDark,
        C: isDark ? 0x34D399 : 0x059669,
        O: isDark ? 0xFBBF24 : 0xD97706,
        S: 0xFB7185,
        H: isDark ? 0xFEF3C7 : 0xE11D48,
        bond: isDark ? 0xFDE68A : 0x334155,
        ring: isDark ? 0xFBBF24 : 0x059669,
        particle: isDark ? 0xFB7185 : 0xD97706
      };
    }
    return {
      isDark,
      C: isDark ? 0x2DD4BF : 0x0D9488,
      O: isDark ? 0x38BDF8 : 0x2563EB,
      S: 0xFBBF24,
      H: isDark ? 0xE0F2FE : 0x7C3AED,
      bond: isDark ? 0x7DD3FC : 0x334B63,
      ring: isDark ? 0x2DD4BF : 0x2563EB,
      particle: isDark ? 0xA78BFA : 0x0D9488
    };
  }

  function createMoleculeScene(container, initialMolKey) {
    if (!container) return null;
    let currentKey = MOLECULES[initialMolKey] ? initialMolKey : 'benzene';
    let targetRotX = 0.25;
    let targetRotY = 0.4;
    let currentRotX = 0.25;
    let currentRotY = 0.4;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let rafId = null;

    // Bind pointer events for drag + parallax
    function attachPointerEvents(targetEl) {
      targetEl.addEventListener('pointerdown', (e) => {
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      });
      global.addEventListener('pointerup', () => { isDragging = false; });
      targetEl.addEventListener('pointermove', (e) => {
        const rect = targetEl.getBoundingClientRect();
        if (isDragging) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          targetRotY += dx * 0.011;
          targetRotX += dy * 0.011;
          lastX = e.clientX;
          lastY = e.clientY;
        } else {
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
          targetRotY += (nx - (targetRotY % 0.5)) * 0.02;
          targetRotX = Math.max(-0.9, Math.min(0.9, 0.25 + ny));
        }
      });
    }

    // Try WebGL Three.js first
    if (global.THREE) {
      try {
        const THREE = global.THREE;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
        renderer.setSize(container.clientWidth || 420, container.clientHeight || 400);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, (container.clientWidth || 420) / (container.clientHeight || 400), 0.1, 100);
        camera.position.set(0, 0.2, 8.2);

        const ambient = new THREE.AmbientLight(0xffffff, 0.85);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0x5EEAD4, 1.75);
        keyLight.position.set(5, 6, 7);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xA78BFA, 2.0, 25);
        rimLight.position.set(-5, -4, 4);
        scene.add(rimLight);

        const coralLight = new THREE.PointLight(0x38BDF8, 1.5, 20);
        coralLight.position.set(4, -3, 5);
        scene.add(coralLight);

        const molGroup = new THREE.Group();
        const orbitalGroup = new THREE.Group();
        scene.add(molGroup);
        scene.add(orbitalGroup);

        // Orbital electron rings
        const ringGeo = new THREE.TorusGeometry(3.25, 0.014, 12, 120);
        const ringMat = new THREE.MeshBasicMaterial({ color: getPalette().ring, transparent: true, opacity: 0.34 });
        const ring1 = new THREE.Mesh(ringGeo, ringMat);
        ring1.rotation.set(1.15, 0.35, 0);
        const ring2 = new THREE.Mesh(ringGeo, ringMat.clone());
        ring2.scale.setScalar(1.14);
        ring2.rotation.set(-0.7, 0.85, 0.2);
        orbitalGroup.add(ring1, ring2);

        // Micro-dust particle lattice
        const pCount = 85;
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) {
          pPos[i * 3] = (Math.random() - 0.5) * 9.5;
          pPos[i * 3 + 1] = (Math.random() - 0.5) * 8.0;
          pPos[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({ color: getPalette().particle, size: 0.065, transparent: true, opacity: 0.55 });
        const particles = new THREE.Points(pGeo, pMat);
        scene.add(particles);

        function buildMolecule(key) {
          currentKey = MOLECULES[key] ? key : 'benzene';
          while (molGroup.children.length) {
            molGroup.remove(molGroup.children[0]);
          }
          const mol = MOLECULES[currentKey];
          const pal = getPalette();

          const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
          mol.atoms.forEach((atom, idx) => {
            const col = pal[atom.el] || pal.C;
            const mat = new THREE.MeshPhysicalMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: atom.el === 'H' ? 0.14 : 0.26,
              roughness: 0.18,
              metalness: 0.15,
              clearcoat: 1.0,
              clearcoatRoughness: 0.08
            });
            const mesh = new THREE.Mesh(sphereGeo, mat);
            mesh.position.set(atom.pos[0], atom.pos[1], atom.pos[2]);
            mesh.scale.setScalar(atom.r);
            mesh.userData = { baseY: atom.pos[1], phase: idx * 0.7 };
            molGroup.add(mesh);

            // Soft halo shell around non-H atoms
            if (atom.el !== 'H') {
              const haloMat = new THREE.MeshBasicMaterial({
                color: col,
                transparent: true,
                opacity: 0.14
              });
              const halo = new THREE.Mesh(sphereGeo, haloMat);
              halo.scale.setScalar(1.38);
              mesh.add(halo);
            }
          });

          const cylGeo = new THREE.CylinderGeometry(0.068, 0.068, 1, 16);
          const bondMat = new THREE.MeshStandardMaterial({
            color: pal.bond,
            roughness: 0.28,
            metalness: 0.45,
            transparent: true,
            opacity: 0.88
          });

          mol.bonds.forEach(([iA, iB, order]) => {
            const pA = new THREE.Vector3(...mol.atoms[iA].pos);
            const pB = new THREE.Vector3(...mol.atoms[iB].pos);
            const diff = new THREE.Vector3().subVectors(pB, pA);
            const len = diff.length();
            const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
            const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.clone().normalize());

            const offsets = order === 2 ? [-0.095, 0.095] : [0];
            const perp = new THREE.Vector3(0, 0, 1).cross(diff).normalize();
            if (perp.lengthSq() < 0.01) perp.set(1, 0, 0);

            offsets.forEach((off) => {
              const bondMesh = new THREE.Mesh(cylGeo, bondMat);
              bondMesh.scale.set(order === 2 ? 0.75 : 1, len, order === 2 ? 0.75 : 1);
              bondMesh.quaternion.copy(quat);
              bondMesh.position.copy(mid).addScaledVector(perp, off);
              molGroup.add(bondMesh);
            });
          });
        }

        function updateTheme() {
          const pal = getPalette();
          ring1.material.color.setHex(pal.ring);
          ring2.material.color.setHex(pal.ring);
          pMat.color.setHex(pal.particle);
          buildMolecule(currentKey);
        }

        buildMolecule(currentKey);
        attachPointerEvents(renderer.domElement);

        const resizeObserver = new ResizeObserver(() => {
          const w = container.clientWidth;
          const h = container.clientHeight;
          if (!w || !h) return;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        resizeObserver.observe(container);

        const clock = new THREE.Clock();
        function animate() {
          rafId = global.requestAnimationFrame(animate);
          const t = clock.getElapsedTime();
          if (!isDragging) targetRotY += 0.0042;
          currentRotX += (targetRotX - currentRotX) * 0.06;
          currentRotY += (targetRotY - currentRotY) * 0.06;

          molGroup.rotation.x = currentRotX + Math.sin(t * 0.65) * 0.07;
          molGroup.rotation.y = currentRotY;
          molGroup.position.y = Math.sin(t * 1.1) * 0.1;

          orbitalGroup.rotation.z = t * 0.14;
          orbitalGroup.rotation.x = Math.sin(t * 0.35) * 0.25;
          particles.rotation.y = -t * 0.04;

          renderer.render(scene, camera);
        }
        animate();

        return {
          setMolecule: buildMolecule,
          updateTheme,
          destroy() {
            global.cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
            renderer.dispose();
          }
        };
      } catch (webglErr) {
        console.warn('WebGL unavailable, falling back to 2D projected molecule canvas.', webglErr);
      }
    }

    // Software Canvas 2D 3D-Projection Fallback (guaranteed rendering everywhere)
    const canvas = document.createElement('canvas');
    container.innerHTML = '';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    function resize2D() {
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = (container.clientWidth || 420) * dpr;
      canvas.height = (container.clientHeight || 400) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize2D();
    const ro2d = new ResizeObserver(resize2D);
    ro2d.observe(container);
    attachPointerEvents(canvas);

    let tick = 0;
    function draw2D() {
      rafId = global.requestAnimationFrame(draw2D);
      tick += 0.016;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 400;
      ctx.clearRect(0, 0, w, h);

      if (!isDragging) targetRotY += 0.0055;
      currentRotX += (targetRotX - currentRotX) * 0.06;
      currentRotY += (targetRotY - currentRotY) * 0.06;

      const mol = MOLECULES[currentKey];
      const pal = getPalette();
      const scale = Math.min(w, h) * 0.115;

      const cosY = Math.cos(currentRotY), sinY = Math.sin(currentRotY);
      const cosX = Math.cos(currentRotX), sinX = Math.sin(currentRotX);

      // Draw orbital dashed rings
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.strokeStyle = pal.isDark ? 'rgba(45, 212, 191, 0.35)' : 'rgba(13, 148, 136, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * 3.3, scale * 1.35, tick * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const projected = mol.atoms.map((a, idx) => {
        const [x0, y0, z0] = a.pos;
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;
        const persp = 7 / (7 - z2);
        return {
          idx,
          x: w / 2 + x1 * scale * persp,
          y: h / 2 - y2 * scale * persp,
          z: z2,
          r: a.r * scale * 0.85 * persp,
          el: a.el
        };
      });

      // Bonds first
      mol.bonds.forEach(([iA, iB, order]) => {
        const A = projected[iA];
        const B = projected[iB];
        ctx.strokeStyle = pal.isDark ? 'rgba(125, 211, 252, 0.72)' : 'rgba(51, 75, 99, 0.62)';
        ctx.lineWidth = order === 2 ? 4.5 : 3.2;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.stroke();
      });

      // Painter's depth sort for atoms
      projected.sort((a, b) => a.z - b.z).forEach((p) => {
        const hex = '#' + (pal[p.el] || pal.C).toString(16).padStart(6, '0');
        const grad = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, p.x, p.y, p.r);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, hex);
        grad.addColorStop(1, '#091726');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    draw2D();

    return {
      setMolecule(key) { currentKey = MOLECULES[key] ? key : 'benzene'; },
      updateTheme() {},
      destroy() { global.cancelAnimationFrame(rafId); ro2d.disconnect(); }
    };
  }

  global.ChemMolecule = { createMoleculeScene, MOLECULES };
})(typeof window !== 'undefined' ? window : globalThis);
