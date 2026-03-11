/**
 * [V] VENTANA: UI Controller for Figital / AR Prototype v2.0
 * Enhanced with particle clouds, gradient terrain, pulse ring hotspots
 */
import { NFCResolver, SensorDataBridge } from '../motor/sensors.js';

// ═══════════════════════════════════════════
//  THREE.JS SETUP
// ═══════════════════════════════════════════
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060608);
scene.fog = new THREE.FogExp2(0x060608, 0.004);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 65, 85);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minDistance = 30;
controls.maxDistance = 150;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.3;

// ═══════════════════════════════════════════
//  LIGHTS (Workshop Spotlight Aesthetic)
// ═══════════════════════════════════════════
const ambientLight = new THREE.AmbientLight(0x88aaff, 0.3);
scene.add(ambientLight);

// Main Key Light
const spotLight = new THREE.SpotLight(0xffeedd, 1.0);
spotLight.position.set(25, 100, 25);
spotLight.angle = Math.PI / 4;
spotLight.penumbra = 0.6;
spotLight.castShadow = true;
spotLight.shadow.mapSize.width = 1024;
spotLight.shadow.mapSize.height = 1024;
scene.add(spotLight);

// Accent Fill Light (teal)
const fillLight = new THREE.PointLight(0x00D4C8, 0.4, 200);
fillLight.position.set(-30, 40, -30);
scene.add(fillLight);

// Rim Light
const rimLight = new THREE.PointLight(0x8B5CF6, 0.25, 200);
rimLight.position.set(40, 20, -50);
scene.add(rimLight);

// ═══════════════════════════════════════════
//  TERRAIN GEOMETRY (Procedural CNC-style)
// ═══════════════════════════════════════════
const planeGeo = new THREE.PlaneGeometry(100, 100, 128, 128);
const positionData = planeGeo.attributes.position;
const colors = [];
let maxZ = 0;

for (let i = 0; i < positionData.count; i++) {
    const x = positionData.getX(i);
    const y = positionData.getY(i);
    const z = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 15
            + Math.sin(x * 0.05) * 10
            + Math.sin(x * 0.2 + y * 0.15) * 3;
    const zClamped = Math.max(z, 0);
    positionData.setZ(i, zClamped);
    if (zClamped > maxZ) maxZ = zClamped;
}

// Height-based vertex coloring
for (let i = 0; i < positionData.count; i++) {
    const z = positionData.getZ(i);
    const t = z / maxZ;

    // Gradient: deep ocean -> forest green -> snow white
    const r = t < 0.3 ? 0.02 + t * 0.2 : t < 0.7 ? 0.08 + (t - 0.3) * 0.5 : 0.3 + (t - 0.7) * 2.3;
    const g = t < 0.3 ? 0.08 + t * 0.6 : t < 0.7 ? 0.25 + (t - 0.3) * 0.4 : 0.4 + (t - 0.7) * 2.0;
    const b = t < 0.3 ? 0.06 + t * 0.3 : t < 0.7 ? 0.12 + (t - 0.3) * 0.2 : 0.2 + (t - 0.7) * 2.5;

    colors.push(r, g, b);
}

planeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
planeGeo.computeVertexNormals();

const matTerrain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.75,
    metalness: 0.08,
    flatShading: true
});

const terrainMesh = new THREE.Mesh(planeGeo, matTerrain);
terrainMesh.rotation.x = -Math.PI / 2;
terrainMesh.receiveShadow = true;
terrainMesh.castShadow = true;
scene.add(terrainMesh);

// Base frame (wooden border)
const boxGeo = new THREE.BoxGeometry(104, 5, 104);
const matBox = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.95,
    metalness: 0.1
});
const boxMesh = new THREE.Mesh(boxGeo, matBox);
boxMesh.position.y = -2.5;
scene.add(boxMesh);

// ═══════════════════════════════════════════
//  AMBIENT FLOATING PARTICLES
// ═══════════════════════════════════════════
const particleCount = 500;
const particleGeo = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
const particleSizes = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 120;
    particlePositions[i * 3 + 1] = Math.random() * 50 + 5;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 120;
    particleSizes[i] = Math.random() * 2 + 0.5;
}

particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
particleGeo.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));

