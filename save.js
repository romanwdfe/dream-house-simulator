export function saveFurniture(buildingName, objects) {
  const data = objects.map(object => ({
    type: object.userData.type,
    x: object.position.x,
    y: object.position.y,
    z: object.position.z,
    rotation: object.rotation.y
  }));

  localStorage.setItem(
    "dream-house-" + buildingName,
    JSON.stringify(data)
  );
}

export function loadFurniture(buildingName) {
  const saved = localStorage.getItem(
    "dream-house-" + buildingName
  );

  return saved ? JSON.parse(saved) : [];
}
