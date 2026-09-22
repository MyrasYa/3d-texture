/* --- WEBASSEMBLY ENGINE INITIALIZATION --- */
async function initOcct() {
  if (occtEngine) return occtEngine;
  if (occtInitPromise) return occtInitPromise;

  occtInitPromise = (async () => {
    if (typeof occtimportjs === "undefined") {
      throw new Error("Pustaka WebAssembly occt-import-js.js belum termuat.");
    }
    occtEngine = await occtimportjs({
      locateFile: (path) => {
        if (path.endsWith(".wasm")) {
          return "./libs/" + path;
        }
        return path;
      },
    });
    console.log("OpenCASCADE WASM engine siap.");
    return occtEngine;
  })();

  try {
    const engine = await occtInitPromise;
    return engine;
  } catch (err) {
    occtInitPromise = null;
    throw err;
  }
}

function applyViewerTheme(theme) {
  if (!scene) return;
  const isLight = theme === "light";
  scene.background = new THREE.Color(
    isLight ? 0xf1f3f5 : CONFIG.colors.background,
  );
}

window.addEventListener("evo-theme-change", (event) => {
  applyViewerTheme(event.detail?.theme || "dark");
});

function initScene() {
  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(
      document.documentElement.getAttribute("data-theme") === "light"
        ? 0xf1f3f5
        : CONFIG.colors.background,
    );

    camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100000,
    );
    camera.position.set(120, 120, 120);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    gridHelper = new THREE.GridHelper(
      CONFIG.grid.size,
      CONFIG.grid.divisions,
      CONFIG.colors.accentYellow,
      CONFIG.colors.gridSubdivision,
    );
    scene.add(gridHelper);

    // Lighting setup
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(200, 400, 200);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
    dirLight2.position.set(-200, -200, -200);
    scene.add(dirLight2);

    const dirLight3 = new THREE.DirectionalLight(0xffffff, 0.3);
    dirLight3.position.set(0, 300, -300);
    scene.add(dirLight3);

    scene.add(labelsGroup);

    calculateProcessedCount();
    updateFooterTickerText();

    showToast(
      "success",
      "EVO Web 3D Viewer Siap",
      "Silakan klik <strong>Buka File</strong> atau <strong>Drag & Drop</strong> file 3D (STP, STEP, STL, OBJ, SKP) langsung ke layar.",
      4000,
    );

    // Pre-warm WASM module
    initOcct().catch((err) => {
      console.warn("WASM pre-warm info:", err.message || err);
    });
  } catch (err) {
    console.error("Gagal inisialisasi 3D Scene:", err);
    showToast(
      "error",
      "Inisialisasi 3D Gagal",
      err.message || String(err),
      10000,
    );
  }
}

btnResetView.addEventListener("click", () => {
  if (!isFileLoaded) {
    camera.position.set(120, 120, 120);
    camera.lookAt(0, 0, 0);
    controls.target.set(0, 0, 0);
    controls.update();
    return;
  }

  const maxDim =
    Math.max(modelDimensionsMM.x, modelDimensionsMM.y, modelDimensionsMM.z) ||
    100;
  const fov = camera.fov * (Math.PI / 180);
  let cameraDistance = Math.abs(maxDim / Math.sin(fov / 2));

  const isoDistance = cameraDistance * 0.8;
  camera.near = Math.max(0.1, cameraDistance / 1000);
  camera.far = Math.max(50000, cameraDistance * 10);
  camera.updateProjectionMatrix();

  camera.position.set(
    isoDistance,
    modelDimensionsMM.z / 2 + isoDistance,
    isoDistance,
  );
  camera.lookAt(0, modelDimensionsMM.z / 2, 0);
  controls.target.set(0, modelDimensionsMM.z / 2, 0);
  controls.update();
});

// Model manipulation mode: the usual mouse drag orbits the camera; when this
// mode is active the same drag rotates the object, similar to print-prep apps.
const btnToggleModelDrag = document.getElementById("btn-toggle-model-drag");
const btnAutoFlipModel = document.getElementById("btn-auto-flip-model");
let modelDragMode = false;
let modelDragPointer = null;
let modelDragLast = { x: 0, y: 0 };

