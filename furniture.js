import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import { saveFurniture, loadFurniture } from "./save.js";
const furniture = {
"Kleines Einfamilienhaus": [
    ["🛋️", "Sofa", "sofa"],
    ["🛏️", "Bett", "bed"],
    ["📺", "Fernseher", "tv"],
    ["🪑", "Stuhl", "chair"],
    ["🪴", "Pflanze", "plant"],
    ["🪟", "Schrank", "cabinet"]
  ],
  "Luxusvilla": [
    ["🛋️", "Luxussofa", "sofa"],
    ["🛏️", "Doppelbett", "bed"],
    ["📺", "Großer Fernseher", "tv"],
    ["🪑", "Designer-Stuhl", "chair"],
    ["🪴", "Große Pflanze", "plant"],
    ["🪟", "Luxusschrank", "cabinet"]
  ],
  "Penthouse": [
    ["🛋️", "Designer-Sofa", "sofa"],
    ["🛏️", "Kingsize-Bett", "bed"],
    ["📺", "Smart-TV", "tv"],
    ["🪑", "Designer-Stuhl", "chair"],
    ["🪴", "Pflanze", "plant"],
    ["🪟", "Schrank", "cabinet"]
  ],
  "Familienhaus": [
    ["🛋️", "Familiensofa", "sofa"],
    ["🛏️", "Bett", "bed"],
    ["📺", "Fernseher", "tv"],
    ["🪑", "Esszimmerstuhl", "chair"],
    ["🪴", "Pflanze", "plant"],
    ["🪟", "Schrank", "cabinet"]
  ],
  "Restaurant": [
    ["🪑", "Restaurantstuhl", "chair"],
    ["🍽️", "Esstisch", "table"],
    ["🍳", "Küchenzeile", "counter"],
    ["🧾", "Kasse", "counter"],
    ["💡", "Hängelampe", "lamp"]
  ],
  "Café": [
    ["☕", "Café-Tisch", "table"],
    ["🪑", "Café-Stuhl", "chair"],
    ["☕", "Kaffeemaschine", "counter"],
    ["🧁", "Verkaufstheke", "counter"],
    ["💡", "Lampe", "lamp"]
  ],
  "Kleidungsgeschäft": [
    ["👕", "Kleiderständer", "rack"],
    ["🪞", "Spiegel", "mirror"],
    ["🛍️", "Verkaufstheke", "counter"],
    ["🪑", "Sitzbank", "sofa"],
    ["💡", "Lampe", "lamp"]
  ],
  "Bürogebäude": [
    ["💻", "Schreibtisch", "desk"],
    ["🪑", "Bürostuhl", "chair"],
    ["🖥️", "Computer", "tv"],
    ["🗄️", "Aktenschrank", "cabinet"],
    ["🪴", "Pflanze", "plant"]
  ],
  "Hotel": [
    ["🛏️", "Hotelbett", "bed"],
    ["🛋️", "Hotelsessel", "sofa"],
    ["🛎️", "Rezeption", "counter"],
    ["🪴", "Pflanze", "plant"],
    ["💡", "Lampe", "lamp"]
  ],
  "Strandhaus": [
    ["🛋️", "Sofa", "sofa"],
    ["🛏️", "Bett", "bed"],
    ["📺", "Fernseher", "tv"],
    ["🪑", "Liegestuhl", "chair"],
    ["🪴", "Palme", "plant"]
  ]
};

const materials = {
  sofa: ["#647b91", [2.2, 0.8, 0.9]],
  bed: ["#d9d4c8", [2.2, 0.45, 1.8]],
  tv: ["#20252c", [1.5, 1, 0.2]],
  chair: ["#987354", [0.65, 1, 0.65]],
  plant: ["#398d55", [0.6, 1.5, 0.6]],
  cabinet: ["#a17b55", [1.2, 1.7, 0.6]],
  table: ["#a77b51", [1.5, 0.85, 1]],
  counter: ["#9b9b9b", [2, 1.1, 0.8]],
  lamp: ["#e8c66b", [0.35, 1.8, 0.35]],
  rack: ["#777f89", [1.8, 1.7, 0.5]],
  mirror: ["#8cc6da", [1, 1.7, 0.12]],
  desk: ["#9b7754", [1.8, 0.8, 0.9]]
};

export function setupFurniture(scene, world, buildingName, camera) {
  const panel = document.createElement("div");
  panel.id = "furniture-panel";

  const list = furniture[buildingName] || furniture["Kleines Einfamilienhaus"];

  panel.innerHTML = `
    <div class="furniture-heading">
      <strong>🛋️ Möbel-Shop</strong>
      <span>ALLES GRATIS · 0 €</span>
    </div>
    <div class="furniture-list">
      ${list.map((item, index) => `
        <button class="furniture-button" data-index="${index}">
          <span>${item[0]}</span>
          <strong>${item[1]}</strong>
          <small>KOSTENLOS</small>
        </button>
      `).join("")}
    </div>
    <p id="furniture-hint">Wähle ein Möbelstück aus.</p>
    <button id="rotate-furniture">↻ Drehen</button>
    <button id="delete-furniture">✕ Löschen</button>
  `;

  world.appendChild(panel);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const floor = scene.children.find(obj =>
    obj.geometry?.type === "BoxGeometry" &&
    Math.abs(obj.position.y + 0.15) < 0.01
  );

  const placed = [];
  let selected = null;
  let activeType = null;
  let rotation = 0;
function restoreFurniture() {
  const saved = loadFurniture(buildingName);

  saved.forEach(item => {
    const object = createFurniture(item.type);
    object.position.set(item.x, item.y, item.z);
    object.rotation.y = item.rotation;
    scene.add(object);
    placed.push(object);
  });
}
saveFurniture(buildingName, placed);
restoreFurniture();
  function createFurniture(type) {
    const data = materials[type];
    const group = new THREE.Group();
group.userData.type = type;
    const material = new THREE.MeshStandardMaterial({
      color: data[0],
      roughness: 0.7
    });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(...data[1]),
      material
    );

    body.position.y = data[1][1] / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    if (type === "chair") {
      const legs = new THREE.MeshStandardMaterial({color: "#60452f"});
      for (const x of [-0.23, 0.23]) {
        for (const z of [-0.23, 0.23]) {
          const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.09, 0.55, 0.09),
            legs
          );
          leg.position.set(x, 0.27, z);
          group.add(leg);
        }
      }
    }

    return group;
  }

  panel.querySelectorAll(".furniture-button").forEach(button => {
    button.addEventListener("click", () => {
      activeType = list[Number(button.dataset.index)][2];
      rotation = 0;
      panel.querySelector("#furniture-hint").textContent =
        "Klicke auf den Boden, um das Möbel zu platzieren.";
    });
  });

  world.addEventListener("pointerdown", event => {
    if (panel.contains(event.target) || !activeType || !floor) return;

    const rect = world.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(floor);

    if (hits.length) {
      const object = createFurniture(activeType);
      object.position.copy(hits[0].point);
      object.rotation.y = rotation;
      scene.add(object);
      placed.push(object);
      selected = object;
      panel.querySelector("#furniture-hint").textContent =
        "Möbel platziert! Wähle weitere Möbel.";
      activeType = null;
    }
  });

  panel.querySelector("#rotate-furniture").onclick = () => {
    if (!selected) return;
    selected.rotation.y += Math.PI / 2;
  };

  panel.querySelector("#delete-furniture").onclick = () => {
    if (!selected) return;
    scene.remove(selected);

const index = placed.indexOf(selected);
if (index !== -1) placed.splice(index, 1);

selected = null;
saveFurniture(buildingName, placed);
  };
}
