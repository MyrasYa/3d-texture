      /* --- MATHEMATICAL VOLUME CALCULATION (GAUSS DIVERGENCE THEOREM) --- */
      function calculateGeometryVolume(geometry) {
        let volume = 0;
        const pos = geometry.attributes.position;
        const index = geometry.index;

        function signedVolumeOfTriangle(
          p1x,
          p1y,
          p1z,
          p2x,
          p2y,
          p2z,
          p3x,
          p3y,
          p3z,
        ) {
          const crossX = p2y * p3z - p2z * p3y;
          const crossY = p2z * p3x - p2x * p3z;
          const crossZ = p2x * p3y - p2y * p3x;
          return (p1x * crossX + p1y * crossY + p1z * crossZ) / 6.0;
        }

        if (index && index.count > 0) {
          for (let i = 0; i < index.count; i += 3) {
            const i1 = index.getX(i);
            const i2 = index.getX(i + 1);
            const i3 = index.getX(i + 2);
            volume += signedVolumeOfTriangle(
              pos.getX(i1),
              pos.getY(i1),
              pos.getZ(i1),
              pos.getX(i2),
              pos.getY(i2),
              pos.getZ(i2),
              pos.getX(i3),
              pos.getY(i3),
              pos.getZ(i3),
            );
          }
        } else if (pos && pos.count > 0) {
          for (let i = 0; i < pos.count; i += 3) {
            volume += signedVolumeOfTriangle(
              pos.getX(i),
              pos.getY(i),
              pos.getZ(i),
              pos.getX(i + 1),
              pos.getY(i + 1),
              pos.getZ(i + 1),
              pos.getX(i + 2),
              pos.getY(i + 2),
              pos.getZ(i + 2),
            );
          }
        }

        return volume;
      }

      /* --- SUPPORT STRUCTURE COMPLEXITY ANALYSIS --- */
      function analyzeSupportComplexity(geometry) {
        try {
          const pos = geometry.attributes.position;
          const index = geometry.index;

          if (!pos || pos.count < 3) {
            return "low";
          }

          let totalArea = 0;

          /*
           * Weighted overhang score:
           *
           * Bukan hanya binary "ada/tidak", tapi diberi bobot
           * berdasarkan seberapa parah overhang-nya.
           *
           * angleFromUp:
           * 0°   = menghadap atas (tidak perlu support)
           * 90°  = vertikal (tidak perlu support)
           * 90°–120° = overhang ringan (weight kecil)
           * 120°–150° = overhang sedang (weight sedang)
           * 150°–180° = hampir/penuh menghadap bawah (weight besar)
           *
           * Sisi bawah kubus = 180° → weight tinggi, tapi seluruh
           * luas kubus dibagi 6 sisi → persentase sisi bawah = ~16.7%
           * yang dikalikan weight → tetap rendah dan masuk "low".
           */
          let weightedOverhangScore = 0;

          // Build direction: +Y (arah atas di scene)
          const buildUp = new THREE.Vector3(0, 1, 0);

          function calculateTriangle(p1, p2, p3) {
            const v1 = new THREE.Vector3().subVectors(p2, p1);
            const v2 = new THREE.Vector3().subVectors(p3, p1);
            const cross = new THREE.Vector3().crossVectors(v1, v2);
            const area = cross.length() * 0.5;

            if (area <= 0) {
              return { normal: new THREE.Vector3(), area: 0 };
            }

            const normal = cross.normalize();
            return { normal, area };
          }

          function analyzeTriangle(p1, p2, p3) {
            const triangle = calculateTriangle(p1, p2, p3);
            if (triangle.area <= 0) return;

            totalArea += triangle.area;

            const dot = THREE.MathUtils.clamp(
              triangle.normal.dot(buildUp),
              -1,
              1,
            );
            const angleFromUp = THREE.MathUtils.radToDeg(Math.acos(dot));

            /*
             * Hanya hitung permukaan yang menghadap ke bawah
             * (> 90° dari arah atas).
             *
             * Diberi bobot berdasarkan severity:
             * - 90°–120°  : overhang ringan, butuh support di kondisi
             *               tertentu tergantung material & printer.
             *               Weight = 0.3 × area
             * - 120°–150° : overhang sedang, umumnya perlu support.
             *               Weight = 0.7 × area
             * - 150°–180° : overhang berat / hampir atau penuh menghadap
             *               bawah. Selalu butuh support.
             *               Weight = 1.0 × area
             *
             * Kubus sederhana:
             * - Sisi atas (0°)   → tidak dihitung
             * - Sisi samping (90°) → batas, tidak dihitung
             * - Sisi bawah (180°) → weight 1.0, tapi proporsinya
             *   hanya ~16.7% dari total luas, hasil weighted % ≈ 16.7%.
             *   Dengan threshold baru → tetap "low".
             *
             * Model tangan merentang:
             * - Banyak permukaan 120°–150° di telapak/lengan bawah.
             * - Weighted score tinggi → "high" atau "extreme".
             */
            if (angleFromUp > 90 && angleFromUp <= 120) {
              // Overhang ringan
              weightedOverhangScore += triangle.area * 0.3;
            } else if (angleFromUp > 120 && angleFromUp <= 150) {
              // Overhang sedang
              weightedOverhangScore += triangle.area * 0.7;
            } else if (angleFromUp > 150) {
              // Overhang berat atau penuh menghadap bawah
              weightedOverhangScore += triangle.area * 1.0;
            }
          }

          if (index && index.count >= 3) {
            for (let i = 0; i < index.count; i += 3) {
              const i1 = index.getX(i);
              const i2 = index.getX(i + 1);
              const i3 = index.getX(i + 2);

              analyzeTriangle(
                new THREE.Vector3(
                  pos.getX(i1),
                  pos.getY(i1),
                  pos.getZ(i1),
                ),
                new THREE.Vector3(
                  pos.getX(i2),
                  pos.getY(i2),
                  pos.getZ(i2),
                ),
                new THREE.Vector3(
                  pos.getX(i3),
                  pos.getY(i3),
                  pos.getZ(i3),
                ),
              );
            }
          } else {
            for (let i = 0; i < pos.count - 2; i += 3) {
              analyzeTriangle(
                new THREE.Vector3(
                  pos.getX(i),
                  pos.getY(i),
                  pos.getZ(i),
                ),
                new THREE.Vector3(
                  pos.getX(i + 1),
                  pos.getY(i + 1),
                  pos.getZ(i + 1),
                ),
                new THREE.Vector3(
                  pos.getX(i + 2),
                  pos.getY(i + 2),
                  pos.getZ(i + 2),
                ),
              );
            }
          }

          if (totalArea <= 0) {
            return "low";
          }

          /*
           * Weighted overhang percentage:
           * Menggunakan weighted score dibanding total area.
           *
           * Kubus (6 sisi sama besar):
           * - 1 sisi bawah (180°) → weight 1.0
           * - Weighted score = (1/6 × totalArea) × 1.0
           * - weightedPct ≈ 16.7%
           * - Threshold low: < 20% → kubus tetap masuk "low" ✓
           *
           * Dua kubus bertumpuk offset di sudut:
           * - Ada permukaan bawah dari kubus atas yang tidak ditopang
           * - weightedPct antara 20–45% → "medium" ✓
           *
           * Model tangan merentang:
           * - Lengan bawah, telapak menghadap bawah
           * - weightedPct > 45% → "high" ✓
           *
           * Banyak bagian melayang:
           * - weightedPct > 65% → "extreme" ✓
           */
          const weightedPct = (weightedOverhangScore / totalArea) * 100;

          console.log(
            `[Support Analysis] Weighted overhang: ${weightedPct.toFixed(2)}%`,
          );

          /*
           * Classification thresholds
           *
           * low    : < 20%  — kubus, silinder, piramida, bola
           * medium : 20–45% — dua kubus offset sudut, L-shape sederhana
           * high   : 45–65% — tangan merentang, jembatan, cantilever
           * extreme: >= 65% — banyak komponen melayang, support masif
           */
          if (weightedPct < 20) {
            return "low";
          }

          if (weightedPct < 45) {
            return "medium";
          }

          if (weightedPct < 65) {
            return "high";
          }

          return "extreme";
        } catch (error) {
          console.warn("Support complexity analysis failed:", error);
          return "low";
        }
      }

      function getSupportPercentageForComplexity(complexity) {
        switch (complexity) {
          case "low":
            return 8; // 5-10%
          case "medium":
            return 18; // 15-20%
          case "high":
            return 30; // 25-35%
          case "extreme":
            return 50; // 40-60%
          default:
            return 15;
        }
      }

      function getComplexityColor(complexity) {
        switch (complexity) {
          case "low":
            return "#2ecc71"; // Green
          case "medium":
            return "#fbc861"; // Yellow
          case "high":
            return "#e67e22"; // Orange
          case "extreme":
            return "#e74c3c"; // Red
          default:
            return "#fbc861";
        }
      }

      function updateWeightEstimation() {
        if (!isFileLoaded) {
          estResultBox.classList.remove("non-watertight");
          rowVolRes.style.display = "none";
          rowWeightRes.style.display = "none";
          estDisclaimerBox.style.display = "none";
          estStatusMsg.className = "est-status-text";

          const openText = currentLang === "en" ? "open file" : "buka file";
          const promptText = currentLang === "en" ? "Please" : "Silakan";
          const firstText = currentLang === "en" ? "first" : "dahulu";

          estStatusMsg.innerHTML = `${promptText} <span class="open-file-link" id="link-trigger-openfile">${openText}</span> ${firstText}`;
          estStatusMsg.style.display = "block";

          const linkBtn = document.getElementById("link-trigger-openfile");
          if (linkBtn) {
            linkBtn.addEventListener("click", () => {
              closeAllPanels();
              openfilePanel.classList.add("active");
            });
          }
          return;
        }

        if (!isWatertight || modelVolumeCm3 <= 0) {
          estResultBox.classList.add("non-watertight");
          rowVolRes.style.display = "none";
          rowWeightRes.style.display = "none";
          estDisclaimerBox.style.display = "none";
          estStatusMsg.className = "est-status-text text-error";
          estStatusMsg.innerText =
            "⚠️ Data non-watertight (volume tidak tertutup sempurna)";
          estStatusMsg.style.display = "block";
          return;
        }

        estResultBox.classList.remove("non-watertight");
        rowVolRes.style.display = "flex";
        rowWeightRes.style.display = "flex";
        estDisclaimerBox.style.display = "block";
        estStatusMsg.style.display = "none";

        let density = parseFloat(estMaterial.value);
        if (estMaterial.value === "custom") {
          density = parseFloat(estCustomDensity.value) || 1.0;
        }

        const infillPct = parseFloat(estInfillSlider.value) / 100;
        const supportPct = parseFloat(estSupportSlider.value) / 100;

        // BambuLab-style conservative estimation
        const shellMultiplier = 1.15; // BambuLab tends to be slightly conservative
        const infillEfficiency = 0.95; // Actual infill vs theoretical

        const shellVolume = modelVolumeCm3 * 0.25; // More realistic shell ratio
        const coreVolume = modelVolumeCm3 * 0.75;

        let effectiveVolume =
          shellVolume * shellMultiplier +
          coreVolume * infillPct * infillEfficiency;
        effectiveVolume *= 1 + supportPct;

        // Add safety margin (10-15% over-estimate is acceptable per requirements)
        const safetyMargin = 1.1;
        const estimatedWeight = effectiveVolume * density * safetyMargin;

        estVolumeVal.innerText = modelVolumeCm3.toFixed(2) + " cm³";
        estWeightVal.innerText = estimatedWeight.toFixed(2) + " gram";
      }

      btnResetEst.addEventListener("click", () => {
        estMaterial.value = "1.24";
        customDensityRow.style.display = "none";
        estInfillSlider.value = 20;
        infillLabel.innerText = "20%";
        estSupportSlider.value = 15;
        supportLabel.innerText = "15%";
        updateWeightEstimation();
      });

      estMaterial.addEventListener("change", () => {
        customDensityRow.style.display =
          estMaterial.value === "custom" ? "flex" : "none";
        updateWeightEstimation();
      });

      estCustomDensity.addEventListener("input", updateWeightEstimation);
      estInfillSlider.addEventListener("input", () => {
        infillLabel.innerText = estInfillSlider.value + "%";
        updateWeightEstimation();
      });
      estSupportSlider.addEventListener("input", () => {
        supportLabel.innerText = estSupportSlider.value + "%";
        updateWeightEstimation();
      });

      autoSupportDetect.addEventListener("change", () => {
        if (autoSupportDetect.checked && isFileLoaded && currentGroup) {
          analyzeModelSupportComplexity(currentGroup);
        }
      });

      function clearPreviousData() {
        const disposedTextures = new Set();
        const disposeMaterial = (material) => {
          if (!material) return;
          [
            "map",
            "alphaMap",
            "aoMap",
            "bumpMap",
            "displacementMap",
            "emissiveMap",
            "envMap",
            "lightMap",
            "metalnessMap",
            "normalMap",
            "roughnessMap",
            "specularMap",
          ].forEach((key) => {
            const texture = material[key];
            if (texture && !disposedTextures.has(texture)) {
              texture.dispose();
              disposedTextures.add(texture);
            }
          });
          material.dispose();
        };
        if (currentGroup) {
          scene.remove(currentGroup);
          currentGroup.traverse((child) => {
            if (child.geometry) {
              child.geometry.dispose();
              child.geometry = null;
            }
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach(disposeMaterial);
              } else {
                disposeMaterial(child.material);
              }
            }
          });
          currentGroup = null;
        }
        if (dashedBoundingBox) {
          scene.remove(dashedBoundingBox);
          if (dashedBoundingBox.geometry) dashedBoundingBox.geometry.dispose();
          dashedBoundingBox = null;
        }
        
        // Reset transform state
        originalModelRotation = null;
        originalModelPosition = null;
        
        // Reset flip state
        currentFlipState = { x: false, y: false, z: false };
        
        // Reset rotation sliders
        if (window.rotationXSlider) {
          window.rotationXSlider.value = "0";
          window.rotationXValue.textContent = "0°";
        }
        if (window.rotationYSlider) {
          window.rotationYSlider.value = "0";
          window.rotationYValue.textContent = "0°";
        }

        while (labelsGroup.children.length > 0) {
          const obj = labelsGroup.children[0];
          if (obj.material && obj.material.map) obj.material.map.dispose();
          labelsGroup.remove(obj);
        }

        // Force garbage collection hint for large files
        if (window.gc && isLargeFileProcessing) {
          window.gc();
        }
      }

      /* --- SUPPORT COMPLEXITY ANALYSIS --- */
      function analyzeModelSupportComplexity(group) {
        if (!group || !autoSupportDetect.checked) {
          currentSupportComplexity = null;
          updateSupportComplexityDisplay(null);
          return;
        }

        try {
          /*
           * Start dari "low", bukan "medium".
           *
           * Sebelumnya default-nya "medium" yang menyebabkan
           * model sederhana tampil sebagai medium meskipun
           * sebenarnya tidak ada overhang signifikan.
           *
           * Sekarang:
           * - Mulai dari "low"
           * - Naik hanya jika ada mesh yang punya complexity lebih tinggi
           * - Hasil akhir = complexity tertinggi dari semua mesh
           */
          let overallComplexity = "low";
          let analyzedGeometries = 0;
          const complexityOrder = ["low", "medium", "high", "extreme"];

          group.traverse((child) => {
            if (child.isMesh && child.geometry) {
              const complexity = analyzeSupportComplexity(child.geometry);

              const currentIndex = complexityOrder.indexOf(overallComplexity);
              const newIndex = complexityOrder.indexOf(complexity);

              if (newIndex > currentIndex) {
                overallComplexity = complexity;
              }

              analyzedGeometries++;
            }
          });

          /*
           * Jika tidak ada mesh yang bisa dianalisis, default ke low.
           */
          if (analyzedGeometries === 0) {
            overallComplexity = "low";
          }

          currentSupportComplexity = overallComplexity;
          updateSupportComplexityDisplay(overallComplexity);

          // Auto-set support slider based on complexity
          if (autoSupportDetect.checked) {
            const suggestedSupport =
              getSupportPercentageForComplexity(overallComplexity);
            estSupportSlider.value = suggestedSupport;
            supportLabel.innerText = suggestedSupport + "%";
            updateWeightEstimation();
          }
        } catch (error) {
          console.warn("Support complexity analysis failed:", error);
          currentSupportComplexity = "low";
          updateSupportComplexityDisplay("low");
        }
      }

      function updateSupportComplexityDisplay(complexity) {
        if (!complexity) {
          supportComplexityDisplay.style.display = "none";
          return;
        }

        supportComplexityDisplay.style.display = "block";
        supportComplexityBadge.className =
          "support-complexity-badge " + complexity;

        const icons = {
          low: "✅",
          medium: "⚡",
          high: "⚠️",
          extreme: "🔥",
        };

        supportComplexityIcon.innerText = icons[complexity] || "🔍";
        supportComplexityText.innerText = complexity + " complexity";
      }

