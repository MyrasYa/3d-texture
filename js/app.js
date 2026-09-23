      /* --- PROCESSED 3D COUNTER (DATABASE-BACKED) --- */
      const API_BASE_URL = "./api/";
      let cachedCounter = 52400; // Fallback value
      let lastCounterUpdate = 0;
      const COUNTER_UPDATE_INTERVAL = 30000; // 30 seconds

      async function getProcessedCountFromAPI() {
        try {
          const response = await fetch(API_BASE_URL + "get-counter.php");
          if (!response.ok) throw new Error("API request failed");
          const data = await response.json();
          if (data.success) {
            cachedCounter = data.counter;
            lastCounterUpdate = Date.now();
            return data.counter;
          }
        } catch (error) {
          console.warn("Failed to fetch counter from API:", error);
        }
        return cachedCounter;
      }

      function updateProcessedCountDisplay(val, animate = false) {
        const el = document.getElementById("stl-counter-val");
        if (!el) return;
        el.innerText = Number(val).toLocaleString();
        if (animate) {
          el.classList.remove("counter-pop");
          void el.offsetWidth;
          el.classList.add("counter-pop");
        }
      }

      async function calculateProcessedCount() {
        const current = await getProcessedCountFromAPI();
        updateProcessedCountDisplay(current);
      }

      async function incrementProcessedCount() {
        try {
          const response = await fetch(API_BASE_URL + "increment-counter.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
          if (!response.ok) throw new Error("API request failed");
          const data = await response.json();
          if (data.success) {
            cachedCounter = data.new_counter;
            updateProcessedCountDisplay(data.new_counter, true);
          }
        } catch (error) {
          console.warn("Failed to increment counter via API:", error);
          // Fallback to local increment
          cachedCounter++;
          updateProcessedCountDisplay(cachedCounter, true);
        }
      }

      // Auto-update counter periodically
      setInterval(async () => {
        const current = await getProcessedCountFromAPI();
        updateProcessedCountDisplay(current);
      }, COUNTER_UPDATE_INTERVAL);

      const loadingOverlay = document.getElementById("loading-overlay");
      const loadingOverlayText = document.getElementById(
        "loading-overlay-text",
      );
      const loadingProgressBar = document.getElementById(
        "loading-progress-bar",
      );
      const loadingProgressFill = document.getElementById(
        "loading-progress-fill",
      );
      const loadingCancelBtn = document.getElementById("loading-cancel-btn");

      /* --- 3D ENGINE & SCENE SETUP --- */
      const CONFIG = {
        colors: {
          background: 0x0a0a0c,
          accentYellow: 0xfbc861,
          gridSubdivision: 0x333333,
          frontFace: 0x0077ff,
          backFace: 0xff3355,
          boundingLine: 0xfbc861,
          cadEdgeColor: 0x111111,
          labelBackground: "rgba(10, 10, 12, 0.85)",
        },
        grid: { size: 300, divisions: 30 },
        material: { specular: 0x222222, shininess: 80 },
      };

      const container = document.getElementById("canvas-container");
      const fileInput = document.getElementById("cad-file-input");
      const btnLoadSample = document.getElementById("btn-load-sample");
      const btnLoadSampleStl = document.getElementById("btn-load-sample-stl");
      const btnOpenSkp = document.getElementById("btn-open-skp");
      const skpFileInput = document.getElementById("skp-file-input");
      const toggleGridInput = document.getElementById("toggle-grid");
      const toggleBboxInput = document.getElementById("toggle-bbox");
      const toggleEdgesInput = document.getElementById("toggle-edges");
      const toggleDoubleSideInput =
        document.getElementById("toggle-doubleside");
      if (loadingCancelBtn) {
        loadingCancelBtn.addEventListener("click", () => {
          if (isLargeFileProcessing) {
            showToast(
              "warning",
              "Processing Dibatalkan",
              "File processing dibatalkan oleh pengguna.",
              3000,
            );
            hideLoading();
          }
        });
      }

      // Unit & Dimension Elements
      const selectUnit = document.getElementById("select-unit");
      const selectDecimals = document.getElementById("select-decimals");
      const btnResetDim = document.getElementById("btn-reset-dim");
      const dimXElem = document.getElementById("dim-x");
      const dimYElem = document.getElementById("dim-y");
      const dimZElem = document.getElementById("dim-z");

      // Transform Control Elements
      window.rotationXSlider = document.getElementById("rotation-x-slider");
      window.rotationYSlider = document.getElementById("rotation-y-slider");
      window.rotationXValue = document.getElementById("rotation-x-value");
      window.rotationYValue = document.getElementById("rotation-y-value");
      window.btnFlipX = document.getElementById("btn-flip-x");
      window.btnFlipY = document.getElementById("btn-flip-y");
      window.btnFlipZ = document.getElementById("btn-flip-z");
      window.btnResetTransform = document.getElementById("btn-reset-transform");

      // Top UI Elements
      const btnToggleOpenFile = document.getElementById("btn-toggle-openfile");
      const btnToggleUi = document.getElementById("btn-toggle-ui");
      const btnResetView = document.getElementById("btn-reset-view");
      const openfilePanel = document.getElementById("openfile-panel");
      const controlPanel = document.getElementById("control-panel");
      const linkTriggerOpenFile = document.getElementById(
        "link-trigger-openfile",
      );

      // Cross Section Elements
      const btnTriggerCut = document.getElementById("btn-trigger-cut");
      const sectionCutPanel = document.getElementById("section-cut-panel");
      const toggleCutActive = document.getElementById("toggle-cut-active");
      const singleCutSlider = document.getElementById("single-cut-slider");
      const btnFlipCut = document.getElementById("btn-flip-cut");
      const btnResetCut = document.getElementById("btn-reset-cut");
      const axisRadios = document.querySelectorAll('input[name="cut-axis"]');

      // Estimation Elements
      const btnTriggerEst = document.getElementById("btn-trigger-est");
      const estimationPanel = document.getElementById("estimation-panel");
      const btnResetEst = document.getElementById("btn-reset-est");
      const estMaterial = document.getElementById("est-material");
      const customDensityRow = document.getElementById("custom-density-row");
      const estCustomDensity = document.getElementById("est-custom-density");
      const estInfillSlider = document.getElementById("est-infill-slider");
      const infillLabel = document.getElementById("infill-label");
      const estSupportSlider = document.getElementById("est-support-slider");
      const supportLabel = document.getElementById("support-label");
      const autoSupportDetect = document.getElementById("auto-support-detect");
      const supportComplexityDisplay = document.getElementById(
        "support-complexity-display",
      );
      const supportComplexityBadge = document.getElementById(
        "support-complexity-badge",
      );
      const supportComplexityText = document.getElementById(
        "support-complexity-text",
      );
      const supportComplexityIcon = document.getElementById(
        "support-complexity-icon",
      );
      const estResultBox = document.getElementById("est-result-box");
      const rowVolRes = document.getElementById("row-vol-res");
      const rowWeightRes = document.getElementById("row-weight-res");
      const estDisclaimerBox = document.getElementById("est-disclaimer-box");
      const estStatusMsg = document.getElementById("est-status-msg");
      const estVolumeVal = document.getElementById("est-volume-val");
      const estWeightVal = document.getElementById("est-weight-val");

      let scene, camera, renderer, controls;
      let gridHelper;
      let currentGroup = null;
      let dashedBoundingBox = null;
      let labelsGroup = new THREE.Group();

      let modelDimensionsMM = { x: 0, y: 0, z: 0 };
      let modelVolumeCm3 = 0;
      let isFileLoaded = false;
      let isWatertight = true;
      let currentActiveAxis = "x";
      let centerZWorld = 0;
      let currentFileType = "stl";
      let currentSupportComplexity = null;
      let currentFileSizeMB = 0; // Always store as number
      let isLargeFileProcessing = false;
      let processingProgress = 0;

      // OpenCASCADE WASM Engine instance
      let occtEngine = null;
      let occtInitPromise = null;

      function closeAllPanels() {
        openfilePanel.classList.remove("active");
        controlPanel.classList.remove("active");
        sectionCutPanel.classList.remove("active");
        estimationPanel.classList.remove("active");
      }

      document.querySelectorAll("[data-panel-close]").forEach((btn) => {
        btn.addEventListener("click", () => closeAllPanels());
      });

      btnToggleOpenFile.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasActive = openfilePanel.classList.contains("active");
        closeAllPanels();
        if (!wasActive) openfilePanel.classList.add("active");
      });

      btnToggleUi.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasActive = controlPanel.classList.contains("active");
        closeAllPanels();
        if (!wasActive) controlPanel.classList.add("active");
      });

      btnTriggerCut.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasActive = sectionCutPanel.classList.contains("active");
        closeAllPanels();
        if (!wasActive) sectionCutPanel.classList.add("active");
      });

      btnTriggerEst.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasActive = estimationPanel.classList.contains("active");
        closeAllPanels();
        if (!wasActive) {
          estimationPanel.classList.add("active");
          updateWeightEstimation();
        }
      });

      container.addEventListener("click", closeAllPanels);

      linkTriggerOpenFile.addEventListener("click", () => {
        closeAllPanels();
        openfilePanel.classList.add("active");
      });

      // Clipping Planes Definition (X, Y, Z in world space)
      const planes = {
        x: new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0),
        y: new THREE.Plane(new THREE.Vector3(0, 0, -1), 0),
        z: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0),
      };

      const sliderValues = { x: 0, y: 0, z: 0 };

      /* --- RECORD UPLOAD HISTORY TO DATABASE --- */
      async function recordUploadHistory(
        fileName,
        fileSize,
        dimensions,
        volume,
        material,
        weight,
        supportComplexity,
      ) {
        try {
          const uploadData = {
            file_name: fileName,
            file_type: currentFileType,
            file_size_mb: parseFloat(fileSize) || 0,
            dimensions_x_mm: dimensions?.x || null,
            dimensions_y_mm: dimensions?.y || null,
            dimensions_z_mm: dimensions?.z || null,
            volume_cm3: volume || null,
            material_used: material || null,
            estimated_weight_gram: weight || null,
            support_complexity: supportComplexity || null,
          };

          const response = await fetch(API_BASE_URL + "upload-history.php", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(uploadData),
          });

          const data = await response.json();

          console.log("Upload History Response:", response.status, data);

          if (data.success) {
            console.log("Upload history recorded:", data.id);
          } else {
            console.warn("Upload history rejected:", data.error);
          }
        } catch (error) {
          console.warn("Failed to record upload history:", error);
        }
      }

