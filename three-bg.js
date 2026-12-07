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

const goldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true, transparent: true, opacity: 0.22 });
const emeraldMat = new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.16 });

const star1 = new THREE.Mesh(new THREE.OctahedronGeometry(5.2, 0), goldMat);
const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(5.2, 0), emeraldMat);
star2.rotation.set(Math.PI / 4, Math.PI / 4, 0);

const ring = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.035, 16, 90), goldMat);
ring.rotation.x = Math.PI / 3;

ornamentGroup.add(star1, star2, ring);

const pGeo = new THREE.BufferGeometry();
const pCount = 220;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 42;
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));

const pMesh = new THREE.Points(pGeo, new THREE.PointsMaterial({
  size: 0.12,
  color: 0xfde68a,
  transparent: true,
  opacity: 0.62
}));
scene.add(pMesh);

let targetX = 0, targetY = 0, scrollY = 0;

function updatePointer(x, y) {
  targetX = (x / window.innerWidth - 0.5) * 1.4;
  targetY = (y / window.innerHeight - 0.5) * 1.4;
  if (ambientGlow) {
    ambientGlow.style.left = `${x}px`;
    ambientGlow.style.top = `${y}px`;
  }
}

window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  star1.rotation.y = t * 0.16;
  star1.rotation.x = t * 0.09;
  star2.rotation.y = -t * 0.14;
  ring.rotation.z = t * 0.11;

  ornamentGroup.rotation.y += (targetX - ornamentGroup.rotation.y) * 0.05;
  ornamentGroup.rotation.x += (targetY - ornamentGroup.rotation.x) * 0.05;
  ornamentGroup.position.y = -(scrollY * 0.004);

  pMesh.rotation.y = t * 0.025;
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