function placeModelOnBed() {
  if (!currentGroup) return;
  currentGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(currentGroup);
  currentGroup.position.y -= box.min.y;
  if (dashedBoundingBox) {
    scene.remove(dashedBoundingBox);
    dashedBoundingBox = createDashedBoundingBox(currentGroup);
    dashedBoundingBox.visible = toggleBboxInput.checked;
    scene.add(dashedBoundingBox);
  }
}

if (btnToggleModelDrag) {
  btnToggleModelDrag.addEventListener("click", () => {
    modelDragMode = !modelDragMode;
    btnToggleModelDrag.classList.toggle("active", modelDragMode);
    btnToggleModelDrag.textContent = modelDragMode ? "✥ Drag: Putar ON" : "⤾ Putar Model";
    renderer.domElement.style.cursor = modelDragMode ? "grab" : "default";
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {
    if (!modelDragMode || !currentGroup || event.button !== 0) return;
    modelDragPointer = event.pointerId;
    modelDragLast = { x: event.clientX, y: event.clientY };
    controls.enabled = false;
    renderer.domElement.setPointerCapture(event.pointerId);
    renderer.domElement.style.cursor = "grabbing";
  });
  renderer.domElement.addEventListener("pointermove", (event) => {
    if (event.pointerId !== modelDragPointer || !currentGroup) return;
    const dx = event.clientX - modelDragLast.x;
    const dy = event.clientY - modelDragLast.y;
    currentGroup.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), dx * 0.012);
    currentGroup.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), dy * 0.012);
    modelDragLast = { x: event.clientX, y: event.clientY };
  });
  const finishModelDrag = (event) => {
    if (event.pointerId !== modelDragPointer) return;
    modelDragPointer = null;
    controls.enabled = true;
    placeModelOnBed();
    renderer.domElement.style.cursor = "grab";
  };
  renderer.domElement.addEventListener("pointerup", finishModelDrag);
  renderer.domElement.addEventListener("pointercancel", finishModelDrag);
}

if (btnAutoFlipModel) {
  btnAutoFlipModel.addEventListener("click", () => {
    if (!currentGroup) {
      showToast("warning", "Auto Flip", "Buka model terlebih dahulu.", 3000);
      return;
    }
    let largest = null;
    currentGroup.updateMatrixWorld(true);
    currentGroup.traverse((mesh) => {
      if (!mesh.isMesh || !mesh.geometry || !mesh.geometry.attributes.position) return;
      const position = mesh.geometry.attributes.position;
      const index = mesh.geometry.index;
      const triangleCount = index ? index.count : position.count;
      for (let i = 0; i < triangleCount; i += 3) {
        const a = index ? index.getX(i) : i;
        const b = index ? index.getX(i + 1) : i + 1;
        const c = index ? index.getX(i + 2) : i + 2;
        const p1 = new THREE.Vector3(position.getX(a), position.getY(a), position.getZ(a)).applyMatrix4(mesh.matrixWorld);
        const p2 = new THREE.Vector3(position.getX(b), position.getY(b), position.getZ(b)).applyMatrix4(mesh.matrixWorld);
        const p3 = new THREE.Vector3(position.getX(c), position.getY(c), position.getZ(c)).applyMatrix4(mesh.matrixWorld);
        const normal = new THREE.Vector3().crossVectors(p2.sub(p1), p3.sub(p1));
        const area = normal.length() * 0.5;
        if (!largest || area > largest.area) largest = { area, normal: normal.normalize() };
      }
    });
    if (!largest || largest.area <= 0) {
      showToast("error", "Auto Flip", "Tidak dapat menemukan permukaan model.", 4000);
      return;
    }
    const target = new THREE.Vector3(0, -1, 0);
    const rotation = new THREE.Quaternion().setFromUnitVectors(largest.normal, target);
    currentGroup.quaternion.premultiply(rotation);
    placeModelOnBed();
    showToast("success", "Auto Flip", "Permukaan terbesar telah diletakkan pada bed.", 3500);
  });
}

function createDashedBoundingBox(group) {
  const box = new THREE.Box3().setFromObject(group);
  const sizeX = Math.abs(box.max.x - box.min.x);
  const sizeY = Math.abs(box.max.y - box.min.y);
  const sizeZ = Math.abs(box.max.z - box.min.z);

  const helperGeo = new THREE.BoxGeometry(sizeX, sizeY, sizeZ);
  const edgesGeo = new THREE.EdgesGeometry(helperGeo);
  const dashedMat = new THREE.LineDashedMaterial({
    color: CONFIG.colors.boundingLine,
    dashSize: 3,
    gapSize: 2,
    linewidth: 1,
  });
  const dashedLines = new THREE.LineSegments(edgesGeo, dashedMat);
  dashedLines.computeLineDistances();
  dashedLines.position.set(0, sizeY / 2, 0);
  return dashedLines;
}

