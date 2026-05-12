import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Container ---
const container = document.getElementById('illustration-3d-container');
const width = container.clientWidth || window.innerWidth;
const height = container.clientHeight || window.innerHeight;

// --- Scene ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000); // hitam, sesuai expected result

// --- Camera ---
const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
// Posisi kamera akan disesuaikan setelah model di-load (berdasarkan ukuran model)
camera.position.set(5, 4, 6);
camera.lookAt(0, 0, 0);

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// --- Lighting ---
// Ambient supaya bagian gelap tidak hitam total
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

// Directional light sebagai "key light"
const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// Fill light dari sisi berlawanan
const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
fillLight.position.set(-5, 3, -5);
scene.add(fillLight);

// --- Axes Helper (sumbu merah/hijau/biru = X/Y/Z) ---
const axesHelper = new THREE.AxesHelper(10);
scene.add(axesHelper);

// --- Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 0, 0);

// --- Load FBX Model (original size, tanpa scale) ---
const loader = new FBXLoader();
loader.setResourcePath('model/wood/');
loader.load(
    'model/wood.fbx',
    (object) => {
        // Render dengan ukuran asli (tidak di-scale)
        scene.add(object);

        // Sesuaikan posisi kamera berdasarkan bounding box model
        // agar model langsung terlihat tanpa harus zoom manual
        const box = new THREE.Box3().setFromObject(object);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        // Posisikan kamera dengan sudut isometrik-ish (mirip expected result)
        const distance = maxDim * 1.5;
        camera.position.set(
            center.x + distance * 0.7,
            center.y + distance * 0.6,
            center.z + distance * 0.9
        );
        camera.lookAt(center);
        controls.target.copy(center);
        controls.update();
    },
    (xhr) => {
        if (xhr.total) {
            console.log(`Loading: ${((xhr.loaded / xhr.total) * 100).toFixed(0)}%`);
        }
    },
    (error) => {
        console.error('Error loading FBX:', error);
    }
);

// --- Resize handler ---
window.addEventListener('resize', () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
});

// --- Animation loop ---
renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
});