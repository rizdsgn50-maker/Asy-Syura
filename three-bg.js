const canvas = document.getElementById('bg-canvas');
const ambientGlow = document.getElementById('ambient-glow');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 18;

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const ornamentGroup = new THREE.Group();
scene.add(ornamentGroup);

const goldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true, transparent: true, opacity: 0.18 });
const emeraldMat = new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.14 });

const star1 = new THREE.Mesh(new THREE.OctahedronGeometry(5.0, 0), goldMat);
const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(5.0, 0), emeraldMat);
star2.rotation.set(Math.PI / 4, Math.PI / 4, 0);
ornamentGroup.add(star1, star2);

let targetX = 0, targetY = 0;
function updatePointer(x, y) {
  targetX = (x / window.innerWidth - 0.5) * 1.1;
  targetY = (y / window.innerHeight - 0.5) * 1.1;
  if (ambientGlow) {
    ambientGlow.style.left = `${x}px`;
    ambientGlow.style.top = `${y}px`;
  }
}

window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  star1.rotation.y = t * 0.12;
  star2.rotation.y = -t * 0.1;
  ornamentGroup.rotation.y += (targetX - ornamentGroup.rotation.y) * 0.05;
  ornamentGroup.rotation.x += (targetY - ornamentGroup.rotation.x) * 0.05;
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
