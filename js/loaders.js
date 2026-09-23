      /* --- LARGE FILE PROCESSING OPTIMIZATION --- */
      function showLoadingWithProgress(
        message,
        showProgress = false,
        showCancel = false,
      ) {
        if (loadingOverlay) loadingOverlay.style.display = "block";
        if (loadingOverlayText) loadingOverlayText.innerText = message;
        if (loadingProgressBar)
          loadingProgressBar.style.display = showProgress ? "block" : "none";
        if (loadingCancelBtn)
          loadingCancelBtn.style.display = showCancel ? "block" : "none";
        if (showProgress && loadingProgressFill) {
          loadingProgressFill.style.width = "0%";
        }
      }

      function updateLoadingProgress(percent) {
        if (
          loadingProgressBar &&
          loadingProgressBar.style.display !== "none" &&
          loadingProgressFill
        ) {
          loadingProgressFill.style.width =
            Math.min(100, Math.max(0, percent)) + "%";
        }
      }

      function hideLoading() {
        if (loadingOverlay) loadingOverlay.style.display = "none";
        isLargeFileProcessing = false;
        processingProgress = 0;
      }

      function shouldOptimizeFile(fileSizeMB) {
        // Optimize files larger than 50MB
        return fileSizeMB > 50;
      }

      function simplifyGeometry(geometry, targetReduction = 0.3) {
        // Simple vertex reduction for large files
        // This is a basic implementation - for production, consider using meshoptimizer.js
        try {
          const pos = geometry.attributes.position;
          const index = geometry.index;

          if (!pos || pos.count === 0) return geometry;

          const originalVertexCount = pos.count;
          const targetVertexCount = Math.floor(
            originalVertexCount * (1 - targetReduction),
          );

          if (targetVertexCount < 1000) return geometry; // Don't over-simplify small meshes

          // Simple distance-based vertex reduction
          const step = Math.floor(originalVertexCount / targetVertexCount);
          if (step <= 1) return geometry;

          const simplifiedPositions = [];
          for (let i = 0; i < pos.count; i += step) {
            simplifiedPositions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
          }

          const newGeometry = new THREE.BufferGeometry();
          newGeometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(simplifiedPositions, 3),
          );

          if (geometry.attributes.normal) {
            newGeometry.computeVertexNormals();
          }

          console.log(
            `Geometry simplified: ${originalVertexCount} → ${simplifiedPositions.length / 3} vertices (${Math.round((1 - targetReduction) * 100)}% retained)`,
          );

          return newGeometry;
        } catch (error) {
          console.warn("Geometry simplification failed:", error);
          return geometry;
        }
      }

      /* --- FINALIZING LOADED MODEL INTO SCENE --- */
      function finalizeLoadedModel(group, totalVolMm3, fileName, partCount, yUp = false) {
        clearPreviousData();
        // Blob URLs back local OBJ textures. They must stay alive while their
        // model is displayed, but can be released once a different format
        // replaces it.
        if (currentFileType !== "obj" && activeObjTextureUrls.length) {
          releaseObjectUrls(activeObjTextureUrls);
          activeObjTextureUrls = [];
        }

        // Measure collective bounding box before rotation
        const rawBox = new THREE.Box3().setFromObject(group);
        const center = new THREE.Vector3();
        rawBox.getCenter(center);
        // The imported GLB root can be scaled from metres to millimetres.
        // Convert the world-space bounding-box centre back to the group's
        // local space before shifting its children.
        const localCenter = group.worldToLocal(center.clone());

        // Shift internal children so collective CAD center is at (0, 0, 0)
        group.children.forEach((child) => {
          child.position.sub(localCenter);
        });

        // Recompute bounding box after centering
        rawBox.setFromObject(group);
        const sizeX = Math.abs(rawBox.max.x - rawBox.min.x);
        const sizeY = Math.abs(rawBox.max.y - rawBox.min.y);
        const sizeZ = Math.abs(rawBox.max.z - rawBox.min.z);

        // CAD files are Z-up, while GLB is already Y-up.
        if (yUp) {
          group.position.y = -rawBox.min.y;
        } else {
          group.rotation.x = -Math.PI / 2;
          group.position.y = sizeZ / 2;
        }

        currentGroup = group;
        scene.add(currentGroup);

        centerZWorld = sizeZ / 2;
        modelDimensionsMM = { x: sizeX, y: sizeY, z: sizeZ };

        // Dynamic grid and near/far plane scaling
        const maxDim = Math.max(sizeX, sizeY, sizeZ);
        updateGridForModel(maxDim);

        // Volume & Watertightness
        if (isNaN(totalVolMm3) || totalVolMm3 < 0.001) {
          isWatertight = false;
          modelVolumeCm3 = 0;
        } else {
          isWatertight = true;
          modelVolumeCm3 = totalVolMm3 / 1000.0;
        }

        isFileLoaded = true;

        // Reset flip state
        currentFlipState = { x: false, y: false, z: false };

        // Store original transform state for reset functionality
        storeOriginalTransform();
        
        // Reset rotation tracking variables
        currentRotationX = 0;
        currentRotationY = 0;
        
        // Initialize transform controls
        if (window.rotationXSlider) {
          window.rotationXSlider.value = "0";
          window.rotationXValue.textContent = "0°";
        }
        if (window.rotationYSlider) {
          window.rotationYSlider.value = "0";
          window.rotationYValue.textContent = "0°";
        }

        // Enable transform controls when file is loaded
        if (typeof updateTransformControlsState === 'function') {
          updateTransformControlsState();
        }

        // Auto-detect support complexity
        analyzeModelSupportComplexity(group);

        updateDimensionsDisplay();
        updateWeightEstimation();

        // Slider & Clipping Planes Setup
        sliderValues.x = 0;
        sliderValues.y = 0;
        sliderValues.z = 0;

        planes.x.normal.set(-1, 0, 0);
        planes.y.normal.set(0, 0, -1);
        planes.z.normal.set(0, -1, 0);

        syncSliderRange();
        updateClippingPlanes();

        // Bounding Box Helper
        dashedBoundingBox = createDashedBoundingBox(currentGroup);
        dashedBoundingBox.visible = toggleBboxInput.checked;
        scene.add(dashedBoundingBox);

        // Camera fit
        btnResetView.click();

        // Success Toast
        showToast(
          "success",
          "File Berhasil Dibuka!",
          `Model: <strong>${escapeHtml(fileName)}</strong><br>Format: <strong>${escapeHtml(currentFileType.toUpperCase())}</strong> (${partCount} part)<br>Dimensi: ${sizeX.toFixed(1)} x ${sizeY.toFixed(1)} x ${sizeZ.toFixed(1)} mm<br>Volume: ${modelVolumeCm3.toFixed(2)} cm³<br>Support: <strong>${escapeHtml(currentSupportComplexity || "Medium")}</strong> complexity`,
          6000,
        );

        // Increment processed 3D counter
        incrementProcessedCount();

        // Record upload history to database
        const currentMaterial =
          estMaterial.value === "custom"
            ? `Custom (${estCustomDensity.value} g/cm³)`
            : estMaterial.options[estMaterial.selectedIndex].text;
        const currentWeight = parseFloat(estWeightVal.innerText) || 0;

        recordUploadHistory(
          fileName,
          currentFileSizeMB,
          modelDimensionsMM,
          modelVolumeCm3,
          currentMaterial,
          currentWeight,
          currentSupportComplexity || null,
        );
      }

      /* --- STEP / STP / IGES PARSER (OPENCASCADE WASM) --- */
      async function loadStepOrIgesBuffer(arrayBuffer, fileName) {
        isLargeFileProcessing = true;
        showLoadingWithProgress(
          "PROSES WEBASSEMBLY CAD (LOKAL)...",
          true,
          currentFileSizeMB > 50,
        );

        // Simulate progress for WASM processing
        let progress = 0;
        const progressInterval = setInterval(() => {
          if (progress < 70) {
            progress += Math.random() * 10;
            updateLoadingProgress(progress);
          }
        }, 300);

        const occt = await initOcct();
        if (!occt) throw new Error("WebAssembly engine belum siap.");

        const fileBuffer = new Uint8Array(arrayBuffer);
        const isIges = fileName.endsWith(".igs") || fileName.endsWith(".iges");
        // Parameter khusus untuk optimasi load file besar (hingga 400MB)
        // linearDeflection (mm) dan angularDeflection (radians) yang lebih longgar
        // membuat jumlah mesh lebih sedikit sehingga rendering cepat & ringan
        const wasmParams = {
          linearDeflection: 0.5,
          angularDeflection: 0.5,
        };
        const result = isIges
          ? occt.ReadIgesFile(fileBuffer, wasmParams)
          : occt.ReadStepFile(fileBuffer, wasmParams);

        if (
          !result ||
          !result.success ||
          !result.meshes ||
          result.meshes.length === 0
        ) {
          throw new Error(
            "Gagal membaca geometri file CAD. Pastikan file valid (protokol STEP AP214 / AP242).",
          );
        }

        clearInterval(progressInterval);
        updateLoadingProgress(80);

        const group = new THREE.Group();
        let totalVolumeMm3 = 0;
        const outlineMat = new THREE.LineBasicMaterial({
          color: CONFIG.colors.cadEdgeColor,
        });

        for (let meshData of result.meshes) {
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
              meshData.attributes.position.array,
              3,
            ),
          );
          if (meshData.attributes.normal) {
            geometry.setAttribute(
              "normal",
              new THREE.Float32BufferAttribute(
                meshData.attributes.normal.array,
                3,
              ),
            );
          } else {
            geometry.computeVertexNormals();
          }

          const indexArray = Uint32Array.from(meshData.index.array);
          geometry.setIndex(new THREE.BufferAttribute(indexArray, 1));

          // Apply geometry simplification for large files
          if (shouldOptimizeFile(currentFileSizeMB)) {
            geometry = simplifyGeometry(geometry, 0.25); // Reduce to 75% for CAD files
          }

          // Add volume of this solid body
          const meshVol = calculateGeometryVolume(geometry);
          totalVolumeMm3 += Math.abs(meshVol);

          // CAD Colors Support
          let baseColor = meshData.color
            ? new THREE.Color(
                meshData.color[0],
                meshData.color[1],
                meshData.color[2],
              )
            : new THREE.Color(0x3a88e9);

          const defaultMat = new THREE.MeshPhongMaterial({
            color: baseColor,
            specular: CONFIG.material.specular,
            shininess: CONFIG.material.shininess,
            side: THREE.DoubleSide,
          });

          let materials = [defaultMat];

          // Per-face colors
          if (meshData.brep_faces && meshData.brep_faces.length > 0) {
            for (let face of meshData.brep_faces) {
              const faceColor = face.color
                ? new THREE.Color(face.color[0], face.color[1], face.color[2])
                : baseColor;
              materials.push(
                new THREE.MeshPhongMaterial({
                  color: faceColor,
                  specular: CONFIG.material.specular,
                  shininess: CONFIG.material.shininess,
                  side: THREE.DoubleSide,
                }),
              );
            }
            const triangleCount = indexArray.length / 3;
            let triangleIndex = 0;
            let faceColorGroupIndex = 0;
            while (triangleIndex < triangleCount) {
              const firstIndex = triangleIndex;
              let lastIndex = null;
              let materialIndex = null;
              if (faceColorGroupIndex >= meshData.brep_faces.length) {
                lastIndex = triangleCount;
                materialIndex = 0;
              } else if (
                triangleIndex < meshData.brep_faces[faceColorGroupIndex].first
              ) {
                lastIndex = meshData.brep_faces[faceColorGroupIndex].first;
                materialIndex = 0;
              } else {
                lastIndex = meshData.brep_faces[faceColorGroupIndex].last + 1;
                materialIndex = faceColorGroupIndex + 1;
                faceColorGroupIndex++;
              }
              geometry.addGroup(
                firstIndex * 3,
                (lastIndex - firstIndex) * 3,
                materialIndex,
              );
              triangleIndex = lastIndex;
            }
          }

          const mesh = new THREE.Mesh(
            geometry,
            materials.length > 1 ? materials : materials[0],
          );
          mesh.name = meshData.name || "CAD_Part";
          group.add(mesh);

          // CAD outline contour edges
          const edgesGeo = new THREE.EdgesGeometry(geometry, 35);
          const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
          edgesObj.name = "cad_edge";
          edgesObj.visible = toggleEdgesInput.checked;
          mesh.add(edgesObj);
        }

        updateLoadingProgress(100);

        setTimeout(() => {
          hideLoading();
          finalizeLoadedModel(
            group,
            totalVolumeMm3,
            fileName,
            result.meshes.length,
          );
        }, 200);
      }

      /* --- STL/STP PARSER --- */
      function loadSTLBuffer(arrayBuffer, fileName) {
        isLargeFileProcessing = true;
        showLoadingWithProgress(
          "MEMUAT GEOMETRI STL/STP...",
          true,
          currentFileSizeMB > 50,
        );

        // Simulate progress for loading
        let progress = 0;
        const progressInterval = setInterval(() => {
          if (progress < 80) {
            progress += Math.random() * 15;
            updateLoadingProgress(progress);
          }
        }, 200);

        const geometry = new THREE.STLLoader().parse(arrayBuffer);
        geometry.computeVertexNormals();

        clearInterval(progressInterval);
        updateLoadingProgress(90);

        // Apply geometry simplification for large files
        if (shouldOptimizeFile(currentFileSizeMB)) {
          showToast(
            "info",
            "Optimizing File",
            `File besar terdeteksi (${currentFileSizeMB.toFixed(1)} MB). Mengoptimasi geometri untuk performa lebih baik...`,
            4000,
          );
          geometry = simplifyGeometry(geometry, 0.3); // Reduce to 70% of original
          updateLoadingProgress(95);
        }

        const volMm3 = Math.abs(calculateGeometryVolume(geometry));

        // Fresh materials for every STL load
        const freshFrontMaterial = new THREE.MeshPhongMaterial({
          color: CONFIG.colors.frontFace,
          specular: CONFIG.material.specular,
          shininess: CONFIG.material.shininess,
          side: THREE.FrontSide,
          clippingPlanes: toggleCutActive.checked
            ? [planes[currentActiveAxis]]
            : [],
          clipShadows: true,
        });

        const freshBackMaterial = new THREE.MeshPhongMaterial({
          color: CONFIG.colors.backFace,
          specular: CONFIG.material.specular,
          shininess: CONFIG.material.shininess,
          side: THREE.BackSide,
          clippingPlanes: toggleCutActive.checked
            ? [planes[currentActiveAxis]]
            : [],
          clipShadows: true,
        });

        const frontMesh = new THREE.Mesh(geometry, freshFrontMaterial);
        const backMesh = new THREE.Mesh(geometry, freshBackMaterial);
        backMesh.name = "stl_back";
        backMesh.visible = toggleDoubleSideInput.checked;

        const group = new THREE.Group();
        group.add(frontMesh);
        group.add(backMesh);

        updateLoadingProgress(100);

        setTimeout(() => {
          hideLoading();
          finalizeLoadedModel(group, volMm3, fileName, 1);
        }, 200);
      }

      /* --- OBJ & MTL PARSER --- */
      async function loadOBJBuffer(
        objTextOrBuffer,
        mtlText = null,
        fileName = "model.obj",
        fileList = [],
      ) {
        isLargeFileProcessing = true;
        showLoadingWithProgress(
          mtlText
            ? "MEMUAT MODEL OBJ & MATERIAL MTL..."
            : "MEMUAT GEOMETRI OBJ...",
          true,
          currentFileSizeMB > 50,
        );

        // OBJ parsing is synchronous in this Three.js version, so use explicit
        // stages instead of simulated percentage changes that can mislead a
        // user waiting on a 200 MB+ scan.
        let progressInterval = null;

        let objText = "";
        if (typeof objTextOrBuffer === "string") {
          objText = objTextOrBuffer;
        } else if (objTextOrBuffer instanceof ArrayBuffer) {
          objText = new TextDecoder("utf-8").decode(objTextOrBuffer);
        } else if (objTextOrBuffer instanceof Uint8Array) {
          objText = new TextDecoder("utf-8").decode(objTextOrBuffer);
        } else {
          throw new Error("Data file OBJ tidak dikenali.");
        }
        const sourceAttributes = inspectObjSourceAttributes(objText);
        const sourceMaterialNames = getObjUseMaterialNames(objText);

        const objFile = (fileList || []).find((file) =>
          file && file.name && file.name.toLowerCase() === String(fileName).toLowerCase(),
        );
        const assets = buildObjAssetResolver(fileList, objFile);
        let textureLoadResolve;
        const textureLoadComplete = new Promise((resolve) => {
          textureLoadResolve = resolve;
        });
        const textureLoadErrors = [];
        assets.manager.onLoad = () => textureLoadResolve();
        assets.manager.onError = (url) => textureLoadErrors.push(url);

        try {
          let materialsCreator = null;
          if (mtlText) {
            try {
              const cleanedMtlText = normalizeMtlColorValues(
                normalizeMtlTextureDeclarations(mtlText),
              );
              const mtlLoader = new THREE.MTLLoader(assets.manager);
              mtlLoader.setMaterialOptions({
                side: THREE.DoubleSide,
              });
              if (loadingOverlayText) loadingOverlayText.innerText = "MEMBACA MATERIAL MTL...";
              updateLoadingProgress(18);
              materialsCreator = mtlLoader.parse(cleanedMtlText, "");
              materialsCreator.preload();
            } catch (mtlErr) {
              console.warn("Peringatan parsing MTL:", mtlErr);
              showToast(
                "warning",
                "Peringatan Material MTL",
                "Sebagian atribut material MTL tidak terbaca, menggunakan material default CAD.",
                5000,
              );
            }
          }

          const objLoader = new THREE.OBJLoader(assets.manager);
          if (materialsCreator) objLoader.setMaterials(materialsCreator);
          // Give the browser one frame to paint the loading overlay before the
          // synchronous OBJ parser starts working through a very large file.
          if (loadingOverlayText) loadingOverlayText.innerText = "MEMBACA GEOMETRI OBJ...";
          updateLoadingProgress(35);
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const group = objLoader.parse(objText);

          clearInterval(progressInterval);
          if (loadingOverlayText) loadingOverlayText.innerText = "MEMERIKSA GEOMETRI, NORMAL, DAN UV...";
          updateLoadingProgress(72);

          const meshes = [];
          let totalTriangles = 0;
          group.traverse((child) => {
            if (!child.isMesh || !child.geometry) return;
            meshes.push(child);
            totalTriangles += getTriangleCount(child.geometry);
          });

          if (meshes.length === 0) {
            throw new Error("File OBJ tidak memuat geometri mesh 3D yang valid.");
          }

          // Never use the old vertex-skipping simplifier for OBJ: it removes
          // UVs, indices and material groups, which corrupts texture mapping.
          // For large models, retaining source geometry is both safer and more
          // visually accurate; expensive generated edge lines are omitted.
          const createEdges =
            toggleEdgesInput.checked && totalTriangles <= OBJ_EDGE_TRIANGLE_LIMIT;
          const calculateVolume = totalTriangles <= OBJ_VOLUME_TRIANGLE_LIMIT;
          const outlineMat = createEdges
            ? new THREE.LineBasicMaterial({ color: CONFIG.colors.cadEdgeColor })
            : null;
          let totalVolumeMm3 = 0;

          if (loadingOverlayText) loadingOverlayText.innerText = "MENYIAPKAN MATERIAL SOURCE...";
          meshes.forEach((child) => {
            const geometry = child.geometry;
            if (!geometry.attributes.normal) geometry.computeVertexNormals();
            Object.keys(geometry.attributes).forEach((name) => {
              geometry.attributes[name].setUsage(THREE.StaticDrawUsage);
            });
            if (geometry.index) geometry.index.setUsage(THREE.StaticDrawUsage);
            geometry.computeBoundingSphere();
            child.frustumCulled = true;

            if (calculateVolume) {
              const meshVol = calculateGeometryVolume(geometry);
              if (!isNaN(meshVol)) totalVolumeMm3 += Math.abs(meshVol);
            } else {
              totalVolumeMm3 = NaN;
            }

            if (!child.material) {
              child.material = new THREE.MeshPhongMaterial({
                color: 0x3a88e9,
                specular: CONFIG.material.specular,
                shininess: CONFIG.material.shininess,
                side: THREE.DoubleSide,
              });
            }
            const materials = Array.isArray(child.material)
              ? child.material
              : [child.material];
            materials.forEach((material) => configureObjMaterial(material, !!materialsCreator));

            if (createEdges) {
              const edgesObj = new THREE.LineSegments(
                new THREE.EdgesGeometry(geometry, 35),
                outlineMat,
              );
              edgesObj.name = "cad_edge";
              edgesObj.visible = true;
              child.add(edgesObj);
            }
          });

          const textureCount = new Set();
          group.traverse((child) => {
            const materials = child.isMesh
              ? Array.isArray(child.material)
                ? child.material
                : [child.material]
              : [];
            materials.filter(Boolean).forEach((material) => {
              ["map", "emissiveMap", "specularMap", "normalMap", "bumpMap", "alphaMap"].forEach((key) => {
                if (material[key]) textureCount.add(material[key]);
              });
            });
          });

          if (textureCount.size) {
            updateLoadingProgress(92);
            if (loadingOverlayText) loadingOverlayText.innerText = "MEMUAT TEKSTUR MATERIAL...";
            await Promise.race([
              textureLoadComplete,
              new Promise((resolve) => setTimeout(resolve, 30000)),
            ]);
          }

          const objProfile = collectObjProfile(
            group,
            totalTriangles,
            sourceAttributes,
            sourceMaterialNames,
            materialsCreator,
          );
          console.info("[OBJ import profile]", objProfile);
          if (objProfile.missingMtlMaterials.length) {
            showToast(
              "warning",
              "Material MTL Tidak Cocok",
              `OBJ meminta material <strong>${escapeHtml(objProfile.missingMtlMaterials.slice(0, 3).join(", "))}</strong>, tetapi nama tersebut tidak ada di MTL yang dipilih.`,
              8000,
            );
          }

          if (assets.unresolved.size || textureLoadErrors.length) {
            const unavailable = [...assets.unresolved].slice(0, 3).join(", ");
            showToast(
              "warning",
              "Sebagian Tekstur Tidak Ditemukan",
              unavailable
                ? `Pilih juga file tekstur berikut saat import: <strong>${escapeHtml(unavailable)}</strong>.`
                : "Satu atau lebih file tekstur tidak dapat dibaca oleh browser.",
              8000,
            );
          }
          if (!createEdges && toggleEdgesInput.checked) {
            showToast(
              "info",
              "Garis Tepi Dinonaktifkan untuk Model Besar",
              `Model berisi ${totalTriangles.toLocaleString()} segitiga. Geometri dan UV asli tetap dipertahankan agar tekstur akurat.`,
              7000,
            );
          }
          if (!calculateVolume) {
            showToast(
              "info",
              "Perhitungan Volume Dilewati",
              "Estimasi berat dinonaktifkan untuk model yang sangat padat agar viewer tetap responsif.",
              7000,
            );
          }

          updateLoadingProgress(100);
          if (loadingOverlayText) loadingOverlayText.innerText = "MENAMBAHKAN MODEL KE VIEWER...";
          await new Promise((resolve) => requestAnimationFrame(resolve));
          hideLoading();
          // OBJ does not impose a universal up-axis. Preserve its source
          // orientation and only translate it for centering/floor placement.
          finalizeLoadedModel(group, totalVolumeMm3, fileName, meshes.length, true);
          releaseObjectUrls(activeObjTextureUrls);
          activeObjTextureUrls = assets.objectUrls;
        } catch (error) {
          clearInterval(progressInterval);
          releaseObjectUrls(assets.objectUrls);
          throw error;
        }
      }

      /* --- SKP (SKETCHUP) PARSER (OPENSKP) --- */
      async function loadSKPBuffer(arrayBuffer, fileName) {
        isLargeFileProcessing = true;
        showLoadingWithProgress(
          "PROSES MODEL SKETCHUP (.SKP)...",
          true,
          currentFileSizeMB > 50,
        );

        // Simulate progress for SKP processing
        let progress = 0;
        const progressInterval = setInterval(() => {
          if (progress < 75) {
            progress += Math.random() * 12;
            updateLoadingProgress(progress);
          }
        }, 250);

        if (typeof OpenSKP === "undefined") {
          throw new Error("Pustaka OpenSKP belum termuat.");
        }

        // Parse SKP binary into 3D scene representation
        const skpScene = OpenSKP.buildScene(arrayBuffer);
        if (
          !skpScene ||
          !skpScene.glbPrimitives ||
          skpScene.glbPrimitives.length === 0
        ) {
          throw new Error(
            "Gagal membaca geometri file SketchUp (.skp). Pastikan model memuat objek atau mesh 3D.",
          );
        }

        clearInterval(progressInterval);
        updateLoadingProgress(85);

        const objText = OpenSKP.toOBJ(skpScene, "model.mtl");
        const mtlText = OpenSKP.toMTL ? OpenSKP.toMTL(skpScene) : null;

        let materialsCreator = null;
        if (mtlText) {
          try {
            const mtlLoader = new THREE.MTLLoader();
            materialsCreator = mtlLoader.parse(mtlText, "");
            materialsCreator.preload();
          } catch (mtlErr) {
            console.warn("Peringatan material SKP:", mtlErr);
          }
        }

        const objLoader = new THREE.OBJLoader();
        if (materialsCreator) {
          objLoader.setMaterials(materialsCreator);
        }

        const group = objLoader.parse(objText);

        // OpenSKP coordinates are in meters; scale geometries by 1000 to convert to mm (CAD standard)
        const outlineMat = new THREE.LineBasicMaterial({
          color: CONFIG.colors.cadEdgeColor,
        });
        let totalVolumeMm3 = 0;
        let partCount = 0;

        group.traverse((child) => {
          if (child.isMesh && child.geometry) {
            partCount++;
            child.geometry.scale(1000, 1000, 1000);

            // Apply geometry simplification for large files
            if (shouldOptimizeFile(currentFileSizeMB)) {
              child.geometry = simplifyGeometry(child.geometry, 0.2); // Reduce to 80% for SKP
            }

            if (!child.geometry.attributes.normal) {
              child.geometry.computeVertexNormals();
            }

            const meshVol = calculateGeometryVolume(child.geometry);
            if (!isNaN(meshVol)) {
              totalVolumeMm3 += Math.abs(meshVol);
            }

            const defaultColor = new THREE.Color(0x3a88e9);
            const applyMatSettings = (mat) => {
              mat.side = THREE.DoubleSide;
              if (
                !materialsCreator &&
                (!mat.color ||
                  mat.color.getHex() === 0xffffff ||
                  mat.color.getHex() === 0xcccccc)
              ) {
                mat.color = defaultColor.clone();
              }
              mat.specular = new THREE.Color(CONFIG.material.specular);
              mat.shininess = CONFIG.material.shininess;
            };

            if (!child.material) {
              child.material = new THREE.MeshPhongMaterial({
                color: defaultColor,
                specular: CONFIG.material.specular,
                shininess: CONFIG.material.shininess,
                side: THREE.DoubleSide,
              });
            } else if (Array.isArray(child.material)) {
              child.material.forEach(applyMatSettings);
            } else {
              applyMatSettings(child.material);
            }

            // CAD outline contour edges
            const edgesGeo = new THREE.EdgesGeometry(child.geometry, 35);
            const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
            edgesObj.name = "cad_edge";
            edgesObj.visible = toggleEdgesInput.checked;
            child.add(edgesObj);
          }
        });

        if (partCount === 0) {
          throw new Error("File SKP tidak memuat geometri mesh 3D yang valid.");
        }

        updateLoadingProgress(100);

        setTimeout(() => {
          hideLoading();
          finalizeLoadedModel(group, totalVolumeMm3, fileName, partCount);
        }, 200);
      }

      /* --- OBJ / MTL ASSET RESOLUTION --- */
      // OBJ packages often arrive as a folder containing an OBJ, one or more
      // MTL files, and a textures subfolder. File.name only exposes the last
      // path segment in many browsers, so resolve both full relative paths and
      // basenames, case-insensitively.
      let activeObjTextureUrls = [];
      const OBJ_EDGE_TRIANGLE_LIMIT = 300000;
      const OBJ_VOLUME_TRIANGLE_LIMIT = 2500000;

      function releaseObjectUrls(urls) {
        (urls || []).forEach((url) => URL.revokeObjectURL(url));
      }

      function normalizeObjAssetKey(reference) {
        let key = String(reference || "").trim().replace(/^['"]|['"]$/g, "");
        try {
          key = decodeURIComponent(key);
        } catch (_) {
          // Exporters sometimes leave a literal '%' in their filenames.
        }
        key = key.replace(/^file:\/+/i, "").split(/[?#]/, 1)[0];
        const parts = key.replace(/\\/g, "/").split("/");
        const cleanParts = [];
        parts.forEach((part) => {
          if (!part || part === ".") return;
          if (part === "..") {
            cleanParts.pop();
            return;
          }
          cleanParts.push(part);
        });
        return cleanParts.join("/").toLowerCase();
      }

      function basenameForObjAsset(reference) {
        const key = normalizeObjAssetKey(reference);
        return key.slice(key.lastIndexOf("/") + 1);
      }

      function getObjFileKeys(file) {
        const keys = new Set();
        [file && file.name, file && file.webkitRelativePath].forEach((name) => {
          const key = normalizeObjAssetKey(name);
          if (!key) return;
          keys.add(key);
          keys.add(basenameForObjAsset(key));
        });
        return keys;
      }

      function getObjDirectory(file) {
        const relativePath = normalizeObjAssetKey(
          (file && file.webkitRelativePath) || "",
        );
        const slash = relativePath.lastIndexOf("/");
        return slash > -1 ? relativePath.slice(0, slash) : "";
      }

      function getObjMtlReferences(objText) {
        const libraries = [];
        String(objText || "").split(/\r?\n/).forEach((line) => {
          const match = line.match(/^\s*mtllib\s+(.+?)\s*$/i);
          if (!match) return;
          const quoted = [...match[1].matchAll(/["']([^"']+)["']/g)].map(
            (item) => item[1],
          );
          libraries.push(...(quoted.length ? quoted : [match[1]]));
        });
        return [...new Set(libraries.map(normalizeObjAssetKey).filter(Boolean))];
      }

      function inspectObjSourceAttributes(objText) {
        return {
          hasSourceNormals: /^\s*vn\s+/im.test(objText),
          hasSourceUV: /^\s*vt\s+/im.test(objText),
        };
      }

      function getObjUseMaterialNames(objText) {
        const names = new Set();
        String(objText || "").split(/\r?\n/).forEach((line) => {
          const match = line.match(/^\s*usemtl\s+(.+?)\s*$/i);
          if (match) names.add(match[1]);
        });
        return [...names];
      }

      function findMtlForObj(objText, objFile, files) {
        const mtlFiles = (files || []).filter((file) => /\.mtl$/i.test(file.name));
        const references = getObjMtlReferences(objText);
        const objDirectory = getObjDirectory(objFile);

        for (const reference of references) {
          const candidates = new Set([reference, basenameForObjAsset(reference)]);
          if (objDirectory) candidates.add(`${objDirectory}/${reference}`);
          const match = mtlFiles.find((file) => {
            const fileKeys = getObjFileKeys(file);
            return [...candidates].some((candidate) => fileKeys.has(candidate));
          });
          if (match) return { file: match, references };
        }

        // A package with exactly one MTL has an unambiguous, useful fallback.
        return { file: mtlFiles.length === 1 ? mtlFiles[0] : null, references };
      }

      function buildObjAssetResolver(files, objFile) {
        const fileByKey = new Map();
        const objectUrlByFile = new Map();
        const objectUrls = [];
        const unresolved = new Set();
        const objDirectory = getObjDirectory(objFile);

        (files || []).forEach((file) => {
          getObjFileKeys(file).forEach((key) => {
            if (!fileByKey.has(key)) fileByKey.set(key, file);
          });
        });

        const resolveFile = (url) => {
          const key = normalizeObjAssetKey(url);
          const candidates = [key, basenameForObjAsset(key)];
          if (objDirectory && key) candidates.push(`${objDirectory}/${key}`);
          for (const candidate of candidates) {
            if (fileByKey.has(candidate)) return fileByKey.get(candidate);
          }
          return null;
        };

        const manager = new THREE.LoadingManager();
        manager.setURLModifier((url) => {
          if (/^(blob:|data:|https?:)/i.test(url)) return url;
          const file = resolveFile(url);
          if (!file) {
            unresolved.add(normalizeObjAssetKey(url) || String(url));
            return url;
          }
          if (!objectUrlByFile.has(file)) {
            const objectUrl = URL.createObjectURL(file);
            objectUrlByFile.set(file, objectUrl);
            objectUrls.push(objectUrl);
          }
          return objectUrlByFile.get(file);
        });

        return { manager, objectUrls, unresolved };
      }

      // Older MTLLoader versions treat unsupported map flags as part of the
      // filename. Remove those flags without touching -s, -o, and -bm, which
      // this bundled loader understands and applies to the UV transform.
      function normalizeMtlTextureDeclarations(mtlText) {
        const textureLine = /^(\s*(?:map_ka|map_kd|map_ks|map_ke|map_d|map_bump|bump|norm)\s+)(.+)$/i;
        return String(mtlText || "")
          .split(/\r?\n/)
          .map((line) => {
            const match = line.match(textureLine);
            if (!match) return line;
            let value = match[2]
              .replace(/(^|\s)-(?:blendu|blendv|cc|clamp)\s+(?:on|off)(?=\s|$)/gi, " ")
              .replace(/(^|\s)-(?:texres|imfchan|type|boost)\s+\S+/gi, " ")
              .replace(/(^|\s)-mm\s+\S+\s+\S+/gi, " ")
              .replace(/(^|\s)-t\s+\S+\s+\S+(?:\s+\S+)?/gi, " ")
              .replace(/\s{2,}/g, " ")
              .trim();
            // The bundled r128 MTLLoader expects all three scale/offset
            // components, while several CAD exporters emit just one or two.
            // Fill the optional components before handing it to that loader.
            const number = "[-+]?\\d*\\.?\\d+(?:e[-+]?\\d+)?";
            const scale = new RegExp(`(^|\\s)-s\\s+(${number})(?:\\s+(${number}))?(?:\\s+(${number}))?`, "i");
            const offset = new RegExp(`(^|\\s)-o\\s+(${number})(?:\\s+(${number}))?(?:\\s+(${number}))?`, "i");
            value = value.replace(scale, (_, prefix, x, y, z) =>
              `${prefix}-s ${x} ${y === undefined ? x : y} ${z === undefined ? "1" : z}`,
            );
            value = value.replace(offset, (_, prefix, x, y, z) =>
              `${prefix}-o ${x} ${y === undefined ? "0" : y} ${z === undefined ? "0" : z}`,
            );
            return match[1] + value;
          })
          .join("\n");
      }

      function normalizeMtlColorValues(mtlText) {
        return String(mtlText || "").split(/\r?\n/).map((line) => {
          const match = line.match(/^(\s*k(?:a|d|s|e)\s+)([^\s]+)\s+([^\s]+)\s+([^\s]+)(.*)$/i);
          if (!match) return line;
          const values = match.slice(2, 5).map(Number);
          // Some CAD exporters write 8-bit MTL colours. Normalize only that
          // individual declaration; normalizing the entire MTL made valid
          // 0..1 colours in other materials nearly black.
          if (!values.every(Number.isFinite) || Math.max(...values) <= 1.0001) {
            return line;
          }
          return `${match[1]}${values.map((value) => value / 255).join(" ")}${match[5]}`;
        }).join("\n");
      }

      function getTriangleCount(geometry) {
        if (!geometry || !geometry.attributes || !geometry.attributes.position) return 0;
        return Math.floor((geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3);
      }

      function configureObjTexture(texture, isColorTexture) {
        if (!texture) return;
        if (isColorTexture) texture.encoding = THREE.sRGBEncoding;
        if (renderer && renderer.capabilities) {
          texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }
        texture.needsUpdate = true;
      }

      function configureObjMaterial(material, hasMtl) {
        if (!material) return;
        material.side = THREE.DoubleSide;
        configureObjTexture(material.map, true);
        configureObjTexture(material.emissiveMap, true);
        configureObjTexture(material.specularMap, false);
        configureObjTexture(material.normalMap, false);
        configureObjTexture(material.bumpMap, false);
        configureObjTexture(material.alphaMap, false);

        if (!hasMtl && (!material.color || material.color.getHex() === 0xffffff)) {
          material.color = new THREE.Color(0x3a88e9);
        }
        material.needsUpdate = true;
      }

      function collectObjProfile(
        group,
        triangles,
        sourceAttributes,
        sourceMaterialNames,
        materialsCreator,
      ) {
        const meshes = [];
        const materials = new Set();
        const textures = new Set();
        let vertices = 0;
        let meshesWithNormals = 0;
        let meshesWithUv = 0;

        group.traverse((child) => {
          if (!child.isMesh || !child.geometry) return;
          meshes.push(child);
          const attributes = child.geometry.attributes;
          vertices += attributes.position ? attributes.position.count : 0;
          if (attributes.normal) meshesWithNormals += 1;
          if (attributes.uv) meshesWithUv += 1;
          const meshMaterials = Array.isArray(child.material)
            ? child.material
            : [child.material];
          meshMaterials.filter(Boolean).forEach((material) => {
            materials.add(material);
            ["map", "emissiveMap", "specularMap", "normalMap", "bumpMap", "alphaMap"].forEach((key) => {
              if (material[key]) textures.add(material[key]);
            });
          });
        });

        return {
          fileSizeMB: Number(currentFileSizeMB.toFixed(2)),
          meshes: meshes.length,
          vertices,
          triangles,
          sourceHasNormals: sourceAttributes.hasSourceNormals,
          sourceHasUV: sourceAttributes.hasSourceUV,
          meshesWithNormalAttribute: meshesWithNormals,
          meshesWithUVAttribute: meshesWithUv,
          materials: materials.size,
          requestedMaterialNames: sourceMaterialNames,
          missingMtlMaterials: sourceMaterialNames.filter(
            (name) => materialsCreator && !materialsCreator.materials[name],
          ),
          textures: [...textures].map((texture) => ({
            name: texture.name || "(unnamed)",
            width: texture.image && texture.image.width,
            height: texture.image && texture.image.height,
          })),
          renderer: renderer && renderer.info && renderer.info.memory
            ? { ...renderer.info.memory }
            : null,
        };
      }

      function getImportedGroupVolume(group) {
        group.updateMatrixWorld(true);
        let volume = 0;
        let parts = 0;
        group.traverse((child) => {
          if (!child.isMesh || !child.geometry || !child.geometry.attributes.position) return;
          const geometry = child.geometry.clone();
          geometry.applyMatrix4(child.matrixWorld);
          volume += Math.abs(calculateGeometryVolume(geometry));
          parts += 1;
        });
        return { volume, parts };
      }

      async function loadGLBBuffer(arrayBuffer, fileName) {
        if (!THREE.GLTFLoader) throw new Error("GLTFLoader belum termuat.");
        const gltf = await new Promise((resolve, reject) => new THREE.GLTFLoader().parse(arrayBuffer, "", resolve, reject));
        const group = gltf.scene || (gltf.scenes && gltf.scenes[0]);
        if (!group) throw new Error("GLB tidak memiliki scene 3D.");
        // glTF defines metres; the viewer and its estimator use millimetres.
        group.scale.setScalar(1000);
        const imported = getImportedGroupVolume(group);
        if (!imported.parts) throw new Error("GLB tidak memuat mesh 3D.");
        finalizeLoadedModel(group, imported.volume, fileName, imported.parts, true);
      }

      function load3MFBuffer(arrayBuffer, fileName) {
        const Loader = THREE.ThreeMFLoader || THREE.TMFLoader || THREE["3MFLoader"];
        if (!Loader) throw new Error("3MFLoader belum termuat.");
        const group = new Loader().parse(arrayBuffer);
        const imported = getImportedGroupVolume(group);
        if (!imported.parts) throw new Error("3MF tidak memuat mesh 3D.");
        finalizeLoadedModel(group, imported.volume, fileName, imported.parts, false);
      }

      /* --- MAIN FILE HANDLER WITH COMPREHENSIVE ERROR DIAGNOSTICS --- */
      async function processFiles(files) {
        if (!files || files.length === 0) return;
        const fileList = Array.from(files);

        const glbFile = fileList.find((f) => /\.glb$/i.test(f.name));
        const threeMfFile = fileList.find((f) => /\.3mf$/i.test(f.name));
        if (glbFile || threeMfFile) {
          const modelFile = glbFile || threeMfFile;
          currentFileType = glbFile ? "glb" : "3mf";
          currentFileSizeMB = modelFile.size / 1024 / 1024;
          loadingOverlay.style.display = "block";
          openfilePanel.classList.remove("active");
          try {
            const buffer = await modelFile.arrayBuffer();
            if (glbFile) await loadGLBBuffer(buffer, modelFile.name);
            else load3MFBuffer(buffer, modelFile.name);
          } catch (err) {
            handleProcessError(err, modelFile.name);
          } finally {
            loadingOverlay.style.display = "none";
          }
          return;
        }

        const skpFile = fileList.find((f) =>
          f.name.toLowerCase().endsWith(".skp"),
        );
        if (skpFile) {
          loadingOverlay.style.display = "block";
          openfilePanel.classList.remove("active");
          currentFileType = "skp";

          const dualColorContainer = document.getElementById(
            "container-toggle-doubleside",
          );
          if (dualColorContainer) dualColorContainer.style.display = "none";

          if (skpFile.size) {
            currentFileSizeMB = parseFloat(
              (skpFile.size / 1024 / 1024).toFixed(2),
            );
          } else {
            currentFileSizeMB = 0;
          }
          const fileSizeMb = currentFileSizeMB.toFixed(2) + " MB";
          showToast(
            "info",
            "Sedang Memproses File...",
            `Membaca SKP: <strong>${escapeHtml(skpFile.name)}</strong> (${fileSizeMb}). Harap tunggu sebentar...`,
            3000,
          );

          try {
            const buffer = await skpFile.arrayBuffer();
            await loadSKPBuffer(buffer, skpFile.name);
          } catch (err) {
            handleProcessError(err, skpFile.name);
          } finally {
            loadingOverlay.style.display = "none";
          }
          return;
        }

        const objFile = fileList.find((f) =>
          f.name.toLowerCase().endsWith(".obj"),
        );
        const mtlFiles = fileList.filter((f) =>
          f.name.toLowerCase().endsWith(".mtl"),
        );

        if (objFile) {
          loadingOverlay.style.display = "block";
          openfilePanel.classList.remove("active");
          currentFileType = "obj";

          const dualColorContainer = document.getElementById(
            "container-toggle-doubleside",
          );
          if (dualColorContainer) dualColorContainer.style.display = "none";

          if (objFile.size) {
            currentFileSizeMB = parseFloat(
              (objFile.size / 1024 / 1024).toFixed(2),
            );
          } else {
            currentFileSizeMB = 0;
          }
          const fileSizeMb = currentFileSizeMB.toFixed(2) + " MB";
          try {
            const objText = await objFile.text();
            const selectedMtl = findMtlForObj(objText, objFile, fileList);
            const mtlFile = selectedMtl.file;
            const mtlMsg = mtlFile
              ? ` + MTL: <strong>${escapeHtml(mtlFile.name)}</strong>`
              : "";
            showToast(
              "info",
              "Sedang Memproses File...",
              `Membaca OBJ: <strong>${escapeHtml(objFile.name)}</strong> (${fileSizeMb})${mtlMsg}. Harap tunggu sebentar...`,
              3000,
            );
            let mtlText = null;
            if (mtlFile) {
              mtlText = await mtlFile.text();
            } else if (selectedMtl.references.length) {
              showToast(
                "warning",
                "File MTL Pasangan Belum Dipilih",
                `OBJ ini meminta <strong>${escapeHtml(selectedMtl.references.join(", "))}</strong>. Pilih OBJ, MTL, dan semua tekstur secara bersamaan.`,
                8000,
              );
            }
            await loadOBJBuffer(objText, mtlText, objFile.name, fileList);
          } catch (err) {
            handleProcessError(err, objFile.name);
          } finally {
            loadingOverlay.style.display = "none";
          }
          return;
        }

        if (mtlFiles.length && !objFile) {
          showToast(
            "warning",
            "File Material (.MTL) Terdeteksi",
            "File .MTL adalah file material/warna untuk model .OBJ. Silakan pilih atau drop file .OBJ bersama file .MTL secara bersamaan (bisa gunakan Ctrl/Shift untuk memilih beberapa file sekaligus).",
            8000,
          );
          return;
        }

        // Single file (STP, STEP, STL, IGS, SKP)
        const primaryFile = fileList[0];
        await processSingleFile(primaryFile, primaryFile.name);
      }

      // URL Endpoint Google Apps Script untuk integrasi Google Drive (Isi dengan URL dari script GAS)
      const GAS_WEB_APP_URL = "";

      async function uploadToGoogleDriveBackground(file) {
        if (!GAS_WEB_APP_URL) return;

        // Helper convert Blob to Base64
        const blobToBase64 = (blob) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(blob);
          });
        };

        const CHUNK_SIZE = 4 * 1024 * 1024; // 4MB per chunk for safety limit on GAS
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        let fileId = null;

        console.log(
          `[Upload] Memulai upload ${file.name} ke Google Drive (Background)...`,
        );

        for (let i = 0; i < totalChunks; i++) {
          try {
            const start = i * CHUNK_SIZE;
            const end = Math.min(start + CHUNK_SIZE, file.size);
            const chunkBlob = file.slice(start, end);
            const base64Data = await blobToBase64(chunkBlob);

            const payload = {
              fileName: file.name,
              fileType: file.type || file.name.split(".").pop(),
              fileSize: file.size,
              chunkIndex: i,
              totalChunks: totalChunks,
              chunkData: base64Data,
              fileId: fileId,
            };

            // Note: fetch is sent as text/plain to avoid CORS preflight issues and strict GAS limits
            const response = await fetch(GAS_WEB_APP_URL, {
              method: "POST",
              body: JSON.stringify(payload),
              headers: { "Content-Type": "text/plain;charset=utf-8" },
            });

            const result = await response.json();
            if (result.fileId) fileId = result.fileId;

            if (result.status === "error") {
              console.error("[Upload] Error pada chunk " + i, result.message);
              break;
            }
          } catch (err) {
            console.error("[Upload] Gagal mengirim chunk ke server GAS", err);
            break;
          }
        }
        console.log(`[Upload] Selesai mengirim ${file.name}`);
      }

      async function processSingleFile(fileOrBuffer, fileName) {
        loadingOverlay.style.display = "block";
        openfilePanel.classList.remove("active");

        if (fileOrBuffer instanceof File) {
          // Upload dijalankan di background tanpa menunda proses 3D Viewer (Non-Blocking)
          uploadToGoogleDriveBackground(fileOrBuffer).catch((e) =>
            console.error("Upload error", e),
          );
        }

        const ext = fileName.split(".").pop().toLowerCase();
        currentFileType = ext;

        const dualColorContainer = document.getElementById(
          "container-toggle-doubleside",
        );
        if (dualColorContainer) {
          dualColorContainer.style.display = ext === "stl" ? "flex" : "none";
        }

        // Capture file size for database recording
        let fileSizeMb = "";
        if (fileOrBuffer instanceof File && fileOrBuffer.size) {
          currentFileSizeMB = parseFloat(
            (fileOrBuffer.size / 1024 / 1024).toFixed(2),
          );
          fileSizeMb = currentFileSizeMB.toFixed(2) + " MB";
        } else {
          currentFileSizeMB = 0;
        }

        showToast(
          "info",
          "Sedang Memproses File...",
          `Membaca: <strong>${escapeHtml(fileName)}</strong> ${fileSizeMb ? "(" + fileSizeMb + ")" : ""}. Harap tunggu sebentar...`,
          3000,
        );

        try {
          if (ext === "skp") {
            let buffer;
            if (fileOrBuffer instanceof ArrayBuffer) {
              buffer = fileOrBuffer;
            } else {
              buffer = await fileOrBuffer.arrayBuffer();
            }
            await loadSKPBuffer(buffer, fileName);
            return;
          }

          if (ext === "obj") {
            let text;
            if (typeof fileOrBuffer === "string") {
              text = fileOrBuffer;
            } else if (fileOrBuffer instanceof File) {
              text = await fileOrBuffer.text();
            } else if (fileOrBuffer instanceof ArrayBuffer) {
              text = new TextDecoder("utf-8").decode(fileOrBuffer);
            } else {
              const buf = await fileOrBuffer.arrayBuffer();
              text = new TextDecoder("utf-8").decode(buf);
            }
            await loadOBJBuffer(text, null, fileName);
            return;
          }

          let buffer;
          if (fileOrBuffer instanceof ArrayBuffer) {
            buffer = fileOrBuffer;
          } else {
            buffer = await fileOrBuffer.arrayBuffer();
          }

          if (ext === "stl") {
            loadSTLBuffer(buffer, fileName);
          } else if (
            ext === "step" ||
            ext === "stp" ||
            ext === "iges" ||
            ext === "igs"
          ) {
            await loadStepOrIgesBuffer(buffer, fileName.toLowerCase());
          } else if (ext === "glb") {
            await loadGLBBuffer(buffer, fileName);
          } else if (ext === "3mf") {
            load3MFBuffer(buffer, fileName);
          } else if (ext === "mtl") {
            showToast(
              "warning",
              "File Material (.MTL)",
              "File .MTL membutuhkan file 3D .OBJ pasangannya. Silakan pilih kedua file secara bersamaan.",
              8000,
            );
          } else {
            throw new Error(
              `Format file ".${ext}" tidak didukung. Gunakan format .stp, .step, .stl, .obj, .skp, .3mf, atau .glb.`,
            );
          }
        } catch (err) {
          handleProcessError(err, fileName);
        } finally {
          loadingOverlay.style.display = "none";
        }
      }

      function handleProcessError(err, fileName) {
        console.error("Detail Error Pemrosesan 3D:", err);

        let explanation = err.message || String(err);
        if (
          explanation.includes("WebAssembly") ||
          explanation.includes("wasm")
        ) {
          explanation =
            "Modul WebAssembly CAD mengalami kendala. Pastikan file libs/occt-import-js.wasm dapat diakses.";
        } else if (
          explanation.includes("ReadStepFile") ||
          explanation.includes("ReadIgesFile") ||
          explanation.includes("Geometri")
        ) {
          explanation =
            "Format data STEP/STP tidak terbaca. Pastikan file tersimpan sebagai solid 3D (STEP AP214 atau AP242) dan tidak korup.";
        } else if (
          explanation.includes("STLLoader") ||
          explanation.includes("STL")
        ) {
          explanation = "File STL tidak valid atau struktur segitiga rusak.";
        } else if (
          explanation.includes("OBJLoader") ||
          explanation.includes("OBJ") ||
          explanation.includes("MTL") ||
          explanation.includes("mesh 3D")
        ) {
          explanation =
            "Format file OBJ/MTL tidak valid atau struktur data geometri rusak.";
        } else if (
          explanation.includes("OpenSKP") ||
          explanation.includes("SKP") ||
          explanation.includes("SketchUp")
        ) {
          explanation =
            "Format file SketchUp (.skp) tidak terbaca atau struktur data geometri rusak.";
        }

        showToast(
          "error",
          "Gagal Membuka File!",
          `File: <strong>${escapeHtml(fileName)}</strong><br><strong>Alasan:</strong> ${escapeHtml(explanation)}`,
          10000,
        );
      }

      async function processFile(fileOrBuffer, fileName) {
        if (fileOrBuffer instanceof FileList || Array.isArray(fileOrBuffer)) {
          return processFiles(fileOrBuffer);
        }
        if (fileOrBuffer instanceof File) {
          return processFiles([fileOrBuffer]);
        }
        return processSingleFile(fileOrBuffer, fileName);
      }

      fileInput.addEventListener("change", function (e) {
        const files = e.target.files;
        if (!files || files.length === 0) return;
        const chosenFiles = Array.from(files);
        fileInput.value = ""; // Reset so re-selecting same file triggers change event
        processFiles(chosenFiles);
      });

      if (btnOpenSkp && skpFileInput) {
        btnOpenSkp.addEventListener("click", () => {
          skpFileInput.click();
        });
        skpFileInput.addEventListener("change", function (e) {
          const files = e.target.files;
          if (!files || files.length === 0) return;
          const chosenFiles = Array.from(files);
          skpFileInput.value = ""; // Reset
          processFiles(chosenFiles);
        });
      }

      // Quick sample demo loaders
      btnLoadSample.addEventListener("click", async () => {
        try {
          loadingOverlay.style.display = "block";
          loadingOverlayText.innerText = "MENGUNDUH CONTOH CAD...";
          const response = await fetch("./sample/sample_box.stp");
          if (!response.ok)
            throw new Error(
              "HTTP error " + response.status + ": File contoh tidak ditemukan",
            );
          const buffer = await response.arrayBuffer();
          await processFile(buffer, "sample_box.stp");
        } catch (err) {
          showToast(
            "error",
            "Gagal Memuat Contoh CAD",
            "Penyebab: " +
              escapeHtml(err.message || err) +
              ". Pastikan website dibuka via server lokal (run_viewer.bat atau http://localhost:8080).",
            8000,
          );
        } finally {
          loadingOverlay.style.display = "none";
        }
      });

      btnLoadSampleStl.addEventListener("click", async () => {
        try {
          loadingOverlay.style.display = "block";
          loadingOverlayText.innerText = "MENGUNDUH CONTOH STL...";
          const response = await fetch("./sample/sample_cube.stl");
          if (!response.ok)
            throw new Error(
              "HTTP error " + response.status + ": File contoh tidak ditemukan",
            );
          const buffer = await response.arrayBuffer();
          await processFile(buffer, "sample_cube.stl");
        } catch (err) {
          showToast(
            "error",
            "Gagal Memuat Contoh STL",
            "Penyebab: " +
              escapeHtml(err.message || err) +
              ". Pastikan website dibuka via server lokal (run_viewer.bat atau http://localhost:8080).",
            8000,
          );
        } finally {
          loadingOverlay.style.display = "none";
        }
      });

      // Drag & Drop Support
      window.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.stopPropagation();
      });

      window.addEventListener("drop", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (
          e.dataTransfer &&
          e.dataTransfer.files &&
          e.dataTransfer.files.length > 0
        ) {
          processFiles(Array.from(e.dataTransfer.files));
        }
      });

      window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (isFileLoaded) {
          updateDimensionsDisplay();
        }
      });

      function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      }

      initScene();
      animate();