function updateGridForModel(maxDim) {
  const desiredSize = Math.max(300, Math.ceil((maxDim * 2.5) / 50) * 50);
  if (gridHelper) {
    scene.remove(gridHelper);
    gridHelper.geometry.dispose();
  }
  gridHelper = new THREE.GridHelper(
    desiredSize,
    30,
    CONFIG.colors.accentYellow,
    CONFIG.colors.gridSubdivision,
  );
  gridHelper.visible = toggleGridInput.checked;
  scene.add(gridHelper);
}

function convertUnit(valMM, unit) {
  switch (unit) {
    case "cm":
      return valMM / 10.0;
    case "m":
      return valMM / 1000.0;
    case "inch":
      return valMM / 25.4;
    default:
      return valMM;
  }
}

function updateDimensionsDisplay() {
  if (!isFileLoaded) return;

  const unit = selectUnit.value;
  const decimals = parseInt(selectDecimals.value);

  const valX = convertUnit(modelDimensionsMM.x, unit).toFixed(decimals);
  const valY = convertUnit(modelDimensionsMM.y, unit).toFixed(decimals);
  const valZ = convertUnit(modelDimensionsMM.z, unit).toFixed(decimals);

  dimXElem.innerText = `${valX} ${unit}`;
  dimYElem.innerText = `${valY} ${unit}`;
  dimZElem.innerText = `${valZ} ${unit}`;

  update3DLabels(valX, valY, valZ, unit);
}

selectUnit.addEventListener("change", updateDimensionsDisplay);
selectDecimals.addEventListener("change", updateDimensionsDisplay);

btnResetDim.addEventListener("click", () => {
  selectUnit.value = "mm";
  selectDecimals.value = "0";
  updateDimensionsDisplay();
});

function createTextSprite(typeOrText, valueWithUnit = "") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  let type = "";
  let val = "";
  if (valueWithUnit) {
    type = typeOrText;
    val = valueWithUnit;
  } else if (typeOrText.includes(":")) {
    const parts = typeOrText.split(":");
    type = parts[0].trim();
    val = parts.slice(1).join(":").trim();
  } else {
    val = typeOrText;
  }

  const x = 6;
  const y = 6;
  const w = canvas.width - 12;
  const h = canvas.height - 12;
  const r = 24;

  // Rounded container
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.fillStyle = "rgba(10, 10, 14, 0.95)";
  ctx.fill();
  ctx.strokeStyle = "#fbc861";
  ctx.lineWidth = 6;
  ctx.stroke();

  if (type) {
    // Left badge tag for axis indicator
    const badgeW = 100;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + badgeW, y);
    ctx.lineTo(x + badgeW, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = "rgba(251, 200, 97, 0.3)";
    ctx.fill();
    ctx.strokeStyle = "#fbc861";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = "bold 58px 'Segoe UI', Roboto, Arial, sans-serif";
    ctx.fillStyle = "#fbc861";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(type, x + badgeW / 2, y + h / 2 + 2);

    ctx.font = "bold 50px 'Segoe UI', Roboto, Arial, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const valX = x + badgeW + (w - badgeW) / 2;
    ctx.fillText(val, valX, y + h / 2 + 2);
  } else {
    ctx.font = "bold 52px 'Segoe UI', Roboto, Arial, sans-serif";
    ctx.fillStyle = "#fbc861";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(val, canvas.width / 2, canvas.height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.renderOrder = 9999;
  return sprite;
}

function update3DLabels(valX, valY, valZ, unit) {
  while (labelsGroup.children.length > 0) {
    const obj = labelsGroup.children[0];
    if (obj.material && obj.material.map) obj.material.map.dispose();
    labelsGroup.remove(obj);
  }

  const sizeX = modelDimensionsMM.x;
  const sizeY = modelDimensionsMM.y;
  const sizeZ = modelDimensionsMM.z;

  // Responsive scale: significantly larger on mobile so numbers are clearly readable without manual zoom
  const isMobile = window.innerWidth <= 768;
  const scaleMultiplier = isMobile ? 0.44 : 0.32;
  const spriteScale = Math.max(sizeX, sizeY, sizeZ) * scaleMultiplier;
  const spriteH = spriteScale * 0.25;

  const labelX = createTextSprite("P", `${valX} ${unit}`);
  labelX.position.set(0, 0, sizeY / 2 + spriteScale * 0.35);
  labelX.scale.set(spriteScale, spriteH, 1);
  labelsGroup.add(labelX);

  const labelY = createTextSprite("L", `${valY} ${unit}`);
  labelY.position.set(sizeX / 2 + spriteScale * 0.35, 0, 0);
  labelY.scale.set(spriteScale, spriteH, 1);
  labelsGroup.add(labelY);

  const labelZ = createTextSprite("T", `${valZ} ${unit}`);
  labelZ.position.set(-(sizeX / 2) - spriteScale * 0.35, sizeZ / 2, 0);
  labelZ.scale.set(spriteScale, spriteH, 1);
  labelsGroup.add(labelZ);

  labelsGroup.visible = toggleBboxInput.checked;
}

/* --- CLIPPING PLANES FOR BOTH STL & MULTI-PART STEP --- */
function updateClippingPlanes() {
  const activePlanes = toggleCutActive.checked
    ? [planes[currentActiveAxis]]
    : [];

  if (currentGroup) {
    currentGroup.traverse((child) => {
      if (child.isMesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => {
            mat.clippingPlanes = activePlanes;
            mat.clipShadows = true;
            mat.needsUpdate = true;
          });
        } else {
          child.material.clippingPlanes = activePlanes;
          child.material.clipShadows = true;
          child.material.needsUpdate = true;
        }
      }
    });
  }
}

