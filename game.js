import { setupFurniture } from "./furniture.js";
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/controls/OrbitControls.js";

const main = document.getElementById("main");

const buildings = [
  ["🏠", "Kleines Einfamilienhaus", 8, 7],
  ["🏰", "Luxusvilla", 13, 11],
  ["🏙️", "Penthouse", 11, 9],
  ["🏡", "Familienhaus", 10, 9],
  ["🍽️", "Restaurant", 14, 11],
  ["☕", "Café", 9, 8],
  ["👕", "Kleidungsgeschäft", 12, 9],
  ["🏢", "Bürogebäude", 13, 10],
  ["🏨", "Hotel", 15, 12],
  ["🌴", "Strandhaus", 12, 10]
];

function showSelection() {
  main.innerHTML = `
    <div class="selection">
      <h2>Wähle dein Gebäude</h2>
      <p>10 leere Gebäude warten auf dich.</p>
      <div class="building-grid">
        ${buildings.map((b, i) => `
          <button class="building-card" data-index="${i}">
            <span class="building-icon">${b[0]}</span>
            <strong>${b[1]}</strong>
            <small>Komplett leer · Kostenlos</small>
          </button>
        `).join("")}
      </div>
    </div>
  `;

  document.querySelectorAll(".building-card").forEach(card => {
    card.addEventListener("click", () => {
      const building = buildings[Number(card.dataset.index)];
      startBuilding(building);
    });
  });
}

let renderer, scene, camera, controls;

function startBuilding(building) {
  main.innerHTML = `
    <div class="game-screen">
      <div class="game-top">
        <div>
          <strong>${building[0]} ${building[1]}</strong>
          <small>Dein neues Gebäude</small>
        </div>
        <button id="back">Gebäude wechseln</button>
      </div>
      <div id="world"></div>
      <div class="game-bottom">
        <span>🛋️ Einrichtung</span>
        <span>Alle Möbel kostenlos</span>
      </div>
    </div>
  `;

  document.getElementById("back").onclick = showSelection;

  const world = document.getElementById("world");
  scene = new THREE.Scene();
  scene.background = new THREE.Color("#b9d1e4");

  camera = new THREE.PerspectiveCamera(
    65, world.clientWidth / world.clientHeight, 0.1, 1000
  );
  camera.position.set(12, 10, 14);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(world.clientWidth, world.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  world.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1, 0);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x778899, 2));

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(8, 15, 8);
  sun.castShadow = true;
  scene.add(sun);

  const width = building[2];
  const depth = building[3];
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.3, depth),
    new THREE.MeshStandardMaterial({ color: "#d5d0c7" })
  );
  floor.position.y = -0.15;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: "#eeeeea"
  });

  function wall(w, h, d, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      wallMaterial
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const h = 3.5;

  wall(width, h, 0.2, 0, h / 2, -depth / 2);
  wall(0.2, h, depth, -width / 2, h / 2, 0);
  wall(0.2, h, depth, width / 2, h / 2, 0);

  const floorGrid = new THREE.GridHelper(
    Math.max(width, depth), Math.max(width, depth),
    "#b0b0b0", "#cccccc"
  );
  floorGrid.position.y = 0.02;
  scene.add(floorGrid);
setupFurniture(scene, world, building[1], camera);
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  window.onresize = () => {
    if (!world.isConnected) return;
    camera.aspect = world.clientWidth / world.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(world.clientWidth, world.clientHeight);
  };
}

document.getElementById("play").addEventListener("click", showSelection);
