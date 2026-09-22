/* EVO Texture Studio + EVO Shell UI */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const on = (el, ev, fn, opt) => {
    if (el) el.addEventListener(ev, fn, opt);
  };
  const text = (id, value) => {
    const el = $(id);
    if (el) el.textContent = value;
  };
  const store = {
    get(key, def) {
      try {
        return localStorage.getItem(key) || def;
      } catch (_) {
        return def;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (_) {}
    },
  };

  const PRESET_TEXTURES = [
    { id: "hexagons", name: "Hexagons", file: "hexagons.jpg" },
    { id: "knurling", name: "Knurling", file: "knurling.jpg" },
    { id: "leather", name: "Leather 2", file: "leather2.png" },
    { id: "carbon", name: "Carbon Fiber", file: "carbonFiber.jpg" },
    { id: "voronoi", name: "Voronoi", file: "voronoi.jpg" },
    { id: "crystal", name: "Crystal", file: "crystal.png" },
    { id: "dots", name: "Dots", file: "dots.png" },
    { id: "grid", name: "Grid Lines", file: "grid.png" },
    { id: "stripes", name: "Stripes", file: "stripes.png" },
    { id: "stripes_02", name: "Stripes 2", file: "stripes_02.png" },
    { id: "wood", name: "Wood", file: "wood.jpg" },
    { id: "woodgrain_02", name: "Woodgrain 2", file: "woodgrain_02.jpg" },
    { id: "woodgrain_03", name: "Woodgrain 3", file: "woodgrain_03.jpg" },
    { id: "weave", name: "Weave", file: "weave.png" },
    { id: "weave_02", name: "Weave 2", file: "weave_02.jpg" },
    { id: "weave_03", name: "Weave 3", file: "weave_03.jpg" },
    { id: "basket", name: "Basket", file: "basket.png" },
    { id: "brick", name: "Brick", file: "brick.png" },
    { id: "bubble", name: "Bubble", file: "bubble.png" },
    { id: "knitting", name: "Knitting", file: "knitting.png" },
    { id: "grip", name: "Grip Surface", file: "gripSurface.jpg" },
    { id: "hexagon", name: "Hexagon Single", file: "hexagon.jpg" },
    { id: "isogrid", name: "Isogrid", file: "isogrid.png" },
    { id: "noise", name: "Noise", file: "noise.jpg" },
  ];

  const I18N = {
    id: {
      // =========================
      // HEADER / NAVIGATION
      // =========================
      openFile: "Buka File",
      resetView: "Reset Tampilan",
      controlPanel: "Panel Kontrol",
      themeToggle: "Tema",

      backToViewer: "Kembali ke 3D Viewer",

      // =========================
      // FILE / IMPORT
      // =========================
      btnOpenLocal: "BUKA LOKAL 3D (STP/STEP/STL/OBJ/SKP)",

      loadSampleText: "Muat Contoh CAD (sample_box.stp)",
      loadSampleStlText: "Muat Contoh STL (sample_cube.stl)",
      openSkpText: "Buka File SKP (OpenSKP / SketchUp)",

      panelFileTitle: "Buka File 3D Lokal",
      dropText: "Drag & Drop File 3D ke Sini",
      dropSub: "atau klik untuk memilih dari komputer",

      demoTitle: "File Contoh Cepat",
      sampleCad: "Muat Contoh CAD (sample_box.stp)",
      sampleStl: "Muat Contoh STL (sample_cube.stl)",

      // =========================
      // SECURITY
      // =========================
      securityTitle: "Jaminan Keamanan Data",

      disclaimer:
        "File STP, STEP, STL, OBJ/MTL, dan SKP diproses penuh secara lokal di browser Anda. Tidak ada data yang di-unggah ke server.",

      securityDesc:
        "File STP, STEP, STL, OBJ, SKP, dan 3MF diproses 100% lokal di browser Anda. Tidak ada data 3D yang dikirim ke server.",

      // =========================
      // COUNTER
      // =========================
      counterTitle: "Total File 3D Diproses:",
      counterText: "Total File 3D Diproses:",

      // =========================
      // PATTERN / TEXTURE
      // =========================
      headerTitle: "WEB 3D PATTERN VIEWER",
      patternMenu: "POLA & TEKSTUR 3D",

      panelPatternTitle: "POLA & TEKSTUR 3D",

      displacement: "// PETA DISPLACEMENT",

      clearPattern: "Hapus Pola",
      uploadCustom: "Unggah Custom Map (PNG/JPG)",
      customActive: "Custom Aktif",

      smoothing: "Kehalusan Tekstur (Smoothing)",

      // =========================
      // PROJECTION
      // =========================
      projection: "// MODE PROYEKSI",

      projectionTriplanar: "Triplanar (Rekomendasi 3D)",
      projectionCubic: "Cubic (Box Mapping)",
      projectionCylindrical: "Cylindrical (Silinder)",
      projectionSpherical: "Spherical (Bola)",
      projectionPlanarXY: "Planar XY (Atas / Datar)",
      projectionPlanarXZ: "Planar XZ (Depan)",
      projectionPlanarYZ: "Planar YZ (Samping)",

      seamBlend: "Transisi Sambungan (Seam Smoothing)",

      // =========================
      // DEPTH / DISPLACEMENT
      // =========================
      depth: "// KEDALAMAN TEKSTUR (ILUSI 3D)",
      amplitude: "Tinggi Tekstur / Amplitude (mm)",

      invert: "Invert (Deboss / Cekung)",
      dispPreview: "3D Vertex Preview",

      // =========================
      // TRANSFORM
      // =========================
      transform: "// TRANSFORMASI POLA",

      lockUv: "Lock U-V",

      scaleU: "Ukuran U (mm)",
      scaleV: "Ukuran V (mm)",

      offsetU: "Offset U",
      offsetV: "Offset V",

      rotation: "Rotasi Pola (°)",

      // =========================
      // MASKING
      // =========================
      masking: "// MASKING SUDUT PERMUKAAN",

      bottomMask: "Masking Bawah / Bed Contact (°)",
      topMask: "Masking Atas (°)",

      // =========================
      // EXPORT
      // =========================
      exportSec: "// EKSPOR MODEL BERPOLA",

      btnStl: "EKSPOR STL",
      btn3mf: "EKSPOR 3MF",
      btnGlb: "EKSPOR GLB",

      // =========================
      // VIEWPORT
      // =========================
      wireframe: "Wireframe",
      edges: "CAD Edges",
      perspective: "Perspective",

      // =========================
      // SHARE
      // =========================
      copyLink: "Salin tautan",
      shareNative: "Bagikan...",
      share: "Bagikan",

      // =========================
      // SOCIAL
      // =========================
      followUs: "Ikuti Kami:",

      tiktokEvo: "TikTok Evolusi 3D",
      instagramEvo: "Instagram Evolusi 3D",
      instagramEric: "Instagram Eric Evolusi 3D",
      linkedinEvo: "LinkedIn Evolusi 3D",
      facebookEvo: "Facebook Evolusi 3D",
      waCommunity: "WA Komunitas 3D Specialist",

      // =========================
      // FOOTER / CATEGORY
      // =========================
      categories: "Kategori",
      allCategories: "Semua Subkategori",

      versionHistory: "Versi",

      // =========================
      // LOADING
      // =========================
      loadingModel: "MEMUAT MODEL 3D...",
    },

    en: {
      // =========================
      // HEADER / NAVIGATION
      // =========================
      openFile: "Open File",
      resetView: "Reset View",
      controlPanel: "Control Panel",
      themeToggle: "Theme",

      backToViewer: "Back to 3D Viewer",

      // =========================
      // FILE / IMPORT
      // =========================
      btnOpenLocal: "OPEN LOCAL 3D (STP/STEP/STL/OBJ/SKP)",

      loadSampleText: "Load CAD Sample (sample_box.stp)",
      loadSampleStlText: "Load STL Sample (sample_cube.stl)",
      openSkpText: "Open SKP File (OpenSKP / SketchUp)",

      panelFileTitle: "Open Local 3D File",
      dropText: "Drag & Drop 3D File Here",
      dropSub: "or click to browse from computer",

      demoTitle: "Quick Demo Samples",
      sampleCad: "Load CAD Sample (sample_box.stp)",
      sampleStl: "Load STL Sample (sample_cube.stl)",

      // =========================
      // SECURITY
      // =========================
      securityTitle: "Data Security Guarantee",

      disclaimer:
        "STP, STEP, STL, OBJ/MTL, and SKP files are processed completely locally in your browser. No data is uploaded to server.",

      securityDesc:
        "STP, STEP, STL, OBJ, SKP, and 3MF files are processed 100% locally in your browser. No 3D data is ever sent to any server.",

      // =========================
      // COUNTER
      // =========================
      counterTitle: "Total 3D Files Processed:",
      counterText: "Total 3D Files Processed:",

      // =========================
      // PATTERN / TEXTURE
      // =========================
      headerTitle: "WEB 3D PATTERN VIEWER",
      patternMenu: "PATTERN & 3D TEXTURE",

      panelPatternTitle: "PATTERN & 3D TEXTURE",

      displacement: "// DISPLACEMENT MAP",

      clearPattern: "Clear Pattern",
      uploadCustom: "Upload Custom Map (PNG/JPG)",
      customActive: "Active Custom Map",

      smoothing: "Texture Smoothing",

      // =========================
      // PROJECTION
      // =========================
      projection: "// PROJECTION MODE",

      projectionTriplanar: "Triplanar (Recommended 3D)",
      projectionCubic: "Cubic (Box Mapping)",
      projectionCylindrical: "Cylindrical (Cylinder)",
      projectionSpherical: "Spherical (Sphere)",
      projectionPlanarXY: "Planar XY (Top / Flat)",
      projectionPlanarXZ: "Planar XZ (Front)",
      projectionPlanarYZ: "Planar YZ (Side)",

      seamBlend: "Seam Transition Smoothing",

      // =========================
      // DEPTH / DISPLACEMENT
      // =========================
      depth: "// TEXTURE DEPTH (3D ILLUSION)",
      amplitude: "Texture Height / Amplitude (mm)",

      invert: "Invert (Deboss / Indent)",
      dispPreview: "3D Vertex Preview",

      // =========================
      // TRANSFORM
      // =========================
      transform: "// PATTERN TRANSFORM",

      lockUv: "Lock U-V",

      scaleU: "Size U (mm)",
      scaleV: "Size V (mm)",

      offsetU: "Offset U",
      offsetV: "Offset V",

      rotation: "Pattern Rotation (°)",

      // =========================
      // MASKING
      // =========================
      masking: "// SURFACE ANGLE MASKING",

      bottomMask: "Bottom Angle Masking (°)",
      topMask: "Top Angle Masking (°)",

      // =========================
      // EXPORT
      // =========================
      exportSec: "// EXPORT TEXTURED MODEL",

      btnStl: "EXPORT STL",
      btn3mf: "EXPORT 3MF",
      btnGlb: "EXPORT GLB",

      // =========================
      // VIEWPORT
      // =========================
      wireframe: "Wireframe",
      edges: "CAD Edges",
      perspective: "Perspective",

      // =========================
      // SHARE
      // =========================
      copyLink: "Copy Link",
      shareNative: "Share...",
      share: "Share",

      // =========================
      // SOCIAL
      // =========================
      followUs: "Follow Us:",

      tiktokEvo: "TikTok Evolusi 3D",
      instagramEvo: "Instagram Evolusi 3D",
      instagramEric: "Instagram Eric Evolusi 3D",
      linkedinEvo: "LinkedIn Evolusi 3D",
      facebookEvo: "Facebook Evolusi 3D",
      waCommunity: "3D Specialist Community",

      // =========================
      // FOOTER / CATEGORY
      // =========================
      categories: "Categories",
      allCategories: "All Subcategories",

      versionHistory: "Version",

      // =========================
      // LOADING
      // =========================
      loadingModel: "LOADING 3D MODEL...",
    },
  };

  let currentLang = store.get("evo-language", "id");
  if (!I18N[currentLang]) currentLang = "id";

  function showToast(type, title, msg = "", duration = 4000) {
    const container = $("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast-item " + type;

    const iconMap = {
      success:
        '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"></path></svg>',
      error:
        '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="m9 9 6 6m0-6-6 6"></path></svg>',
      warning:
        '<svg viewBox="0 0 24 24"><path d="m10.3 3.5-8 14A2 2 0 0 0 4 20.5h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z"></path><path d="M12 9v4m0 3h.01"></path></svg>',
      info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5m0-8h.01"></path></svg>',
    };

    toast.innerHTML = `
      <div class="toast-icon">${iconMap[type] || iconMap.info}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${msg}</div>
      </div>
      <button class="toast-close" type="button">&times;</button>
    `;

    const closeBtn = toast.querySelector(".toast-close");
    if (closeBtn) closeBtn.addEventListener("click", () => toast.remove());

    container.appendChild(toast);

    if (duration > 0) {
      setTimeout(() => {
        if (!toast.parentElement) return;
        toast.style.transition = "opacity 0.3s, transform 0.3s";
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-10px)";
        setTimeout(() => toast.remove(), 300);
      }, duration);
    }

    return toast;
  }

  function fallbackCopyText(textValue, isLinkOnly = false) {
    const textArea = document.createElement("textarea");
    textArea.value = textValue;
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.select();

    try {
      document.execCommand("copy");
      const message = isLinkOnly
        ? "Link berhasil disalin ke clipboard!"
        : "URL berhasil disalin ke clipboard!";
      showToast("success", "Tersalin", message, 3000);
    } catch (_) {
      showToast("error", "Gagal", "Gagal menyalin otomatis.", 3000);
    }

    document.body.removeChild(textArea);
  }

  function copyToClipboard(value, isLinkOnly = false) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(value)
        .then(() => {
          const message = isLinkOnly
            ? "Link berhasil disalin ke clipboard!"
            : "URL berhasil disalin ke clipboard!";
          showToast("success", "Tersalin", message, 3000);
        })
        .catch(() => fallbackCopyText(value, isLinkOnly));
    } else {
      fallbackCopyText(value, isLinkOnly);
    }
  }

  const FOOTER_ITEMS = [
    {
      catId: "Evolusi 3D Product:",
      catEn: "Evolusi 3D Product:",
      nameId: "Bambulab 3D Printer",
      nameEn: "Bambulab 3D Printer",
      url: "https://evolusi3d.com/bambulab/",
    },
    {
      catId: "Evolusi 3D Product:",
      catEn: "Evolusi 3D Product:",
      nameId: "Formlab 3D Printer",
      nameEn: "Formlab 3D Printer",
      url: "https://evolusi3d.com/formlabs/",
    },
    {
      catId: "Evolusi 3D Product:",
      catEn: "Evolusi 3D Product:",
      nameId: "Mimaki 3D Printer",
      nameEn: "Mimaki 3D Printer",
      url: "https://evolusi3d.com/mimaki/",
    },
    {
      catId: "Evolusi 3D Product:",
      catEn: "Evolusi 3D Product:",
      nameId: "Shining 3D Scanner",
      nameEn: "Shining 3D Scanner",
      url: "https://evolusi3d.com/shining3d/",
    },
    {
      catId: "Evolusi 3D Product:",
      catEn: "Evolusi 3D Product:",
      nameId: "Revopoint 3D Scanner",
      nameEn: "Revopoint 3D Scanner",
      url: "https://evolusi3d.com/revopoint/",
    },
    {
      catId: "Evolusi 3D Software:",
      catEn: "Evolusi 3D Software:",
      nameId: "ZWCAD",
      nameEn: "ZWCAD",
      url: "https://evolusi3d.com/zwcad/",
    },
    {
      catId: "Evolusi 3D Software:",
      catEn: "Evolusi 3D Software:",
      nameId: "ZW3D",
      nameEn: "ZW3D",
      url: "https://evolusi3d.com/zw3d/",
    },
    {
      catId: "Evolusi 3D Software:",
      catEn: "Evolusi 3D Software:",
      nameId: "ZWCAM",
      nameEn: "ZWCAM",
      url: "https://evolusi3d.com/zwcam/",
    },
    {
      catId: "Evolusi 3D Software:",
      catEn: "Evolusi 3D Software:",
      nameId: "Sketchup",
      nameEn: "Sketchup",
      url: "https://evolusi3d.com/sketchup/",
    },
    {
      catId: "Evolusi 3D Software:",
      catEn: "Evolusi 3D Software:",
      nameId: "QuickSurface",
      nameEn: "QuickSurface",
      url: "https://evolusi3d.com/quicksurface/",
    },
    {
      catId: "Evolusi 3D Software:",
      catEn: "Evolusi 3D Software:",
      nameId: "Polyworks Inspector",
      nameEn: "Polyworks Inspector",
      url: "https://evolusi3d.com/polyworks/",
    },
    {
      catId: "Evolusi 3D Services:",
      catEn: "Evolusi 3D Services:",
      nameId: "Jasa 3D Printing Metal, Resin, FDM",
      nameEn: "Metal, Resin, FDM 3D Printing Service",
      url: "https://evolusi3d.com/jasa-3d-printing/",
    },
    {
      catId: "Evolusi 3D Services:",
      catEn: "Evolusi 3D Services:",
      nameId: "Jasa 3D Scanning",
      nameEn: "3D Scanning Service",
      url: "https://evolusi3d.com/jasa-3d-scanning/",
    },
    {
      catId: "Evolusi 3D Services:",
      catEn: "Evolusi 3D Services:",
      nameId: "Jasa Reverse Engineering",
      nameEn: "Reverse Engineering Service",
      url: "https://evolusi3d.com/jasa-reverse-engineering/",
    },
    {
      catId: "Evolusi 3D Services:",
      catEn: "Evolusi 3D Services:",
      nameId: "Jasa Inspeksi",
      nameEn: "3D Inspection Service",
      url: "https://evolusi3d.com/jasa-inspeksi/",
    },
    {
      catId: "Evolusi 3D Training:",
      catEn: "Evolusi 3D Training:",
      nameId: "Pelatihan 3D Printing",
      nameEn: "3D Printing Training",
      url: "https://evolusi3d.com/pelatihan-3d-printing/",
    },
    {
      catId: "Evolusi 3D Training:",
      catEn: "Evolusi 3D Training:",
      nameId: "Pelatihan 3D Scanning",
      nameEn: "3D Scanning Training",
      url: "https://evolusi3d.com/pelatihan-3d-scanning/",
    },
    {
      catId: "Evolusi 3D Training:",
      catEn: "Evolusi 3D Training:",
      nameId: "Pelatihan Reverse Engineering",
      nameEn: "Reverse Engineering Training",
      url: "https://evolusi3d.com/pelatihan-reverse-engineering/",
    },
    {
      catId: "Evolusi 3D Training:",
      catEn: "Evolusi 3D Training:",
      nameId: "Pelatihan 3D Inspeksi",
      nameEn: "3D Inspection Training",
      url: "https://evolusi3d.com/pelatihan-3d-inspeksi/",
    },
    {
      catId: "Evolusi 3D Training:",
      catEn: "Evolusi 3D Training:",
      nameId: "Webinar 3D Technology",
      nameEn: "3D Technology Webinar",
      url: "https://evolusi3d.com/webinar-3d-technology/",
    },
  ];

  let remainingTickerIndices = [];
  let currentTickerIndex = 0;

  function getNextRandomTickerIndex() {
    if (remainingTickerIndices.length === 0) {
      remainingTickerIndices = FOOTER_ITEMS.map((_, index) => index);
    }

    const randomIndex = Math.floor(
      Math.random() * remainingTickerIndices.length,
    );

    const selectedIndex = remainingTickerIndices[randomIndex];

    remainingTickerIndices.splice(randomIndex, 1);

    return selectedIndex;
  }

  function updateFooterTickerText() {
    const tickerElem = $("ticker-text");

    if (!tickerElem) return;

    const item = FOOTER_ITEMS[currentTickerIndex];

    if (!item) return;

    const categoryText = currentLang === "en" ? item.catEn : item.catId;

    const nameText = currentLang === "en" ? item.nameEn : item.nameId;

    tickerElem.innerHTML = `
    <span class="ticker-cat">${categoryText}</span>
    <span class="ticker-subcat">
      <a href="${item.url}" target="_blank" rel="noopener noreferrer">
        ${nameText}
      </a>
    </span>
  `;
  }

  function cycleFooterTicker() {
    currentTickerIndex = getNextRandomTickerIndex();
    updateFooterTickerText();
  }

  currentTickerIndex = getNextRandomTickerIndex();
  updateFooterTickerText();

  setInterval(cycleFooterTicker, 4000);

  function applyLanguage(lang) {
    if (!I18N[lang]) lang = "en";
    currentLang = lang;
    store.set("evo-language", lang);

    const languageSelect = $("language-select");
    if (languageSelect) languageSelect.value = lang;

    const t = I18N[lang];

    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key] != null) el.textContent = t[key];
    });

    text("lbl-open-file", t.openFile);
    text("lbl-upload-local", t.btnOpenLocal);
    text("lbl-reset-view", t.resetView);
    text("lbl-panel-file-title", t.panelFileTitle);
    text("lbl-drop-text", t.dropText);
    text("lbl-drop-sub", t.dropSub);
    text("lbl-demo-title", t.demoTitle);
    text("lbl-sample-cad", t.sampleCad);
    text("lbl-sample-stl", t.sampleStl);

    const securityTitle = $("lbl-security-title-text");
    if (securityTitle)
      securityTitle.textContent = t.securityTitle || "";

    text("lbl-security-desc", t.securityDesc);
    text("lbl-counter-text", t.counterText);
    text("lbl-panel-pattern-title", t.panelPatternTitle);
    text("lbl-clear-pattern", t.clearPattern);
    text("lbl-upload-custom", t.uploadCustom);
    text("lbl-custom-active", t.customActive);
    text("lbl-smoothing", t.smoothing);
    text("lbl-sec-projection", t.projection);
    text("lbl-seam-blend", t.seamBlend);
    text("lbl-sec-depth", t.depth);
    text("lbl-amplitude", t.amplitude);
    text("lbl-invert", t.invert);
    text("lbl-disp-preview", t.dispPreview);
    text("lbl-sec-transform", t.transform);
    text("lbl-lock-uv", t.lockUv);
    text("lbl-scale-u", t.scaleU);
    text("lbl-scale-v", t.scaleV);
    text("lbl-rotation", t.rotation);
    text("lbl-sec-masking", t.masking);
    text("lbl-bottom-mask", t.bottomMask);
    text("lbl-top-mask", t.topMask);
    text("lbl-sec-export", t.exportSec);
    text("lbl-btn-stl", t.btnStl);
    text("lbl-btn-3mf", t.btn3mf);
    text("lbl-btn-glb", t.btnGlb);
    text("lbl-wireframe", t.wireframe);
    text("lbl-edges", t.edges);
    text("lbl-perspective", t.perspective);
    text("lbl-sec-displacement", t.displacement);
    text("loading-overlay-text", t.loadingModel);

    updateFooterTickerText();
    window.dispatchEvent(
      new CustomEvent("evo-language-change", { detail: { lang } }),
    );
  }

  function openCategoryModal() {
    const listContainer = $("modal-category-list");
    const modal = $("categoryModal");
    if (!listContainer || !modal) return;

    listContainer.innerHTML = "";
    const grouped = {};

    FOOTER_ITEMS.forEach((item) => {
      const cat = currentLang === "en" ? item.catEn : item.catId;
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(item);
    });

    for (const catName in grouped) {
      const groupDiv = document.createElement("div");
      groupDiv.className = "modal-list-group";

      const itemsHtml = grouped[catName]
        .map((item) => {
          const nameText = currentLang === "en" ? item.nameEn : item.nameId;
          return `<li class="modal-list-item">▸ <a href="${item.url}" target="_blank" rel="noopener noreferrer">${nameText}</a></li>`;
        })
        .join("");

      groupDiv.innerHTML = `<div class="modal-group-title">${catName}</div><ul class="modal-list">${itemsHtml}</ul>`;
      listContainer.appendChild(groupDiv);
    }

    modal.style.display = "flex";
  }

  function closeCategoryModal() {
    const modal = $("categoryModal");
    if (modal) modal.style.display = "none";
  }

  function toggleVersionDropdown() {
    const dropdown = $("version-dropdown");
    const btn = $("version-toggle-btn");
    if (!dropdown) return;

    const isActive = dropdown.classList.toggle("active");
    if (btn) btn.setAttribute("aria-expanded", isActive ? "true" : "false");
  }

  function openVersion(versionPath) {
    const dropdown = $("version-dropdown");
    if (dropdown) dropdown.classList.remove("active");
    if (versionPath) window.open(versionPath, "_blank");
  }

  function getShareText() {
    return `Cek file 3D CAD (STP/STEP/STL/OBJ/SKP) langsung dari browser!
100% Aman & Lokal tanpa instalasi software CAD berat.
Kunjungi: ${window.location.href}`;
  }

  function initEvoShell() {
    // =========================
    // LANGUAGE BUTTONS
    // =========================
    const btnLangId = $("btn-lang-id");
    const btnLangEn = $("btn-lang-en");

    if (btnLangId) {
      on(btnLangId, "click", () => {
        applyLanguage("id");

        if (btnLangId) {
          btnLangId.classList.add("active");
        }

        if (btnLangEn) {
          btnLangEn.classList.remove("active");
        }
      });
    }

    if (btnLangEn) {
      on(btnLangEn, "click", () => {
        applyLanguage("en");

        if (btnLangEn) {
          btnLangEn.classList.add("active");
        }

        if (btnLangId) {
          btnLangId.classList.remove("active");
        }
      });

      // =========================
      // SHARE MENU
      // =========================
      const shareBtn = $("btn-share");
      const sharePopover = $("share-popover");
      const shareCopyLink = $("share-copy-link");
      const shareNative = $("share-native");

      if (shareBtn && sharePopover) {
        on(shareBtn, "click", (event) => {
          event.stopPropagation();

          const isOpen = sharePopover.classList.contains("active");

          // Tutup menu versi jika sedang terbuka
          const versionDropdown = $("version-dropdown");
          const versionToggleBtn = $("version-toggle-btn");

          if (versionDropdown) {
            versionDropdown.classList.remove("active");
          }

          if (versionToggleBtn) {
            versionToggleBtn.setAttribute("aria-expanded", "false");
          }

          // Toggle share menu
          sharePopover.classList.toggle("active", !isOpen);
        });

        // Jangan tutup saat klik isi menu
        on(sharePopover, "click", (event) => {
          event.stopPropagation();
        });

        // Klik di luar → tutup
        on(document, "click", () => {
          sharePopover.classList.remove("active");
        });
      }

      // Salin tautan
      if (shareCopyLink) {
        on(shareCopyLink, "click", (event) => {
          event.stopPropagation();

          copyToClipboard(window.location.href, true);

          if (sharePopover) {
            sharePopover.classList.remove("active");
          }
        });
      }

      // Share native
      if (shareNative) {
        on(shareNative, "click", async () => {
          const shareData = {
            title: "EVO Texture Studio",
            text: getShareText(),
            url: window.location.href,
          };

          try {
            if (navigator.share) {
              await navigator.share(shareData);
            } else {
              const url = window.location.href;

              await navigator.clipboard.writeText(url);

              if (typeof window.showToast === "function") {
                window.showToast(
                  "Browser tidak mendukung Share. Tautan disalin.",
                );
              }
            }
          } catch (error) {
            // User menutup native share dialog → tidak perlu dianggap error
            if (error?.name !== "AbortError") {
              console.error("Share gagal:", error);
            }
          }

          if (sharePopover) {
            sharePopover.classList.remove("active");
          }
        });
      }
    }

    // =========================
    // VERSION DROPDOWN
    // =========================
    const versionToggleBtn = $("version-toggle-btn");
    const versionDropdown = $("version-dropdown");

    if (versionToggleBtn && versionDropdown) {
      on(versionToggleBtn, "click", (event) => {
        event.stopPropagation();

        const isOpen = versionDropdown.classList.contains("active");

        versionDropdown.classList.toggle("active", !isOpen);
        versionToggleBtn.setAttribute("aria-expanded", String(!isOpen));
      });

      on(document, "click", (event) => {
        if (
          !versionDropdown.contains(event.target) &&
          !versionToggleBtn.contains(event.target)
        ) {
          versionDropdown.classList.remove("active");
          versionToggleBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  window.showToast = showToast;
  window.copyToClipboard = copyToClipboard;
  window.setLanguage = applyLanguage;
  window.openCategoryModal = openCategoryModal;
  window.closeCategoryModal = closeCategoryModal;
  window.toggleVersionDropdown = toggleVersionDropdown;
  window.openVersion = openVersion;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEvoShell);
  } else {
    initEvoShell();
  }

  function bootTextureStudio() {
    if (window.__evoTextureStudioBooted) {
      console.warn("Texture Studio sudah diinisialisasi. Boot dibatalkan.");
      return;
    }

    window.__evoTextureStudioBooted = true;

    if (typeof THREE === "undefined" || !THREE.OrbitControls) {
      showToast(
        "error",
        "Dependency",
        "THREE.js / OrbitControls belum termuat dengan benar.",
      );
      return;
    }

    // =========================
    // THEME TOGGLE
    // =========================
    const textureThemeButton = $("btn-theme-toggle");

    if (textureThemeButton) {
      const updateTextureThemeLabel = (theme) => {
        const label =
          theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

        textureThemeButton.setAttribute("aria-label", label);
        textureThemeButton.setAttribute("title", label);
      };

      const initialTheme =
        document.documentElement.getAttribute("data-theme") || "dark";

      updateTextureThemeLabel(initialTheme);

      textureThemeButton.addEventListener("click", () => {
        const currentTheme =
          document.documentElement.getAttribute("data-theme") || "dark";

        const nextTheme = currentTheme === "dark" ? "light" : "dark";

        document.documentElement.setAttribute("data-theme", nextTheme);
        document.documentElement.style.colorScheme = nextTheme;
        localStorage.setItem("evo-theme", nextTheme);

        updateTextureThemeLabel(nextTheme);

        window.dispatchEvent(
          new CustomEvent("evo-theme-change", {
            detail: { theme: nextTheme },
          }),
        );
      });
    }

    // =========================
    // CANVAS CONTAINER
    // =========================
    const container = $("canvas-container");
    if (!container) return;

    // =========================
    // THREE.JS SCENE
    // =========================
    const scene = new THREE.Scene();

    function applyTextureTheme(theme) {
      scene.background = new THREE.Color(
        theme === "light" ? 0xf1f3f5 : 0x0a0a0c,
      );
    }

    // Apply theme saat pertama kali Texture Studio dibuka
    applyTextureTheme(
      document.documentElement.getAttribute("data-theme") || "dark",
    );

    // Sinkronisasi ketika theme berubah
    window.addEventListener("evo-theme-change", (event) => {
      applyTextureTheme((event.detail && event.detail.theme) || "dark");
    });

    // =========================
    // CAMERA
    // =========================
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      50000,
    );

    camera.position.set(250, 200, 300);

    // =========================
    // RENDERER
    // =========================
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // =========================
    // ORBIT CONTROLS
    // =========================
    const controls = new THREE.OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = true;

    // =========================
    // LIGHTING
    // =========================
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(1, 1.5, 1).normalize();
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x88bbff, 0.4);
    dirLight2.position.set(-1, -0.5, -1).normalize();
    scene.add(dirLight2);

    let gridHelper = new THREE.GridHelper(500, 50, 0xfbc861, 0x22222a);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    let currentGroup = null;
    let currentFileName = "model";

    let lockScale = true;
    let activeTexture = null;
    let activeTextureName = "Hexagons";
    let activeMapImage = null;
    let customTextureImage = null;
    let activeShaderMaterial = null;
    let occtEngine = null;
    let occtInitPromise = null;

    // OBJ/MTL/PNG workflow state
    let objSourceText = null;
    let objSourceFileName = null;
    let mtlSourceText = null;
    let mtlSourceFileName = null;
    let objMaterialsCreator = null;
    let objWorkflowActive = false;
    let objTextureFileName = null;
    let objTextureImage = null;
    let objPatternActive = false;
    let preserveImportedMaterials = false;
    let originalObjMaterials = new Map(); // Legacy cache retained for compatibility.
    // A pristine copy of the OBJ/MTL materials. This is deliberately separate
    // from the active custom map so removing a PNG restores the MTL appearance.
    let objBaseMaterials = new Map();

    const modelBounds = {
      min: new THREE.Vector3(),
      max: new THREE.Vector3(),
      size: new THREE.Vector3(50, 50, 50),
      center: new THREE.Vector3(),
    };

    const openfilePanel = $("openfile-panel");
    const patternPanel = $("pattern-panel");
    const btnToggleOpenfile = $("btn-toggle-openfile");
    const btnToggleUi = $("btn-toggle-ui");
    const btnCloseOpenfile = $("btn-close-openfile");
    const btnClosePattern = $("btn-close-pattern");
    const btnResetView = $("btn-reset-view");

    const dropZone = $("drop-zone");
    const cadFileInput = $("cad-file-input");
    const btnUploadLocal = $("btn-upload-local");
    const btnSampleCad = $("btn-sample-cad");
    const btnSampleStl = $("btn-sample-stl");

    const presetGridEl = $("preset-grid");
    const activeMapBadge = $("active-map-badge");
    const btnClearPattern = $("btn-clear-pattern");
    const btnTriggerCustom = $("btn-trigger-custom-map");
    const customTextureInput = $("custom-texture-input");
    const customPreviewRow = $("custom-map-preview-row");
    const customSwatchImg = $("custom-map-swatch-img");
    const customNameTxt = $("custom-map-name-txt");
    const btnRemoveCustom = $("btn-remove-custom-map");

    const selMappingMode = $("sel-mapping-mode");
    const rngSmoothing = $("rng-smoothing");
    const numSmoothing = $("num-smoothing");
    const valSmoothingDisplay = $("val-smoothing-display");
    const rngSeamBlend = $("rng-seam-blend");
    const numSeamBlend = $("num-seam-blend");
    const valSeamDisplay = $("val-seam-display");
    const rngAmplitude = $("rng-amplitude");
    const numAmplitude = $("num-amplitude");
    const valAmpDisplay = $("val-amp-display");
    const chkInvert = $("chk-invert");
    const chkDispPreview = $("chk-disp-preview");

    const btnLockUv = $("btn-lock-uv");
    const rngScaleU = $("rng-scale-u");
    const numScaleU = $("num-scale-u");
    const valScaleUDisplay = $("val-scale-u-display");
    const rngScaleV = $("rng-scale-v");
    const numScaleV = $("num-scale-v");
    const valScaleVDisplay = $("val-scale-v-display");
    const numOffsetU = $("num-offset-u");
    const numOffsetV = $("num-offset-v");
    const rngRotation = $("rng-rotation");
    const numRotation = $("num-rotation");
    const valRotationDisplay = $("val-rotation-display");

    const rngBottomMask = $("rng-bottom-mask");
    const numBottomMask = $("num-bottom-mask");
    const valBottomMaskDisplay = $("val-bottom-mask-display");
    const rngTopMask = $("rng-top-mask");
    const numTopMask = $("num-top-mask");
    const valTopMaskDisplay = $("val-top-mask-display");

    const btnExportStl = $("btn-export-stl");
    const btnExport3mf = $("btn-export-3mf");
    const btnExportGlb = $("btn-export-glb");

    const chkWireframe = $("chk-wireframe");
    const chkEdges = $("chk-edges");
    const chkPerspective = $("chk-perspective");

    const loadingOverlay = $("loading-overlay");
    const loadingOverlayText = $("loading-overlay-text");

    function setLoading(show, message) {
      if (loadingOverlay) loadingOverlay.style.display = show ? "flex" : "none";
      if (message && loadingOverlayText)
        loadingOverlayText.textContent = message;
    }

    function readNum(el, def) {
      const v = el ? parseFloat(el.value) : NaN;
      return Number.isFinite(v) ? v : def;
    }

    function readBool(el) {
      return !!(el && el.checked);
    }

    function parseMTLTextureReferences(mtlText) {
      if (!mtlText) return {};
      const textureMap = {};
      const lines = mtlText.split('\n');
      let currentMaterial = null;

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('newmtl ')) {
          currentMaterial = trimmed.substring(7).trim();
        } else if (trimmed.startsWith('map_Kd ') && currentMaterial) {
          const textureFile = trimmed.substring(7).trim();
          textureMap[currentMaterial] = textureFile;
        }
      }
      return textureMap;
    }

    function togglePanel(panel) {
      if (!panel) return;
      const isActive = panel.classList.contains("active");
      if (openfilePanel) openfilePanel.classList.remove("active");
      if (patternPanel) patternPanel.classList.remove("active");
      if (!isActive) panel.classList.add("active");
    }

    on(btnToggleOpenfile, "click", (event) => {
      event.stopPropagation();
      togglePanel(openfilePanel);
    });

    on(btnToggleUi, "click", (event) => {
      event.stopPropagation();
      togglePanel(patternPanel);
    });

    on(btnCloseOpenfile, "click", () => {
      if (openfilePanel) openfilePanel.classList.remove("active");
    });

    on(btnClosePattern, "click", () => {
      if (patternPanel) patternPanel.classList.remove("active");
    });

    let pointerDownX = 0;
    let pointerDownY = 0;
    let pointerDownOnCanvas = false;

    on(container, "pointerdown", (event) => {
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
      pointerDownOnCanvas = event.target === renderer.domElement;
    });

    on(container, "pointerup", (event) => {
      const moved = Math.hypot(
        event.clientX - pointerDownX,
        event.clientY - pointerDownY,
      );
      if (
        pointerDownOnCanvas &&
        event.target === renderer.domElement &&
        moved < 5
      ) {
        if (openfilePanel) openfilePanel.classList.remove("active");
        if (patternPanel) patternPanel.classList.remove("active");
      }
      pointerDownOnCanvas = false;
    });

    const API_BASE_URL = "./api/";

    async function getProcessedCount() {
      try {
        const response = await fetch("./api/get-counter.php", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("API request failed");
        }

        const data = await response.json();

        if (data.success) {
          const count = Number(data.counter) || 0;

          text("val-processed-count", count.toLocaleString("en-US"));

          return count;
        }
      } catch (error) {
        console.warn("Failed to fetch counter from API:", error);
      }

      return 0;
    }

    async function incrementProcessedCount() {
      try {
        const response = await fetch(API_BASE_URL + "increment-counter.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          throw new Error("API request failed");
        }

        const data = await response.json();

        if (data.success) {
          const newCount = Number(data.new_counter) || 0;

          text("val-processed-count", newCount.toLocaleString());

          const counterEl = $("val-processed-count");

          if (counterEl) {
            counterEl.classList.remove("counter-pop");
            void counterEl.offsetWidth;
            counterEl.classList.add("counter-pop");
          }

          return newCount;
        }

        throw new Error("Counter API returned success=false");
      } catch (error) {
        console.warn("Failed to increment counter via API:", error);
        return null;
      }
    }

    getProcessedCount();

    function resetView() {
      if (!currentGroup) {
        camera.position.set(250, 200, 300);
        controls.target.set(0, 50, 0);
        controls.update();
        return;
      }

      const box = new THREE.Box3().setFromObject(currentGroup);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      const maxDim = Math.max(size.x, size.y, size.z);
      const dist = maxDim * 2.2;

      controls.target.copy(center);
      camera.position.set(
        center.x + dist * 0.8,
        center.y + dist * 0.7,
        center.z + dist * 0.9,
      );
      camera.near = Math.max(0.1, maxDim / 100);
      camera.far = maxDim * 50;
      camera.updateProjectionMatrix();
      controls.update();

      showToast(
        "info",
        "View Reset",
        "Kamera dikembalikan ke posisi fokus model.",
        2000,
      );
    }

    on(btnResetView, "click", resetView);

    const sharedGLSL = `
      uniform sampler2D displacementMap;
      uniform int       mappingMode;
      uniform vec2      scaleUV;
      uniform float     amplitude;
      uniform vec2      offsetUV;
      uniform float     rotation;
      uniform vec3      boundsMin;
      uniform vec3      boundsSize;
      uniform vec3      boundsCenter;
      uniform float     bottomAngleLimit;
      uniform float     topAngleLimit;
      uniform float     seamBandWidth;
      uniform int       invert;
      uniform int       useDisplacement;

      const float PI     = 3.14159265358979;
      const float TWO_PI = 6.28318530717959;
      const float CUBIC_AXIS_EPSILON = 1e-4;

      int dominantCubicAxis(vec3 n) {
        vec3 absN = abs(n);
        if (absN.x >= absN.y - CUBIC_AXIS_EPSILON && absN.x >= absN.z - CUBIC_AXIS_EPSILON) return 0;
        if (absN.y >= absN.z - CUBIC_AXIS_EPSILON) return 1;
        return 2;
      }

      vec3 cubicBlendWeights(vec3 n) {
        vec3 absN = abs(n);
        int axis = dominantCubicAxis(n);
        float primary = axis == 0 ? absN.x : axis == 1 ? absN.y : absN.z;
        float secondary = axis == 0 ? max(absN.y, absN.z) : axis == 1 ? max(absN.x, absN.z) : max(absN.x, absN.y);

        vec3 oneHot = axis == 0 ? vec3(1.0, 0.0, 0.0) : axis == 1 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
        float seamWidth = max(seamBandWidth, CUBIC_AXIS_EPSILON * 2.0);
        float seamMixRaw = 1.0 - clamp((primary - secondary) / seamWidth, 0.0, 1.0);
        float seamMix = seamMixRaw * seamMixRaw * (3.0 - 2.0 * seamMixRaw);
        if (seamMix <= 0.001) return oneHot;

        float power = 1.0 + (1.0 - seamMix) * 11.0;
        vec3 softWeights = pow(absN, vec3(power));
        softWeights /= dot(softWeights, vec3(1.0)) + 1e-6;

        vec3 blendedWeights = mix(oneHot, softWeights, seamMix);
        return blendedWeights / (dot(blendedWeights, vec3(1.0)) + 1e-6);
      }

      float sampleMap(vec2 rawUV) {
        vec2 uv = rawUV / scaleUV + offsetUV;
        float c = cos(rotation); float s = sin(rotation);
        uv -= 0.5;
        uv  = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
        uv += 0.5;
        float val = texture2D(displacementMap, uv).r;
        if (invert == 1) val = 1.0 - val;
        return val;
      }

      float computeHeightAtPoint(vec3 pos, vec3 projN, vec3 blendN) {
        vec3 rel = pos - boundsCenter;
        float maxDim = max(boundsSize.x, max(boundsSize.y, boundsSize.z));
        float md = max(maxDim, 1e-4);

        float h = 0.0;
        if (mappingMode == 0) {
          h = sampleMap(vec2((pos.x - boundsMin.x) / md, (pos.y - boundsMin.y) / md));
        } else if (mappingMode == 1) {
          h = sampleMap(vec2((pos.x - boundsMin.x) / md, (pos.z - boundsMin.z) / md));
        } else if (mappingMode == 2) {
          h = sampleMap(vec2((pos.y - boundsMin.y) / md, (pos.z - boundsMin.z) / md));
        } else if (mappingMode == 3) {
          float u_cyl = atan(pos.z - boundsCenter.z, pos.x - boundsCenter.x) / TWO_PI + 0.5;
          float v_cyl = (pos.y - boundsMin.y) / md;
          h = sampleMap(vec2(u_cyl, v_cyl));
        } else if (mappingMode == 4) {
          float r = length(rel);
          float phi = acos(clamp(rel.y / max(r, 1e-4), -1.0, 1.0));
          float u_sph = atan(rel.z, rel.x) / TWO_PI + 0.5;
          float v_sph = phi / PI;
          h = sampleMap(vec2(u_sph, v_sph));
        } else if (mappingMode == 6) {
          float yzU = (pos.y - boundsMin.y) / md; if (projN.x < 0.0) yzU = -yzU;
          float xzU = (pos.x - boundsMin.x) / md; if (projN.y > 0.0) xzU = -xzU;
          float xyU = (pos.x - boundsMin.x) / md; if (projN.z < 0.0) xyU = -xyU;
          float hYZ = sampleMap(vec2(yzU, (pos.z - boundsMin.z) / md));
          float hXZ = sampleMap(vec2(xzU, (pos.z - boundsMin.z) / md));
          float hXY = sampleMap(vec2(xyU, (pos.y - boundsMin.y) / md));
          vec3 wts = cubicBlendWeights(blendN);
          h = hYZ * wts.x + hXZ * wts.y + hXY * wts.z;
        } else {
          vec3 blend = abs(projN);
          blend = pow(blend, vec3(4.0));
          blend /= dot(blend, vec3(1.0)) + 1e-4;

          float yzU = (pos.y - boundsMin.y) / md; if (projN.x < 0.0) yzU = -yzU;
          float xzU = (pos.x - boundsMin.x) / md; if (projN.y > 0.0) xzU = -xzU;
          float xyU = (pos.x - boundsMin.x) / md; if (projN.z < 0.0) xyU = -xyU;
          float hXY = sampleMap(vec2(xyU, (pos.y - boundsMin.y) / md));
          float hXZ = sampleMap(vec2(xzU, (pos.z - boundsMin.z) / md));
          float hYZ = sampleMap(vec2(yzU, (pos.z - boundsMin.z) / md));
          h = hXY * blend.z + hXZ * blend.y + hYZ * blend.x;
        }

        float surfaceAngle = degrees(acos(clamp(abs(projN.y), 0.0, 1.0)));
        float angleMask = 1.0;
        if (projN.y < 0.0 && bottomAngleLimit >= 1.0) {
          angleMask = min(angleMask, surfaceAngle > bottomAngleLimit ? 1.0 : 0.0);
        }
        if (projN.y >= 0.0 && topAngleLimit >= 1.0) {
          angleMask = min(angleMask, surfaceAngle > topAngleLimit ? 1.0 : 0.0);
        }

        return h * angleMask;
      }
    `;

    const vertexShader = `
      precision highp float;
      ${sharedGLSL}

      varying vec3 vModelPos;
      varying vec3 vModelNormal;
      varying vec3 vViewPos;
      varying vec3 vNormal;

      void main() {
        vec3 safeN = length(normal) > 1e-6 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 pos = position;

        if (useDisplacement == 1) {
          float h = computeHeightAtPoint(position, safeN, safeN);
          pos = position + safeN * h * amplitude;
        }

        vModelPos = position;
        vModelNormal = safeN;
        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vViewPos = mvPos.xyz;
        vNormal = normalize(normalMatrix * safeN);
        gl_Position = projectionMatrix * mvPos;
      }
    `;

    const fragmentShader = `
      precision highp float;
      ${sharedGLSL}

      varying vec3 vModelPos;
      varying vec3 vModelNormal;
      varying vec3 vViewPos;
      varying vec3 vNormal;

      float getHeight() {
        vec3 _dpx = dFdx(vModelPos);
        vec3 _dpy = dFdy(vModelPos);
        vec3 _fN  = cross(_dpx, _dpy);
        vec3 PN   = length(_fN) > 1e-10 ? normalize(_fN) : vModelNormal;
        return computeHeightAtPoint(vModelPos, PN, vModelNormal);
      }

      void main() {
        vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        float h = getHeight();

        float dhx = dFdx(h);
        float dhy = dFdy(h);

        vec3 dp1 = dFdx(vViewPos);
        vec3 dp2 = dFdy(vViewPos);

        vec3 T = dp1 - dot(dp1, N) * N;
        vec3 B = dp2 - dot(dp2, N) * N;
        float lenT = length(T);
        float lenB = length(B);
        T = lenT > 1e-5 ? T / lenT : vec3(1.0, 0.0, 0.0);
        B = lenB > 1e-5 ? B / lenB : vec3(0.0, 0.0, 1.0);

        float posScale = max(length(dp1) + length(dp2), 1e-6);
        float bumpStr = useDisplacement == 1
          ? amplitude * 2.0 / posScale
          : amplitude * 6.0 / posScale;

        vec3 bumpVec = N - bumpStr * (dhx * T + dhy * B);
        vec3 bumpN = length(bumpVec) > 1e-5 ? normalize(bumpVec) : N;

        vec3 baseColor = vec3(0.22, 0.53, 0.91);
        vec3 L1 = normalize(vec3(0.5, 0.8, 1.0));
        vec3 L2 = normalize(vec3(-0.5, -0.2, -0.6));
        vec3 V  = normalize(-vViewPos);

        float diff1 = max(dot(bumpN, L1), 0.0);
        float diff2 = max(dot(bumpN, L2), 0.0) * 0.35;

        vec3 H1   = normalize(L1 + V);
        float spec = pow(max(dot(bumpN, H1), 0.0), 40.0) * 0.55;

        vec3 litColor = baseColor * 0.45
                      + baseColor * diff1 * vec3(1.00, 0.96, 0.88) * 0.65
                      + baseColor * diff2 * vec3(0.80, 0.60, 0.50) * 0.25
                      + vec3(spec);

        gl_FragColor = vec4(litColor, 1.0);
      }
    `;

    function createFallbackTexture() {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 4;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, 4, 4);
      const t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    }

    function createPatternMaterial(texture) {
      const maxDim = Math.max(
        modelBounds.size.x,
        modelBounds.size.y,
        modelBounds.size.z,
        1e-4,
      );
      const uScale = readNum(numScaleU, 25) / maxDim;
      const vScale = readNum(numScaleV, 25) / maxDim;

      const uniforms = {
        displacementMap: { value: texture || createFallbackTexture() },
        mappingMode: { value: readNum(selMappingMode, 5) },
        scaleUV: { value: new THREE.Vector2(uScale, vScale) },
        amplitude: { value: readNum(numAmplitude, 1.2) },
        offsetUV: {
          value: new THREE.Vector2(
            readNum(numOffsetU, 0),
            readNum(numOffsetV, 0),
          ),
        },
        rotation: { value: (readNum(numRotation, 0) * Math.PI) / 180 },
        boundsMin: { value: modelBounds.min.clone() },
        boundsSize: { value: modelBounds.size.clone() },
        boundsCenter: { value: modelBounds.center.clone() },
        bottomAngleLimit: { value: readNum(numBottomMask, 5) },
        topAngleLimit: { value: readNum(numTopMask, 0) },
        seamBandWidth: { value: readNum(numSeamBlend, 0.5) },
        invert: { value: readBool(chkInvert) ? 1 : 0 },
        useDisplacement: { value: readBool(chkDispPreview) ? 1 : 0 },
      };

      return new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        side: THREE.DoubleSide,
        extensions: { derivatives: true },
      });
    }

    function updateMaterialUniforms() {
      if (!activeShaderMaterial) return;

      const maxDim = Math.max(
        modelBounds.size.x,
        modelBounds.size.y,
        modelBounds.size.z,
        1e-4,
      );
      const uScale = readNum(numScaleU, 25) / maxDim;
      const vScale = readNum(numScaleV, 25) / maxDim;

      const u = activeShaderMaterial.uniforms;
      if (activeTexture && u.displacementMap.value !== activeTexture) {
        u.displacementMap.value = activeTexture;
      }

      u.mappingMode.value = readNum(selMappingMode, 5);
      u.scaleUV.value.set(uScale, vScale);
      u.amplitude.value = readNum(numAmplitude, 0);
      u.offsetUV.value.set(readNum(numOffsetU, 0), readNum(numOffsetV, 0));
      u.rotation.value = (readNum(numRotation, 0) * Math.PI) / 180;
      u.boundsMin.value.copy(modelBounds.min);
      u.boundsSize.value.copy(modelBounds.size);
      u.boundsCenter.value.copy(modelBounds.center);
      u.bottomAngleLimit.value = readNum(numBottomMask, 0);
      u.topAngleLimit.value = readNum(numTopMask, 0);
      u.seamBandWidth.value = readNum(numSeamBlend, 0.5);
      u.invert.value = readBool(chkInvert) ? 1 : 0;
      u.useDisplacement.value = readBool(chkDispPreview) ? 1 : 0;
    }

    function applyActiveMaterialToScene() {
      // A selected preset is an explicit user action: it may temporarily
      // override OBJ/MTL materials, while the preserved base can be restored.
      if (objWorkflowActive) {
        if (objBaseMaterials.size === 0) captureObjBaseMaterials();
        restoreObjBaseMaterials();
        if (objTextureImage && typeof objTextureImage.dispose === "function") objTextureImage.dispose();
        objTextureImage = null;
        objTextureFileName = null;
        objPatternActive = true;
      }

      if (!activeShaderMaterial) {
        activeShaderMaterial = createPatternMaterial(activeTexture);
      } else {
        updateMaterialUniforms();
      }

      if (currentGroup) {
        currentGroup.traverse((child) => {
          if (child.isMesh && child.name !== "cad_edge") {
            child.material = activeShaderMaterial;
          }
        });
      }
    }

    function processAndApplyImage(img, name) {
      if (!img) return;

      const smoothing = readNum(numSmoothing, 0);
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(img.width, 1024);
      canvas.height = Math.min(img.height, 1024);
      const ctx = canvas.getContext("2d");

      ctx.filter = smoothing > 0 ? `blur(${smoothing}px)` : "none";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      if (activeTexture) activeTexture.dispose();

      activeTexture = new THREE.CanvasTexture(canvas);
      activeTexture.wrapS = THREE.RepeatWrapping;
      activeTexture.wrapT = THREE.RepeatWrapping;
      activeTexture.minFilter = THREE.LinearFilter;
      activeTexture.magFilter = THREE.LinearFilter;
      activeTexture.generateMipmaps = false;

      activeTextureName = name;
      if (activeMapBadge)
        activeMapBadge.textContent = String(name).toUpperCase();

      applyActiveMaterialToScene();
    }

    function loadPresetTexture(preset) {
      if (!preset) return;

      setLoading(true, `MEMUAT POLA ${String(preset.name).toUpperCase()}...`);

      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        setLoading(false);
        activeMapImage = img;
        processAndApplyImage(img, preset.name);
        showToast(
          "info",
          "Pola Diterapkan",
          `Pola <strong>${preset.name}</strong> berhasil diterapkan.`,
          2500,
        );
      };

      img.onerror = () => {
        setLoading(false);
        showToast(
          "warning",
          "Pola",
          `Gagal memuat preset ${preset.name}.`,
          3000,
        );
      };

      img.src = `./textures/${preset.file}`;
    }

    function initPresetGrid() {
      if (!presetGridEl) return;

      presetGridEl.innerHTML = "";

      PRESET_TEXTURES.forEach((p) => {
        const swatch = document.createElement("div");
        swatch.className =
          "preset-swatch" + (p.id === "hexagons" ? " active" : "");
        swatch.title = p.name;

        const img = document.createElement("img");
        img.src = `./textures/${p.file}`;
        img.alt = p.name;
        img.loading = "lazy";
        swatch.appendChild(img);

        const label = document.createElement("span");
        label.className = "preset-label";
        label.textContent = p.name;
        swatch.appendChild(label);

        swatch.addEventListener("click", () => {
          $$(".preset-swatch").forEach((s) => s.classList.remove("active"));
          swatch.classList.add("active");
          if (customPreviewRow) customPreviewRow.style.display = "none";
          loadPresetTexture(p);
        });

        presetGridEl.appendChild(swatch);
      });
    }

    on(btnTriggerCustom, "click", () => {
      if (customTextureInput) customTextureInput.click();
    });

    on(customTextureInput, "change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        const img = new Image();
        img.onload = () => {
          // Check if OBJ workflow is active
          if (objWorkflowActive) {
            // Apply PNG to OBJ materials using UV coordinates
            const texture = new THREE.Texture(img);
            texture.needsUpdate = true;
            texture.colorSpace = THREE.SRGBColorSpace;

            // Store image for smoothing controls
            activeMapImage = img;

            applyPNGToOBJMaterials(texture, file.name, true);

            if (customSwatchImg)
              customSwatchImg.style.backgroundImage = `url('${evt.target.result}')`;
            if (customNameTxt) customNameTxt.textContent = file.name;
            if (customPreviewRow) customPreviewRow.style.display = "flex";

            $$(".preset-swatch").forEach((s) => s.classList.remove("active"));
            showToast(
              "success",
              "Texture PNG",
              `Tekstur kustom <strong>${file.name}</strong> aktif untuk OBJ.`,
            );
          } else {
            // Pattern Studio workflow
            customTextureImage = img;
            activeMapImage = img;

            if (customSwatchImg)
              customSwatchImg.style.backgroundImage = `url('${evt.target.result}')`;
            if (customNameTxt) customNameTxt.textContent = file.name;
            if (customPreviewRow) customPreviewRow.style.display = "flex";

            $$(".preset-swatch").forEach((s) => s.classList.remove("active"));
            processAndApplyImage(img, file.name);
            showToast(
              "success",
              "Custom Map",
              `Tekstur kustom <strong>${file.name}</strong> aktif.`,
            );
          }
        };
        img.src = evt.target.result;
      };
      reader.readAsDataURL(file);
    });

    on(btnClearPattern, "click", () => {
      $$(".preset-swatch").forEach((s) => s.classList.remove("active"));
      if (customPreviewRow) customPreviewRow.style.display = "none";
      if (customTextureInput) customTextureInput.value = "";

      if (activeTexture) {
        activeTexture.dispose();
        activeTexture = null;
      }

      activeMapImage = null;
      activeTextureName = "NONE";
      if (activeMapBadge) activeMapBadge.textContent = "NONE";
      activeShaderMaterial = null;

      if (!currentGroup) {
        showToast(
          "info",
          "Pola Dihapus",
          "Pola dinonaktifkan (belum ada model yang dimuat).",
          2500,
        );
        return;
      }

      // Handle OBJ workflow - clear texture maps from materials
      if (objWorkflowActive) {
        if (objPatternActive) {
          restoreObjBaseMaterials();
          objPatternActive = false;
        } else {
          clearObjCustomTexture();
        }

        showToast(
          "info",
          "Texture Dihapus",
          "Texture dihapus dari material OBJ/MTL.",
          2500,
        );
        return;
      }

      // Pattern Studio workflow - replace with plain material
      const plainMaterial = new THREE.MeshPhongMaterial({
        color: 0x3a88e9,
        side: THREE.DoubleSide,
      });

      currentGroup.traverse((child) => {
        if (child.isMesh && child.name !== "cad_edge") {
          if (
            child.material &&
            child.material !== plainMaterial &&
            typeof child.material.dispose === "function"
          ) {
            child.material.dispose();
          }
          child.material = plainMaterial;
        }
      });

      showToast(
        "info",
        "Pola Dihapus",
        "Model kini tampil tanpa pola (Solid).",
        2500,
      );
    });

    on(btnRemoveCustom, "click", () => {
      if (customPreviewRow) customPreviewRow.style.display = "none";
      if (customTextureInput) customTextureInput.value = "";

      // Handle OBJ workflow differently
      if (objWorkflowActive) {
        clearObjCustomTexture();

        showToast(
          "info",
          "Custom Texture Dihapus",
          "Custom texture dihapus dari material OBJ/MTL.",
          2500,
        );
        return;
      }

      // Pattern Studio workflow - load first preset
      const firstPreset = PRESET_TEXTURES[0];
      const firstSwatch = presetGridEl
        ? presetGridEl.querySelector(".preset-swatch")
        : null;
      if (firstSwatch) firstSwatch.classList.add("active");
      loadPresetTexture(firstPreset);
    });

    function bindTwoWay(slider, number, display, formatFn) {
      if (!slider || !number) return;

      on(slider, "input", () => {
        number.value = slider.value;
        if (display && formatFn) display.textContent = formatFn(slider.value);
        if (activeShaderMaterial) updateMaterialUniforms();
        else if (objWorkflowActive) updateObjMaterialTexture();
      });

      on(number, "input", () => {
        slider.value = number.value;
        if (display && formatFn) display.textContent = formatFn(number.value);
        if (activeShaderMaterial) updateMaterialUniforms();
        else if (objWorkflowActive) updateObjMaterialTexture();
      });
    }

    // Smoothing needs special handling for both workflows
    on(rngSmoothing, "input", () => {
      if (numSmoothing) numSmoothing.value = rngSmoothing.value;
      if (valSmoothingDisplay) valSmoothingDisplay.textContent = parseFloat(rngSmoothing.value).toFixed(1);
      if (activeShaderMaterial && activeMapImage) {
        processAndApplyImage(activeMapImage, activeTextureName);
      } else if (objWorkflowActive) {
        updateObjMaterialTexture();
      } else if (activeMapImage) {
        processAndApplyImage(activeMapImage, activeTextureName);
      }
    });

    on(numSmoothing, "input", () => {
      if (rngSmoothing) rngSmoothing.value = numSmoothing.value;
      if (valSmoothingDisplay) valSmoothingDisplay.textContent = parseFloat(numSmoothing.value).toFixed(1);
      if (activeShaderMaterial && activeMapImage) {
        processAndApplyImage(activeMapImage, activeTextureName);
      } else if (objWorkflowActive) {
        updateObjMaterialTexture();
      } else if (activeMapImage) {
        processAndApplyImage(activeMapImage, activeTextureName);
      }
    });
    bindTwoWay(rngSeamBlend, numSeamBlend, valSeamDisplay, (v) =>
      parseFloat(v).toFixed(2),
    );
    bindTwoWay(
      rngAmplitude,
      numAmplitude,
      valAmpDisplay,
      (v) => parseFloat(v).toFixed(2) + " mm",
    );
    bindTwoWay(
      rngRotation,
      numRotation,
      valRotationDisplay,
      (v) => Math.round(v) + "°",
    );
    bindTwoWay(
      rngBottomMask,
      numBottomMask,
      valBottomMaskDisplay,
      (v) => Math.round(v) + "°",
    );
    bindTwoWay(
      rngTopMask,
      numTopMask,
      valTopMaskDisplay,
      (v) => Math.round(v) + "°",
    );

    function updateScaleDisplays() {
      if (valScaleUDisplay)
        valScaleUDisplay.textContent = readNum(numScaleU, 25) + " mm";
      if (valScaleVDisplay)
        valScaleVDisplay.textContent = readNum(numScaleV, 25) + " mm";
    }

    on(rngScaleU, "input", () => {
      if (numScaleU) numScaleU.value = rngScaleU.value;
      if (lockScale) {
        if (rngScaleV) rngScaleV.value = rngScaleU.value;
        if (numScaleV) numScaleV.value = rngScaleU.value;
      }
      updateScaleDisplays();
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });

    on(numScaleU, "input", () => {
      if (rngScaleU) rngScaleU.value = numScaleU.value;
      if (lockScale) {
        if (rngScaleV) rngScaleV.value = numScaleU.value;
        if (numScaleV) numScaleV.value = numScaleU.value;
      }
      updateScaleDisplays();
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });

    on(rngScaleV, "input", () => {
      if (numScaleV) numScaleV.value = rngScaleV.value;
      if (lockScale) {
        if (rngScaleU) rngScaleU.value = rngScaleV.value;
        if (numScaleU) numScaleU.value = rngScaleV.value;
      }
      updateScaleDisplays();
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });

    on(numScaleV, "input", () => {
      if (rngScaleV) rngScaleV.value = numScaleV.value;
      if (lockScale) {
        if (rngScaleU) rngScaleU.value = numScaleV.value;
        if (numScaleU) numScaleU.value = numScaleV.value;
      }
      updateScaleDisplays();
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });

    on(btnLockUv, "click", () => {
      lockScale = !lockScale;
      if (btnLockUv) btnLockUv.classList.toggle("active", lockScale);
      const span = $("lbl-lock-uv");
      if (span) span.textContent = I18N[currentLang].lockUv;
    });

    on(numOffsetU, "input", () => {
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });
    on(numOffsetV, "input", () => {
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });
    on(selMappingMode, "change", updateMaterialUniforms);
    on(chkInvert, "change", () => {
      if (activeShaderMaterial) updateMaterialUniforms();
      else if (objWorkflowActive) updateObjMaterialTexture();
    });
    on(chkDispPreview, "change", updateMaterialUniforms);

    on(chkWireframe, "change", () => {
      if (activeShaderMaterial)
        activeShaderMaterial.wireframe = readBool(chkWireframe);
    });

    on(chkEdges, "change", () => {
      if (!currentGroup) return;
      currentGroup.traverse((child) => {
        // Some imported/generated edge helpers lose their name during clone or
        // conversion. Every line helper is an edge overlay, so toggle it too.
        if (child.name === "cad_edge" || child.isLine || child.isLineSegments) {
          child.visible = readBool(chkEdges);
        }
      });
    });

    on(chkPerspective, "change", () => {
      camera.fov = readBool(chkPerspective) ? 45 : 30;
      camera.updateProjectionMatrix();
    });

    function finalizeLoadedModel(group, fileName) {
      if (!group) return;

      if (currentGroup) scene.remove(currentGroup);

      currentFileName = String(fileName).replace(/\.[^/.]+$/, "");

      const box = new THREE.Box3().setFromObject(group);
      const center = new THREE.Vector3();
      box.getCenter(center);
      group.position.sub(center);

      box.setFromObject(group);
      box.getSize(modelBounds.size);
      box.getCenter(modelBounds.center);
      modelBounds.min.copy(box.min);
      modelBounds.max.copy(box.max);

      currentGroup = group;
      scene.add(currentGroup);

      if (objWorkflowActive) captureObjBaseMaterials();

      const maxDim = Math.max(
        modelBounds.size.x,
        modelBounds.size.y,
        modelBounds.size.z,
      );
      if (gridHelper) scene.remove(gridHelper);

      const gridSize = Math.max(100, Math.ceil((maxDim * 2.5) / 50) * 50);
      gridHelper = new THREE.GridHelper(gridSize, 50, 0xfbc861, 0x22222a);
      gridHelper.position.y = modelBounds.min.y;
      scene.add(gridHelper);

      const defaultTile = Math.max(5, Math.round(maxDim * 0.25));
      if (rngScaleU) rngScaleU.value = defaultTile;
      if (numScaleU) numScaleU.value = defaultTile;
      if (rngScaleV) rngScaleV.value = defaultTile;
      if (numScaleV) numScaleV.value = defaultTile;
      updateScaleDisplays();

      // Reset OBJ workflow flag for non-OBJ files
      if (!fileName.toLowerCase().endsWith('.obj')) {
        objWorkflowActive = false;
      }
      if (!/\.(glb|3mf)$/i.test(fileName)) {
        preserveImportedMaterials = false;
      }

      // Only apply pattern material if not in OBJ workflow
      if (!objWorkflowActive && !preserveImportedMaterials) {
        applyActiveMaterialToScene();
      }

      if (btnExportStl) btnExportStl.disabled = false;
      if (btnExport3mf) btnExport3mf.disabled = false;
      if (btnExportGlb) btnExportGlb.disabled = false;

      resetView();
      incrementProcessedCount();
      showToast(
        "success",
        "Model Dimuat",
        `File <strong>${fileName}</strong> berhasil dibuka.`,
      );
    }

    async function initOcct() {
      if (occtEngine) return occtEngine;
      if (occtInitPromise) return occtInitPromise;

      occtInitPromise = (async () => {
        if (typeof occtimportjs === "undefined") {
          throw new Error("Library WebAssembly occt-import-js belum siap.");
        }

        occtEngine = await occtimportjs({
          locateFile: (p) => (String(p).endsWith(".wasm") ? "./libs/" + p : p),
        });

        return occtEngine;
      })();

      return await occtInitPromise;
    }

    async function loadStepOrIgesBuffer(arrayBuffer, fileName) {
      setLoading(true, "MEMPROSES WEBASSEMBLY CAD...");

      // Reset OBJ workflow for non-OBJ files
      objWorkflowActive = false;
      objSourceText = null;
      objSourceFileName = null;
      mtlSourceText = null;
      mtlSourceFileName = null;
      objMaterialsCreator = null;
      objTextureFileName = null;
      if (objTextureImage && typeof objTextureImage.dispose === 'function') {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      originalObjMaterials.clear();
      objBaseMaterials.clear();

      const occt = await initOcct();
      if (!occt) throw new Error("WebAssembly engine belum siap.");

      const fileBuffer = new Uint8Array(arrayBuffer);
      const isIges = /\.igs$|\.iges$/i.test(fileName);
      const result = isIges
        ? occt.ReadIgesFile(fileBuffer, null)
        : occt.ReadStepFile(fileBuffer, null);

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

      const group = new THREE.Group();
      const outlineMat = new THREE.LineBasicMaterial({
        color: 0xfbc861,
        linewidth: 1,
      });
      const showEdges = readBool(chkEdges);

      for (const meshData of result.meshes) {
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

        const defaultMat =
          activeShaderMaterial ||
          new THREE.MeshPhongMaterial({
            color: 0x3a88e9,
            specular: 0x222222,
            shininess: 30,
            side: THREE.DoubleSide,
          });

        const mesh = new THREE.Mesh(geometry, defaultMat);
        mesh.name = meshData.name || "CAD_Solid_Part";
        group.add(mesh);

        const edgesGeo = new THREE.EdgesGeometry(geometry, 25);
        const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
        edgesObj.name = "cad_edge";
        edgesObj.visible = showEdges;
        mesh.add(edgesObj);
      }

      finalizeLoadedModel(group, fileName);
    }

    function loadSTLBuffer(arrayBuffer, fileName) {
      setLoading(true, "MEMUAT MODEL STL...");

      // Reset OBJ workflow for non-OBJ files
      objWorkflowActive = false;
      objSourceText = null;
      objSourceFileName = null;
      mtlSourceText = null;
      mtlSourceFileName = null;
      objMaterialsCreator = null;
      objTextureFileName = null;
      if (objTextureImage && typeof objTextureImage.dispose === 'function') {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      originalObjMaterials.clear();
      objBaseMaterials.clear();

      if (!THREE.STLLoader) throw new Error("STLLoader belum termuat.");

      const loader = new THREE.STLLoader();
      const geometry = loader.parse(arrayBuffer);
      geometry.computeVertexNormals();

      const group = new THREE.Group();
      const defaultMat =
        activeShaderMaterial ||
        new THREE.MeshPhongMaterial({
          color: 0x3a88e9,
          side: THREE.DoubleSide,
        });

      const mesh = new THREE.Mesh(geometry, defaultMat);
      group.add(mesh);

      const edgesGeo = new THREE.EdgesGeometry(geometry, 30);
      const edgesObj = new THREE.LineSegments(
        edgesGeo,
        new THREE.LineBasicMaterial({ color: 0xfbc861 }),
      );
      edgesObj.name = "cad_edge";
      edgesObj.visible = readBool(chkEdges);
      mesh.add(edgesObj);

      finalizeLoadedModel(group, fileName);
    }

    function loadOBJ(objText, mtlText, fileName) {
      setLoading(true, "MEMUAT MODEL OBJ...");

      if (!THREE.OBJLoader) throw new Error("OBJLoader belum termuat.");

      // A new OBJ begins a new material/texture session.
      if (objTextureImage && typeof objTextureImage.dispose === "function") {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      objTextureFileName = null;
      activeMapImage = null;
      objBaseMaterials.clear();

      // Store OBJ content for sequential workflow
      objSourceText = objText;
      objSourceFileName = fileName;

      let materialsCreator = null;

      if (mtlText && THREE.MTLLoader) {
        try {
          const mtlLoader = new THREE.MTLLoader();
          materialsCreator = mtlLoader.parse(mtlText, "");
          materialsCreator.preload();

          // Store MTL content for sequential workflow
          mtlSourceText = mtlText;
          mtlSourceFileName = fileName.replace(/\.[^/.]+$/, "") + ".mtl";
        } catch (e) {
          console.warn("MTL parse warning:", e);
        }
      }

      // Store materialsCreator for later MTL application
      objMaterialsCreator = materialsCreator;

      const objLoader = new THREE.OBJLoader();
      if (materialsCreator) objLoader.setMaterials(materialsCreator);

      const group = objLoader.parse(objText);
      const outlineMat = new THREE.LineBasicMaterial({ color: 0xfbc861 });
      const showEdges = readBool(chkEdges);

      group.traverse((child) => {
        if (child.isMesh && child.geometry) {
          if (!child.geometry.attributes.normal)
            child.geometry.computeVertexNormals();

          const edgesGeo = new THREE.EdgesGeometry(child.geometry, 30);
          const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
          edgesObj.name = "cad_edge";
          edgesObj.visible = showEdges;
          child.add(edgesObj);
        }
      });

      // Mark OBJ workflow as active
      objWorkflowActive = true;

      // Store original materials for restoration
      group.traverse((child) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => {
            if (material) {
              originalObjMaterials.set(child.uuid + '_' + material.uuid, material.clone());
            }
          });
        }
      });

      finalizeLoadedModel(group, fileName);
    }

    function loadMTLForOBJ(mtlText, mtlFileName) {
      if (!currentGroup || !objWorkflowActive) {
        showToast("warning", "MTL Upload", "Upload OBJ terlebih dahulu sebelum MTL.", 3000);
        return;
      }

      setLoading(true, "MEMUAT MATERIAL MTL...");

      if (!THREE.MTLLoader) throw new Error("MTLLoader belum termuat.");

      try {
        // Rebuild the OBJ with MTLLoader instead of guessing material names on
        // the already-loaded meshes. This makes sequential OBJ → MTL match the
        // visual result of selecting OBJ + MTL together.
        const customImage = objTextureImage && objTextureImage.image;
        const customName = objTextureFileName;
        loadOBJ(objSourceText, mtlText, objSourceFileName);
        mtlSourceFileName = mtlFileName;

        if (customImage) {
          const customTexture = new THREE.Texture(customImage);
          customTexture.colorSpace = THREE.SRGBColorSpace;
          customTexture.needsUpdate = true;
          applyPNGToOBJMaterials(customTexture, customName || "custom-texture");
        }

        showToast("success", "MTL Diterapkan", `Material dari ${mtlFileName} berhasil diterapkan.`, 2500);
      } catch (e) {
        console.error("MTL apply error:", e);
        showToast("error", "MTL Error", "Gagal menerapkan MTL: " + (e.message || String(e)), 4000);
      } finally {
        setLoading(false);
      }
    }

    function captureObjBaseMaterials() {
      objBaseMaterials.clear();
      if (!currentGroup) return;

      currentGroup.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        objBaseMaterials.set(child.uuid, materials.map((material) => material.clone()));
      });
    }

    function restoreObjBaseMaterials() {
      if (!currentGroup || objBaseMaterials.size === 0) return;

      currentGroup.traverse((child) => {
        const baseMaterials = objBaseMaterials.get(child.uuid);
        if (!child.isMesh || !baseMaterials) return;
        const restored = baseMaterials.map((material) => material.clone());
        child.material = Array.isArray(child.material) ? restored : restored[0];
      });
    }

    function createAdjustedObjTexture(sourceImage) {
      const smoothing = readNum(numSmoothing, 0);
      let image = sourceImage;

      if (smoothing > 0) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.min(sourceImage.width, 4096);
        canvas.height = Math.min(sourceImage.height, 4096);
        const context = canvas.getContext("2d");
        context.filter = `blur(${smoothing}px)`;
        context.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
        image = canvas;
      }

      const adjustedTexture = new THREE.Texture(image);
      adjustedTexture.wrapS = THREE.RepeatWrapping;
      adjustedTexture.wrapT = THREE.RepeatWrapping;
      adjustedTexture.repeat.set(readNum(numScaleU, 1), readNum(numScaleV, 1));
      adjustedTexture.offset.set(readNum(numOffsetU, 0), readNum(numOffsetV, 0));
      adjustedTexture.rotation = (readNum(numRotation, 0) * Math.PI) / 180;
      adjustedTexture.center.set(0.5, 0.5);
      adjustedTexture.colorSpace = THREE.SRGBColorSpace;
      adjustedTexture.encoding = THREE.sRGBEncoding;
      adjustedTexture.needsUpdate = true;
      return adjustedTexture;
    }

    function applyObjTextureEffects(material) {
      if (!material || !material.map) return;
      // Preserve the standard OBJ/MTL material while giving custom maps a
      // visible depth response. This stays exportable as a normal texture map.
      material.bumpMap = material.map;
      material.bumpScale = (readBool(chkInvert) ? -1 : 1) * readNum(numAmplitude, 1.2) * 0.1;
      material.needsUpdate = true;
    }

    function clearObjCustomTexture() {
      restoreObjBaseMaterials();
      if (objTextureImage && typeof objTextureImage.dispose === "function") {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      objTextureFileName = null;
      activeMapImage = null;
      objPatternActive = false;
    }

    function applyPNGToOBJMaterials(texture, textureFileName, resetTransform = false) {
      if (!currentGroup || !objWorkflowActive) {
        showToast("warning", "PNG Upload", "Upload OBJ terlebih dahulu sebelum texture PNG.", 3000);
        return;
      }

      setLoading(true, "MENERAPKAN TEKSTUR PNG...");

      try {
        if (resetTransform) {
          [rngScaleU, numScaleU, rngScaleV, numScaleV].forEach((input) => {
            if (input) input.value = "0.5";
          });
          updateScaleDisplays();
        }
        if (objPatternActive) {
          restoreObjBaseMaterials();
          activeShaderMaterial = null;
          objPatternActive = false;
        }
        // Store the source image; each material receives its own texture object.
        // This prevents one material's smoothing/disposal from affecting another.
        if (objTextureImage && objTextureImage !== texture && typeof objTextureImage.dispose === "function") {
          objTextureImage.dispose();
        }
        objTextureImage = texture;
        objTextureFileName = textureFileName;
        activeMapImage = texture.image;

        // The base is captured before the custom texture is applied so that
        // remove restores OBJ/MTL materials rather than blanking their maps.
        if (objBaseMaterials.size === 0) captureObjBaseMaterials();

        // Apply texture to MTL materials
        currentGroup.traverse((child) => {
          if (child.isMesh && child.material) {
            const materials = Array.isArray(child.material) ? child.material : [child.material];

            materials.forEach((material) => {
              if (material) {
                material.map = createAdjustedObjTexture(texture.image);
                applyObjTextureEffects(material);
              }
            });
          }
        });

        showToast("success", "Texture PNG", `Texture ${textureFileName} berhasil diterapkan ke material OBJ.`, 2500);
      } catch (e) {
        console.error("PNG apply error:", e);
        showToast("error", "Texture Error", "Gagal menerapkan texture PNG: " + (e.message || String(e)), 4000);
      } finally {
        setLoading(false);
      }
    }

    function updateObjMaterialTexture() {
      if (!objWorkflowActive || !objTextureImage) return;

      const sourceImage = objTextureImage.image;
      if (!currentGroup || !sourceImage) return;

      currentGroup.traverse((child) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => {
            if (material) {
              if (material.map && typeof material.map.dispose === "function") material.map.dispose();
              material.map = createAdjustedObjTexture(sourceImage);
              applyObjTextureEffects(material);
            }
          });
        }
      });
    }

    function loadSKPBuffer(arrayBuffer, fileName) {
      setLoading(true, "MEMUAT MODEL SKETCHUP (.SKP)...");

      // Reset OBJ workflow for non-OBJ files
      objWorkflowActive = false;
      objSourceText = null;
      objSourceFileName = null;
      mtlSourceText = null;
      mtlSourceFileName = null;
      objMaterialsCreator = null;
      objTextureFileName = null;
      if (objTextureImage && typeof objTextureImage.dispose === 'function') {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      originalObjMaterials.clear();
      objBaseMaterials.clear();

      if (typeof OpenSKP === "undefined")
        throw new Error("Library OpenSKP belum termuat.");
      if (!THREE.OBJLoader) throw new Error("OBJLoader belum termuat.");

      const skpScene = OpenSKP.buildScene(arrayBuffer);
      if (
        !skpScene ||
        !skpScene.glbPrimitives ||
        skpScene.glbPrimitives.length === 0
      ) {
        throw new Error(
          "Gagal membaca geometri file SketchUp (.skp). Pastikan model memuat objek 3D.",
        );
      }

      const objText = OpenSKP.toOBJ(skpScene, "model.mtl");
      const mtlText = OpenSKP.toMTL ? OpenSKP.toMTL(skpScene) : null;

      let materialsCreator = null;
      if (mtlText && THREE.MTLLoader) {
        try {
          const mtlLoader = new THREE.MTLLoader();
          materialsCreator = mtlLoader.parse(mtlText, "");
          materialsCreator.preload();
        } catch (_) {}
      }

      const objLoader = new THREE.OBJLoader();
      if (materialsCreator) objLoader.setMaterials(materialsCreator);

      const group = objLoader.parse(objText);
      const outlineMat = new THREE.LineBasicMaterial({ color: 0xfbc861 });
      const showEdges = readBool(chkEdges);

      group.traverse((child) => {
        if (child.isMesh && child.geometry) {
          child.geometry.scale(1000, 1000, 1000);
          if (!child.geometry.attributes.normal)
            child.geometry.computeVertexNormals();

          const edgesGeo = new THREE.EdgesGeometry(child.geometry, 30);
          const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
          edgesObj.name = "cad_edge";
          edgesObj.visible = showEdges;
          child.add(edgesObj);
        }
      });

      finalizeLoadedModel(group, fileName);
    }

    function load3MFBuffer(arrayBuffer, fileName) {
      setLoading(true, "MEMUAT MODEL 3MF...");

      // A 3MF can contain texture2d, texture2dgroup, base-material, or
      // vertex-colour resources inside its ZIP package.  Keep those materials
      // intact on initial import; applying the Pattern Studio shader here used
      // to replace them before they could ever be displayed.
      preserveImportedMaterials = true;

      // Reset OBJ workflow for non-OBJ files
      objWorkflowActive = false;
      objSourceText = null;
      objSourceFileName = null;
      mtlSourceText = null;
      mtlSourceFileName = null;
      objMaterialsCreator = null;
      objTextureFileName = null;
      if (objTextureImage && typeof objTextureImage.dispose === 'function') {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      originalObjMaterials.clear();
      objBaseMaterials.clear();

      const LoaderCtor =
        THREE.TMFLoader || THREE.ThreeMFLoader || THREE["3MFLoader"];
      if (!LoaderCtor) throw new Error("3MFLoader belum termuat.");

      const loader = new LoaderCtor();
      const group = loader.parse(arrayBuffer);

      const outlineMat = new THREE.LineBasicMaterial({ color: 0xfbc861 });
      const showEdges = readBool(chkEdges);

      group.traverse((child) => {
        if (child.isMesh && child.geometry) {
          if (!child.geometry.attributes.normal)
            child.geometry.computeVertexNormals();

          const edgesGeo = new THREE.EdgesGeometry(child.geometry, 30);
          const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
          edgesObj.name = "cad_edge";
          edgesObj.visible = showEdges;
          child.add(edgesObj);
        }
      });

      finalizeLoadedModel(group, fileName);
    }

    async function loadGLBBuffer(arrayBuffer, fileName) {
      setLoading(true, "MEMUAT MODEL GLB...");
      if (!THREE.GLTFLoader) throw new Error("GLTFLoader belum tersedia.");

      objWorkflowActive = false;
      objPatternActive = false;
      preserveImportedMaterials = true;
      objSourceText = null;
      objSourceFileName = null;
      mtlSourceText = null;
      mtlSourceFileName = null;
      objMaterialsCreator = null;
      objBaseMaterials.clear();

      const gltf = await new Promise((resolve, reject) => {
        new THREE.GLTFLoader().parse(arrayBuffer, "", resolve, reject);
      });
      const group = gltf.scene || (gltf.scenes && gltf.scenes[0]);
      if (!group) throw new Error("GLB tidak memiliki scene yang dapat ditampilkan.");

      finalizeLoadedModel(group, fileName);
      showToast("success", "GLB Dimuat", "Model, UV, dan texture bawaan GLB dipertahankan.", 3000);
    }

    async function processFiles(fileList) {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;

      setLoading(true, "MEMUAT MODEL 3D...");
      if (openfilePanel) openfilePanel.classList.remove("active");

      try {
        const file3mf = files.find((f) =>
          f.name.toLowerCase().endsWith(".3mf"),
        );
        const fileGlb = files.find((f) => /\.glb$/i.test(f.name));
        const fileCad = files.find((f) =>
          /\.(stp|step|iges|igs)$/i.test(f.name),
        );
        const fileStl = files.find((f) =>
          f.name.toLowerCase().endsWith(".stl"),
        );
        const fileSkp = files.find((f) =>
          f.name.toLowerCase().endsWith(".skp"),
        );
        const fileObj = files.find((f) =>
          f.name.toLowerCase().endsWith(".obj"),
        );
        const fileMtl = files.find((f) =>
          f.name.toLowerCase().endsWith(".mtl"),
        );
        const filePng = files.find((f) =>
          f.name.toLowerCase().endsWith(".png") || f.name.toLowerCase().endsWith(".jpg") || f.name.toLowerCase().endsWith(".jpeg"),
        );

        // Handle sequential MTL upload (OBJ already loaded)
        if (fileMtl && !fileObj && objWorkflowActive) {
          const mtlText = await fileMtl.text();
          loadMTLForOBJ(mtlText, fileMtl.name);
          return;
        }

        // Handle sequential PNG upload (OBJ+MTL already loaded)
        if (filePng && !fileObj && !fileMtl && objWorkflowActive) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            const img = new Image();
            img.onload = () => {
              // Store image for smoothing controls
              activeMapImage = img;

              const texture = new THREE.Texture(img);
              texture.needsUpdate = true;
              texture.colorSpace = THREE.SRGBColorSpace;
              applyPNGToOBJMaterials(texture, filePng.name, true);
            };
            img.src = evt.target.result;
          };
          reader.readAsDataURL(filePng);
          return;
        }

        if (fileGlb) {
          const buf = await fileGlb.arrayBuffer();
          await loadGLBBuffer(buf, fileGlb.name);
        } else if (file3mf) {
          const buf = await file3mf.arrayBuffer();
          load3MFBuffer(buf, file3mf.name);
        } else if (fileCad) {
          const buf = await fileCad.arrayBuffer();
          await loadStepOrIgesBuffer(buf, fileCad.name);
        } else if (fileStl) {
          const buf = await fileStl.arrayBuffer();
          loadSTLBuffer(buf, fileStl.name);
        } else if (fileSkp) {
          const buf = await fileSkp.arrayBuffer();
          loadSKPBuffer(buf, fileSkp.name);
        } else if (fileObj) {
          const objText = await fileObj.text();
          const mtlText = fileMtl ? await fileMtl.text() : null;
          loadOBJ(objText, mtlText, fileObj.name);

          // If PNG is also provided, load it after OBJ is loaded
          if (filePng) {
            setTimeout(async () => {
              try {
                const reader = new FileReader();
                reader.onload = (evt) => {
                  const img = new Image();
                  img.onload = () => {
                    // Store image for smoothing controls
                    activeMapImage = img;

                    const texture = new THREE.Texture(img);
                    texture.needsUpdate = true;
                    texture.colorSpace = THREE.SRGBColorSpace;
                    applyPNGToOBJMaterials(texture, filePng.name, true);
                  };
                  img.src = evt.target.result;
                };
                reader.readAsDataURL(filePng);
              } catch (e) {
                console.error("PNG load error:", e);
              }
            }, 500); // Small delay to ensure OBJ is loaded
          }
        } else {
          throw new Error(
            "Format file tidak didukung. Gunakan format STP, STEP, STL, OBJ, SKP, 3MF, atau GLB.",
          );
        }
      } catch (err) {
        console.error("File processing error:", err);
        showToast(
          "error",
          "Gagal Membuka File",
          (err && err.message) || String(err),
          7000,
        );
      } finally {
        setLoading(false);
        if (cadFileInput) cadFileInput.value = "";
      }
    }

    on(cadFileInput, "change", (event) => processFiles(event.target.files));
    on(dropZone, "click", () => cadFileInput && cadFileInput.click());
    on(btnUploadLocal, "click", () => cadFileInput && cadFileInput.click());

    on(window, "dragover", (event) => {
      event.preventDefault();
      if (dropZone) dropZone.classList.add("dragover");
    });

    on(window, "dragleave", (event) => {
      event.preventDefault();
      if (dropZone) dropZone.classList.remove("dragover");
    });

    on(window, "drop", (event) => {
      event.preventDefault();
      if (dropZone) dropZone.classList.remove("dragover");
      if (event.dataTransfer && event.dataTransfer.files)
        processFiles(event.dataTransfer.files);
    });

    async function fetchAndLoadSample(url, name) {
      setLoading(true, `MENGUNDUH ${name}...`);
      if (openfilePanel) openfilePanel.classList.remove("active");

      try {
        const res = await fetch(url);
        if (!res.ok)
          throw new Error(`Gagal memuat sample file: HTTP ${res.status}`);
        const buf = await res.arrayBuffer();

        if (/\.stp$|\.step$/i.test(url)) {
          await loadStepOrIgesBuffer(buf, name);
        } else if (/\.stl$/i.test(url)) {
          loadSTLBuffer(buf, name);
        } else {
          throw new Error("Format sample tidak dikenal.");
        }
      } catch (err) {
        console.error("Error loading sample:", err);
        showToast(
          "error",
          "Gagal Memuat Sample",
          (err && err.message) || String(err),
        );
      } finally {
        setLoading(false);
      }
    }

    on(btnSampleCad, "click", () =>
      fetchAndLoadSample("./sample/sample_box.stp", "sample_box.stp"),
    );
    on(btnSampleStl, "click", () =>
      fetchAndLoadSample("./sample/sample_cube.stl", "sample_cube.stl"),
    );

    function exportSTL() {
      if (!currentGroup) return;

      showToast(
        "info",
        "Export STL",
        "Mengekspor model ke format STL...",
        2000,
      );

      scene.updateMatrixWorld(true);

      const meshes = [];
      currentGroup.traverse((c) => {
        if (c.isMesh && c.name !== "cad_edge") meshes.push(c);
      });

      if (meshes.length === 0) return;

      let totalTriangles = 0;
      meshes.forEach((m) => {
        const geo = m.geometry;
        if (geo.index) totalTriangles += geo.index.count / 3;
        else totalTriangles += geo.attributes.position.count / 3;
      });

      totalTriangles = Math.floor(totalTriangles);

      const bufferSize = 84 + totalTriangles * 50;
      const buffer = new ArrayBuffer(bufferSize);
      const view = new DataView(buffer);

      const headerStr = "Evolusi 3D Web Pattern Viewer Export";
      for (let i = 0; i < 80; i++) {
        view.setUint8(i, i < headerStr.length ? headerStr.charCodeAt(i) : 0);
      }

      view.setUint32(80, totalTriangles, true);
      let offset = 84;

      meshes.forEach((m) => {
        const geo = m.geometry.clone();
        geo.applyMatrix4(m.matrixWorld);

        const pos = geo.attributes.position;
        const norm = geo.attributes.normal;
        const idx = geo.index;

        const getTri = (i0, i1, i2) => {
          const nx = norm ? norm.getX(i0) : 0;
          const ny = norm ? norm.getY(i0) : 0;
          const nz = norm ? norm.getZ(i0) : 1;

          view.setFloat32(offset, nx, true);
          offset += 4;
          view.setFloat32(offset, ny, true);
          offset += 4;
          view.setFloat32(offset, nz, true);
          offset += 4;

          [i0, i1, i2].forEach((index) => {
            view.setFloat32(offset, pos.getX(index), true);
            offset += 4;
            view.setFloat32(offset, pos.getY(index), true);
            offset += 4;
            view.setFloat32(offset, pos.getZ(index), true);
            offset += 4;
          });

          view.setUint16(offset, 0, true);
          offset += 2;
        };

        if (idx) {
          for (let i = 0; i < idx.count; i += 3) {
            getTri(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
          }
        } else {
          for (let i = 0; i < pos.count; i += 3) {
            getTri(i, i + 1, i + 2);
          }
        }
      });

      const blob = new Blob([buffer], { type: "application/octet-stream" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${currentFileName}_pattern.stl`;
      link.click();
      URL.revokeObjectURL(link.href);

      showToast(
        "success",
        "Export Sukses",
        `File ${link.download} berhasil diunduh.`,
      );
    }

    on(btnExportStl, "click", exportSTL);

    async function export3MF() {
      if (!currentGroup) return;

      if (typeof fflate === "undefined") {
        showToast("error", "Export 3MF", "Library fflate belum termuat.");
        return;
      }

      showToast("info", "Export 3MF", "Membangun paket ZIP 3MF...", 2000);

      scene.updateMatrixWorld(true);

      const meshes = [];
      currentGroup.traverse((c) => {
        if (c.isMesh && c.name !== "cad_edge") meshes.push(c);
      });

      if (meshes.length === 0) return;

      let verticesXml = "";
      let trianglesXml = "";
      let texCoordsXml = "";
      let vertOffset = 0;
      let texCoordOffset = 0;
      const patternIsApplied = meshes.some((mesh) => mesh.material === activeShaderMaterial);
      const importedTextureMaterial = meshes.find((mesh) => {
        const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        return material && material.map && material.map.image;
      });
      const importedTexture = importedTextureMaterial &&
        (Array.isArray(importedTextureMaterial.material)
          ? importedTextureMaterial.material[0].map
          : importedTextureMaterial.material.map);
      // Export the image currently visible on the model. A dormant preset must
      // not replace a texture that arrived in an imported 3MF.
      const sourceTexture = patternIsApplied
        ? activeTexture && activeTexture.image
        : importedTexture && importedTexture.image;
      const hasTexture = !!sourceTexture;
      const materialColours = [];
      const materialColourIndex = new Map();

      const getMaterialColour = (material) => {
        const candidate = Array.isArray(material) ? material[0] : material;
        const colour = candidate && candidate.color ? candidate.color : new THREE.Color(0x3a88e9);
        const hex = `#${colour.getHexString().toUpperCase()}FF`;
        if (!materialColourIndex.has(hex)) {
          materialColourIndex.set(hex, materialColours.length);
          materialColours.push(hex);
        }
        return materialColourIndex.get(hex);
      };

      const texturePng = hasTexture
        ? await new Promise((resolve, reject) => {
            const image = sourceTexture;
            const canvas = document.createElement("canvas");
            canvas.width = image.videoWidth || image.naturalWidth || image.width;
            canvas.height = image.videoHeight || image.naturalHeight || image.height;
            if (!canvas.width || !canvas.height) {
              reject(new Error("Ukuran texture 3MF tidak valid."));
              return;
            }
            const context = canvas.getContext("2d");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(async (blob) => {
              if (!blob) {
                reject(new Error("Gagal membuat texture PNG untuk 3MF."));
                return;
              }
              resolve(new Uint8Array(await blob.arrayBuffer()));
            }, "image/png");
          })
        : null;

      meshes.forEach((m) => {
        const geo = m.geometry.clone();
        geo.applyMatrix4(m.matrixWorld);

        const pos = geo.attributes.position;
        const uv = geo.attributes.uv;
        const idx = geo.index;
        const colourIndex = hasTexture ? 0 : getMaterialColour(m.material);
        const bounds = new THREE.Box3().setFromBufferAttribute(pos);
        const size = bounds.getSize(new THREE.Vector3());

        for (let i = 0; i < pos.count; i++) {
          verticesXml += `<vertex x="${pos.getX(i).toFixed(4)}" y="${pos.getY(i).toFixed(4)}" z="${pos.getZ(i).toFixed(4)}" />\n`;
          if (hasTexture) {
            // Preserve existing UVs.  Geometry without UVs receives a stable
            // planar fallback so its bundled texture remains usable on reload.
            const u = uv ? uv.getX(i) : (pos.getX(i) - bounds.min.x) / (size.x || 1);
            const v = uv ? uv.getY(i) : (pos.getY(i) - bounds.min.y) / (size.y || 1);
            texCoordsXml += `<m:tex2coord u="${u.toFixed(6)}" v="${v.toFixed(6)}" />\n`;
          }
        }

        const triangle = (a, b, c) => {
          if (hasTexture) {
            trianglesXml += `<triangle v1="${vertOffset + a}" v2="${vertOffset + b}" v3="${vertOffset + c}" pid="2" p1="${texCoordOffset + a}" p2="${texCoordOffset + b}" p3="${texCoordOffset + c}" />\n`;
          } else {
            trianglesXml += `<triangle v1="${vertOffset + a}" v2="${vertOffset + b}" v3="${vertOffset + c}" pid="1" p1="${colourIndex}" />\n`;
          }
        };

        if (idx) {
          for (let i = 0; i < idx.count; i += 3) {
            triangle(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
          }
        } else {
          for (let i = 0; i < pos.count; i += 3) {
            triangle(i, i + 1, i + 2);
          }
        }

        vertOffset += pos.count;
        texCoordOffset += pos.count;
      });

      const resourcesXml = hasTexture
        ? `<m:texture2d id="1" path="/3D/Textures/texture.png" contenttype="image/png" tilestyleu="wrap" tilestylev="wrap" filter="auto" />
    <m:texture2dgroup id="2" texid="1">
${texCoordsXml}    </m:texture2dgroup>`
        : `<basematerials id="1">
${materialColours.map((colour) => `      <base name="Material" displaycolor="${colour}" />`).join("\n")}
    </basematerials>`;

      const modelXml = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02"${hasTexture ? ' requiredextensions="m"' : ""}>
  <metadata name="Title">Evolusi 3D Pattern Model</metadata>
  <resources>
    ${resourcesXml}
    <object id="1" type="model">
      <mesh>
        <vertices>
${verticesXml}        </vertices>
        <triangles>
${trianglesXml}        </triangles>
      </mesh>
    </object>
  </resources>
  <build>
    <item objectid="1" />
  </build>
</model>`;

      const contentTypesXml = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
  <Default Extension="png" ContentType="image/png"/>
</Types>`;

      const relsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
</Relationships>`;

      const zipFiles = {
        "[Content_Types].xml": fflate.strToU8(contentTypesXml),
        "_rels/.rels": fflate.strToU8(relsXml),
        "3D/3dmodel.model": fflate.strToU8(modelXml),
      };
      if (hasTexture) {
        zipFiles["3D/Textures/texture.png"] = texturePng;
        zipFiles["3D/_rels/3dmodel.model.rels"] = fflate.strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/Textures/texture.png" Id="texture0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dtexture" />
</Relationships>`);
      }

      const zipped = fflate.zipSync(zipFiles);
      const blob = new Blob([zipped], {
        type: "application/vnd.ms-package.3dmanufacturing-3dmodel+xml",
      });

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${currentFileName}_pattern.3mf`;
      link.click();
      URL.revokeObjectURL(link.href);

      showToast(
        "success",
        "Export Sukses",
        `File 3MF ${link.download} siap digunakan di slicer 3D printer!`,
      );
    }

    on(btnExport3mf, "click", () => {
      export3MF().catch((err) => {
        console.error("3MF export error:", err);
        showToast(
          "error",
          "Export 3MF",
          (err && err.message) || "Gagal membuat paket 3MF.",
          7000,
        );
      });
    });

    function createExportBakedPatternTexture(repeatU, repeatV) {
      const source = activeTexture && activeTexture.image;
      if (!source) return null;

      // Store the visible transform in the bitmap. This survives importers
      // that ignore repeat, offset, and rotation metadata in a GLB.
      const size = Math.min(Math.max(source.width || 1024, source.height || 1024, 1024), 2048);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const context = canvas.getContext("2d");
      const tileWidth = size / Math.max(repeatU, 1e-4);
      const tileHeight = size / Math.max(repeatV, 1e-4);
      const offsetU = readNum(numOffsetU, 0) * tileWidth;
      const offsetV = readNum(numOffsetV, 0) * tileHeight;

      context.save();
      context.translate(size / 2, size / 2);
      context.rotate((readNum(numRotation, 0) * Math.PI) / 180);
      context.translate(-size / 2, -size / 2);
      for (let x = -size * 2 - offsetU; x < size * 3; x += tileWidth) {
        for (let y = -size * 2 - offsetV; y < size * 3; y += tileHeight) {
          context.drawImage(source, x, y, tileWidth, tileHeight);
        }
      }
      context.restore();

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.encoding = THREE.sRGBEncoding;
      texture.needsUpdate = true;
      return texture;
    }

    function bakePatternMaterialsForExport(exportGroup) {
      if (!activeMapImage || !exportGroup) return;

      const maxDim = Math.max(modelBounds.size.x, modelBounds.size.y, modelBounds.size.z, 1e-4);
      const repeatU = maxDim / Math.max(readNum(numScaleU, 25), 1e-4);
      const repeatV = maxDim / Math.max(readNum(numScaleV, 25), 1e-4);

      exportGroup.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const convert = (material) => {
          if (!material || !material.isShaderMaterial) return material;
          const texture = createExportBakedPatternTexture(repeatU, repeatV) || new THREE.Texture(activeMapImage);
          // The transform is baked above, so no importer-specific texture
          // transform extension is needed when this GLB is opened again.
          texture.wrapS = THREE.ClampToEdgeWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;
          texture.repeat.set(1, 1);
          texture.offset.set(0, 0);
          texture.rotation = 0;
          texture.center.set(0.5, 0.5);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.encoding = THREE.sRGBEncoding;
          texture.needsUpdate = true;
          return new THREE.MeshStandardMaterial({
            color: 0x3a88e9,
            map: texture,
            roughness: 0.65,
            metalness: 0.05,
            side: THREE.DoubleSide,
          });
        };
        const hasPatternMaterial = Array.isArray(child.material)
          ? child.material.some((material) => material && material.isShaderMaterial)
          : child.material.isShaderMaterial;
        if (hasPatternMaterial && child.geometry && !child.geometry.attributes.uv) {
          // OBJ files without UVs previously exported a blue material with no
          // visible image. Supply a predictable planar UV fallback for export.
          const geometry = child.geometry.clone();
          geometry.computeBoundingBox();
          const box = geometry.boundingBox;
          const width = Math.max(box.max.x - box.min.x, 1e-6);
          const height = Math.max(box.max.z - box.min.z, 1e-6);
          const position = geometry.attributes.position;
          const uv = new Float32Array(position.count * 2);
          for (let index = 0; index < position.count; index += 1) {
            uv[index * 2] = (position.getX(index) - box.min.x) / width;
            uv[index * 2 + 1] = (position.getZ(index) - box.min.z) / height;
          }
          geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
          child.geometry = geometry;
        }
        child.material = Array.isArray(child.material)
          ? child.material.map(convert)
          : convert(child.material);
      });
    }

    function removeUnavailableTextureMapsForGLB(exportGroup) {
      let omittedMaps = 0;
      if (!exportGroup) return omittedMaps;

      exportGroup.traverse((child) => {
        if (!child.isMesh || !child.material) return;

        const sanitize = (material) => {
          if (!material) return material;
          // Object3D.clone() shares materials with the viewport scene. Clone
          // first so removing an unavailable MTL image only affects export.
          const safeMaterial = material.clone();
          ["map", "alphaMap", "aoMap", "bumpMap", "displacementMap", "emissiveMap", "metalnessMap", "normalMap", "roughnessMap"].forEach((key) => {
            if (safeMaterial[key] && !safeMaterial[key].image) {
              safeMaterial[key] = null;
              omittedMaps += 1;
            }
          });
          return safeMaterial;
        };

        child.material = Array.isArray(child.material)
          ? child.material.map(sanitize)
          : sanitize(child.material);
      });

      return omittedMaps;
    }

    function exportGLB() {
  if (!currentGroup) {
    showToast(
      "warning",
      "Export GLB",
      "Tidak ada model untuk diekspor.",
      3000
    );
    return;
  }

  if (typeof THREE.GLTFExporter === "undefined") {
    showToast(
      "error",
      "Export GLB",
      "GLTFExporter belum tersedia.",
      5000
    );
    return;
  }

  showToast(
    "info",
    "Export GLB",
    "Mengekspor model ke format GLB...",
    2000
  );

  const exportScene = new THREE.Scene();
  const exportGroup = currentGroup.clone(true);
  const omittedTextureMaps = removeUnavailableTextureMapsForGLB(exportGroup);
  // ShaderMaterial cannot run in Blender. Convert the active Pattern Studio
  // pattern into a standard UV texture material before exporting the GLB.
  bakePatternMaterialsForExport(exportGroup);

  if (omittedTextureMaps > 0) {
    showToast(
      "warning",
      "Texture MTL Tidak Ditemukan",
      `${omittedTextureMaps} referensi texture tanpa file gambar dilewati. Warna/material MTL tetap diekspor ke GLB.`,
      5000,
    );
  }

  // Center model
  const box = new THREE.Box3().setFromObject(exportGroup);
  const center = new THREE.Vector3();
  box.getCenter(center);
  exportGroup.position.sub(center);

  exportScene.add(exportGroup);

  const exporter = new THREE.GLTFExporter();

  const options = {
    binary: true,
    embedImages: true,
    onlyVisible: true,
    maxTextureSize: 4096
  };

  try {
    exporter.parse(
  exportScene,
  function (result) {
    console.log("GLTFExporter result:", result);
    console.log("Is ArrayBuffer:", result instanceof ArrayBuffer);
    console.log("Result constructor:", result?.constructor?.name);

    if (!(result instanceof ArrayBuffer)) {
      showToast(
        "error",
        "Export Error",
        "GLTFExporter mengembalikan GLTF JSON, bukan GLB binary.",
        5000
      );
      return;
    }

    const blob = new Blob(
      [result],
      { type: "model/gltf-binary" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${currentFileName}_pattern.glb`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    showToast(
      "success",
      "Export Sukses",
      `File GLB <strong>${link.download}</strong> berhasil diunduh.`,
      3000
    );
  },
      options,
      function (error) {
        console.error("GLB export error:", error);
        setLoading(false);
        showToast(
          "error",
          "Export GLB Gagal",
          (error && error.message) || "Tidak dapat membuat file GLB. Pastikan model dan texture sudah termuat.",
          7000,
        );
      },
    );
  } catch (error) {
    console.error("GLB export startup error:", error);
    showToast(
      "error",
      "Export GLB Gagal",
      (error && error.message) || "Tidak dapat memulai ekspor GLB.",
      7000,
    );
  }

  // JANGAN dispose exportGroup di sini.
  // GLTFExporter masih mungkin menggunakan geometry,
  // material, dan texture secara asynchronous.
}

    on(btnExportGlb, "click", exportGLB);

    on(window, "resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }

    function initApp() {
      applyLanguage(currentLang);
      initPresetGrid();

      const defaultPreset =
        PRESET_TEXTURES.find((p) => p.id === "hexagons") || PRESET_TEXTURES[0];
      loadPresetTexture(defaultPreset);

      initOcct().catch((e) =>
        console.info("WASM engine prewarm:", (e && e.message) || e),
      );

      animate();
      showToast(
        "success",
        "Aplikasi Siap",
        'Silakan buka file 3D Anda atau klik tombol "Muat Contoh" di menu Buka File.',
        4000,
      );
    }

    initApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTextureStudio);
  } else {
    bootTextureStudio();
  }
})();
