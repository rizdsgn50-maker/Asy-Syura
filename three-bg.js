// Inisialisasi Scene, Camera, dan Renderer Three.js
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 18;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Grup Utama untuk Ornamen Geometris Islami (Rub el Hizb 3D)
const ornamentGroup = new THREE.Group();
scene.add(ornamentGroup);

const goldMaterial = new THREE.MeshBasicMaterial({
  color: 0xfbbf24,
  wireframe: true,
  transparent: true,
  opacity: 0.22
});

const emeraldMaterial = new THREE.MeshBasicMaterial({
  color: 0x10b981,
  wireframe: true,
  transparent: true,
  opacity: 0.16
});

// Dua kubus/oktohedron saling bersilangan membentuk bintang 8 sudut 3D
const geo1 = new THREE.OctahedronGeometry(5.5, 0);
const mesh1 = new THREE.Mesh(geo1, goldMaterial);

const geo2 = new THREE.OctahedronGeometry(5.5, 0);
const mesh2 = new THREE.Mesh(geo2, emeraldMaterial);
mesh2.rotation.z = Math.PI / 4;
mesh2.rotation.x = Math.PI / 4;

// Cincin orbit luar
const ringGeo = new THREE.TorusGeometry(8.2, 0.04, 16, 100);
const ringMesh = new THREE.Mesh(ringGeo, goldMaterial);
ringMesh.rotation.x = Math.PI / 3;

ornamentGroup.add(mesh1, mesh2, ringMesh);

// Partikel Cahaya Melayang (Bintang / Debu Emas)
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 260;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
  posArray[i] = (Math.random() - 0.5) * 45;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
  size: 0.12,
  color: 0xfde68a,
  transparent: true,
  opacity: 0.65
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Interaksi Sentuhan (HP) & Mouse
let targetX = 0;
let targetY = 0;

window.addEventListener('mousemove', (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 1.5;
  targetY = (e.clientY / window.innerHeight - 0.5) * 1.5;
});

window.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) {
    targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 1.5;
    targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 1.5;
  }
}, { passive: true });

// Efek Parallax saat Scroll
let scrollY = 0;
window.addEventListener('scroll', () => {
  scrollY = window.scrollY;
}, { passive: true });

// Loop Animasi
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  // Rotasi lembut otomatis
  mesh1.rotation.y = elapsedTime * 0.18;
  mesh1.rotation.x = elapsedTime * 0.1;

  mesh2.rotation.y = -elapsedTime * 0.15;
  ringMesh.rotation.z = elapsedTime * 0.12;

  // Mengikuti gerakan sentuhan & scroll
  ornamentGroup.rotation.y += (targetX - ornamentGroup.rotation.y) * 0.05;
  ornamentGroup.rotation.x += (targetY - ornamentGroup.rotation.x) * 0.05;
  ornamentGroup.position.y = -(scrollY * 0.004);

  particlesMesh.rotation.y = elapsedTime * 0.03;

  renderer.render(scene, camera);
}

animate();

// Responsif saat ukuran layar HP berubah/rotasi
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