function updatePlaneConstant(axisKey) {
  const val = parseFloat(singleCutSlider.value);
  sliderValues[axisKey] = val;
  const plane = planes[axisKey];

  if (axisKey === "x") {
    plane.constant = plane.normal.x > 0 ? -val : val;
  } else if (axisKey === "y") {
    plane.constant = plane.normal.z > 0 ? -val : val;
  } else if (axisKey === "z") {
    const targetWorldY = centerZWorld + val;
    plane.constant = plane.normal.y < 0 ? targetWorldY : -targetWorldY;
  }
}

function syncSliderRange() {
  const halfDim = (modelDimensionsMM[currentActiveAxis] || 100) / 2;
  singleCutSlider.min = -halfDim;
  singleCutSlider.max = halfDim;
  singleCutSlider.value = sliderValues[currentActiveAxis] || 0;
  updatePlaneConstant(currentActiveAxis);
}

toggleCutActive.addEventListener("change", function () {
  const active = this.checked;
  singleCutSlider.disabled = !active;
  btnFlipCut.disabled = !active;
  updateClippingPlanes();
});

btnResetCut.addEventListener("click", () => {
  toggleCutActive.checked = false;
  singleCutSlider.value = 0;
  sliderValues.x = 0;
  sliderValues.y = 0;
  sliderValues.z = 0;
  singleCutSlider.disabled = true;
  btnFlipCut.disabled = true;
  updatePlaneConstant(currentActiveAxis);
  updateClippingPlanes();
});

axisRadios.forEach((radio) => {
  radio.addEventListener("change", (e) => {
    currentActiveAxis = e.target.value;
    syncSliderRange();
    updateClippingPlanes();
  });
});

singleCutSlider.addEventListener("input", () => {
  updatePlaneConstant(currentActiveAxis);
});

btnFlipCut.addEventListener("click", () => {
  planes[currentActiveAxis].normal.negate();
  updatePlaneConstant(currentActiveAxis);
});

toggleGridInput.addEventListener("change", function () {
  gridHelper.visible = this.checked;
});
toggleBboxInput.addEventListener("change", function () {
  if (dashedBoundingBox) dashedBoundingBox.visible = this.checked;
  labelsGroup.visible = this.checked;
});
toggleEdgesInput.addEventListener("change", function () {
  if (currentGroup) {
    currentGroup.traverse((child) => {
      if (child.name === "cad_edge") child.visible = this.checked;
    });
  }
});
toggleDoubleSideInput.addEventListener("change", function () {
  if (currentGroup && currentFileType === "stl") {
    currentGroup.children.forEach((child) => {
      if (child.name === "stl_back") child.visible = this.checked;
    });
  }
});