const particleMat = new THREE.PointsMaterial({
    color: 0x00D4C8,
    size: 0.4,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particleCloud = new THREE.Points(particleGeo, particleMat);
scene.add(particleCloud);

// ═══════════════════════════════════════════
//  NFC HOTSPOTS (Animated Pulse Rings)
// ═══════════════════════════════════════════
const nfcObjects = [];

function createHotspot(x, z, h, tagId) {
    const group = new THREE.Group();

    // Core sphere
    const coreGeo = new THREE.SphereGeometry(1.2, 24, 24);
    const coreMat = new THREE.MeshBasicMaterial({
        color: 0x00D4C8,
        transparent: true,
        opacity: 0.9
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Inner glow sphere
    const glowGeo = new THREE.SphereGeometry(2.0, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
        color: 0x00D4C8,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide
    });
    group.add(new THREE.Mesh(glowGeo, glowMat));

    // Pulse ring 1
    const ring1Geo = new THREE.RingGeometry(2, 2.3, 32);
    const ring1Mat = new THREE.MeshBasicMaterial({
        color: 0x00D4C8,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = -Math.PI / 2;
    ring1.userData.pulsePhase = 0;
    group.add(ring1);

    // Pulse ring 2
    const ring2Geo = new THREE.RingGeometry(2, 2.3, 32);
    const ring2Mat = new THREE.MeshBasicMaterial({
        color: 0x00D4C8,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 2;
    ring2.userData.pulsePhase = Math.PI;
    group.add(ring2);

    group.position.set(x, h + 2, z);
    group.userData = { tagId, rings: [ring1, ring2], coreMesh };
    scene.add(group);
    nfcObjects.push(group);
    return group;
}

createHotspot(0, 0, 25, 'tag-volcan-villarrica');
createHotspot(20, 20, 15, 'tag-glaciar-grey');

// ═══════════════════════════════════════════
//  NFC INTERACTION (Raycaster)
// ═══════════════════════════════════════════
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const popup = document.getElementById('nfc-popup');
const titleElem = document.getElementById('nfc-title');
const descElem = document.getElementById('nfc-desc');
const streamElem = document.getElementById('nfc-sensor-data');
let activeStreamInterval = null;

window.addEventListener('click', (event) => {
    if (event.target !== renderer.domElement) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    // Collect all children meshes for raycasting
    const allMeshes = [];
    nfcObjects.forEach(group => {
        group.children.forEach(child => {
            if (child.isMesh) {
                child.userData.parentGroup = group;
                allMeshes.push(child);
            }
        });
    });

    const intersects = raycaster.intersectObjects(allMeshes);

    if (intersects.length > 0) {
        const hitGroup = intersects[0].object.userData.parentGroup;
        if (!hitGroup) return;

        // Animate click effect
        hitGroup.userData.coreMesh.scale.set(1.8, 1.8, 1.8);
        setTimeout(() => hitGroup.userData.coreMesh.scale.set(1, 1, 1), 300);

        // Stop auto-rotate on interaction
        controls.autoRotate = false;

        // Fetch data
        const data = NFCResolver.resolveNFCTag(hitGroup.userData.tagId);

        titleElem.innerText = data.titulo;
        descElem.innerText = data.descripcion;

        if (data.tipo === 'AR_TRIGGER') {
            streamElem.style.display = 'block';
            if (activeStreamInterval) activeStreamInterval();

            activeStreamInterval = SensorDataBridge.streamSensorData('mock-id', 'CLIMA', (simData) => {
                document.getElementById('sensorVal').innerText = `${simData.temp_c.toFixed(1)}°C / SO2: 0.04ppm`;
            });
        } else {
            streamElem.style.display = 'none';
            if (activeStreamInterval) { activeStreamInterval(); activeStreamInterval = null; }
        }

        popup.classList.add('show');
        popup.style.display = 'block';
    }
});

document.getElementById('btnCloseNFC').addEventListener('click', () => {
    popup.classList.remove('show');
    setTimeout(() => popup.style.display = 'none', 400);
    if (activeStreamInterval) { activeStreamInterval(); activeStreamInterval = null; }
    controls.autoRotate = true;
});

// ═══════════════════════════════════════════
//  AR MODE
// ═══════════════════════════════════════════
const btnEnterAR = document.getElementById('btnEnterAR');
const arTint = document.getElementById('ar-overlay');
let isAR = false;

btnEnterAR.addEventListener('click', () => {
    isAR = !isAR;
    if (isAR) {
        arTint.classList.add('active');
        btnEnterAR.innerHTML = '<span class="ar-btn-icon" style="animation:none; color: var(--accent-rose);">◉</span> SALIENDO DE AR...';
        btnEnterAR.style.borderColor = 'var(--accent-rose)';
        btnEnterAR.style.color = 'var(--accent-rose)';

        matTerrain.wireframe = true;
        matTerrain.vertexColors = false;
        matTerrain.color = new THREE.Color(0x005544);
        matTerrain.needsUpdate = true;
        particleMat.opacity = 0.6;

        if ("xr" in navigator) {
            console.log("WebXR API available — production would request session here.");
        }
    } else {
        arTint.classList.remove('active');
        btnEnterAR.innerHTML = '<span class="ar-btn-icon">◉</span> ACTIVAR MODO AR';
        btnEnterAR.style.borderColor = '';
        btnEnterAR.style.color = '';

        matTerrain.wireframe = false;
        matTerrain.vertexColors = true;
        matTerrain.color = new THREE.Color(0xffffff);
        matTerrain.needsUpdate = true;
        particleMat.opacity = 0.3;
    }
});

// ═══════════════════════════════════════════
//  RENDER LOOP
// ═══════════════════════════════════════════
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();

    const time = Date.now() * 0.001;

    // Animate NFC hotspots
    nfcObjects.forEach((group, index) => {
        // Float animation
        group.position.y += Math.sin(time * 2 + index * 3) * 0.01;

        // Pulse rings expanding
        group.userData.rings.forEach(ring => {
            const phase = ring.userData.pulsePhase;
            const t = ((time + phase) % 2) / 2; // 0..1 cycle
            const scale = 1 + t * 3;
            ring.scale.set(scale, scale, 1);
            ring.material.opacity = 0.5 * (1 - t);
        });
    });

    // Animate floating particles
    const positions = particleCloud.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += Math.sin(time + i) * 0.02;
        // Wrap around
        if (positions[i * 3 + 1] > 55) positions[i * 3 + 1] = 5;
    }
    particleCloud.geometry.attributes.position.needsUpdate = true;
    particleCloud.rotation.y = time * 0.02;

    // Animate accent lights
    fillLight.position.x = Math.sin(time * 0.5) * 40;
    fillLight.position.z = Math.cos(time * 0.5) * 40;

    renderer.render(scene, camera);
}
animate();
