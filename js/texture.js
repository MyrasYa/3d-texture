/* EVO Texture Studio + EVO Shell UI */
(function () {
  "use strict";

  console.log('[Texture Studio] Script loaded');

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

      loadSampleText: "Muat Contoh CAD (sample_evolusi.zip)",
      loadSampleStlText: "Muat Contoh STL (sample_logo_evolusi.stl)",
      openSkpText: "Buka File SKP (OpenSKP / SketchUp)",

      panelFileTitle: "Buka File 3D Lokal",
      dropText: "Drag & Drop File 3D ke Sini",
      dropSub: "atau klik untuk memilih dari komputer",

      demoTitle: "File Contoh Cepat",
      sampleCad: "Muat Contoh CAD (sample_evolusi.zip)",
      sampleStl: "Muat Contoh STL (sample_logo_evolusi.stl)",

      // =========================
      // SECURITY
      // =========================
      securityTitle: "Jaminan Keamanan Data",

      disclaimer:
        "File STP, STEP, STL, OBJ/MTL, dan SKP diproses penuh secara lokal di browser Anda. Tidak ada data yang di-unggah ke server.",

      securityDesc:
        "File STP, STEP, STL, OBJ, SKP, 3MF, GLB, dan ZIP diproses 100% lokal di browser Anda. Tidak ada data 3D yang dikirim ke server.",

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
      transform: "// TRANSFORMASI MODEL",

      transformModel: "Transform Model",

      autoOrient: "Auto Orient",
      autoOrientDesc: "Analisis orientasi model dan putar otomatis menghadap kamera",

      lockUv: "Lock U-V",

      scaleU: "Ukuran U (mm)",
      scaleV: "Ukuran V (mm)",

      offsetU: "Offset U",
      offsetV: "Offset V",

      rotation: "Rotasi Model (°)",

      // =========================
      // 3D SCAN MODE  
      // =========================
      scanMode: "Mode 3D Scan (Optimal untuk model hasil scan wajah/organik)",
      scanModeDesc: "Mengoptimalkan texture mapping dan warna untuk model hasil 3D scanning. Gunakan untuk wajah, tubuh, atau objek organik yang sudah memiliki tekstur.",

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

      loadSampleText: "Load CAD Sample (sample_evolusi.zip)",
      loadSampleStlText: "Load STL Sample (sample_logo_evolusi.stl)",
      openSkpText: "Open SKP File (OpenSKP / SketchUp)",

      panelFileTitle: "Open Local 3D File",
      dropText: "Drag & Drop 3D File Here",
      dropSub: "or click to browse from computer",

      demoTitle: "Quick Demo Samples",
      sampleCad: "Load CAD Sample (sample_evolusi.zip)",
      sampleStl: "Load STL Sample (sample_logo_evolusi.stl)",

      // =========================
      // SECURITY
      // =========================
      securityTitle: "Data Security Guarantee",

      disclaimer:
        "STP, STEP, STL, OBJ/MTL, and SKP files are processed completely locally in your browser. No data is uploaded to server.",

      securityDesc:
        "STP, STEP, STL, OBJ, SKP, 3MF, GLB, and ZIP files are processed 100% locally in your browser. No 3D data is ever sent to any server.",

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
      transform: "// MODEL TRANSFORM",

      transformModel: "Transform Model",

      autoOrient: "Auto Orient",
      autoOrientDesc: "Analyze model orientation and auto-rotate to face camera",

      lockUv: "Lock U-V",

      scaleU: "Size U (mm)",
      scaleV: "Size V (mm)",

      offsetU: "Offset U",
      offsetV: "Offset V",

      rotation: "Model Rotation (°)",

      // =========================
      // 3D SCAN MODE
      // =========================
      scanMode: "3D Scan Mode (Optimized for scanned face/organic models)",
      scanModeDesc: "Optimizes texture mapping and colors for 3D scanned models. Use for faces, bodies, or organic objects with existing textures.",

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

  // Dipakai untuk nilai dari luar aplikasi (nama file, isi OBJ/MTL,
  // pesan error) sebelum dimasukkan ke string HTML. Markup sengaja
  // tidak di-escape, hanya value-nya saja.
  const escapeHtml = (value) => {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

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
    text("lbl-auto-orient", t.autoOrient);
    text("lbl-auto-orient-desc", t.autoOrientDesc);
    text("lbl-lock-uv", t.lockUv);
    text("lbl-scale-u", t.scaleU);
    text("lbl-scale-v", t.scaleV);
    text("lbl-rotation", t.rotation);
    text("lbl-sec-scan-mode", "// MODE 3D SCAN (WAJAH/ORGANIK)");
    text("lbl-scan-mode", t.scanMode);
    text("lbl-scan-mode-desc", t.scanModeDesc);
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

      loadVersionHistoryFromAPI(versionDropdown, versionToggleBtn);
    }
  }

  async function loadVersionHistoryFromAPI(dropdown, btn) {
    try {
      const response = await fetch("./api/version-history.php");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (!data.success || !data.versions) return;

      const versions = data.versions;
      const currentVersion = versions.find(v => v.is_current);

      if (currentVersion && btn) {
        const versionSpan = btn.querySelector("span:first-child");
        if (versionSpan) versionSpan.textContent = `v${currentVersion.version}`;
      }

      dropdown.innerHTML = "";

      versions.forEach(v => {
        const item = document.createElement("div");
        item.className = "version-item" + (v.is_current ? " current" : "");

        if (v.path && !v.is_current) {
          item.style.cursor = "pointer";
          item.onclick = () => openVersion(v.path);
        } else {
          item.style.cursor = "default";
        }

        const numberDiv = document.createElement("div");
        numberDiv.className = "version-number";
        numberDiv.textContent = `v${v.version}${v.is_current ? " (Current)" : ""}`;

        const titleDiv = document.createElement("div");
        titleDiv.className = "version-title";
        titleDiv.textContent = v.title || "";

        const descDiv = document.createElement("div");
        descDiv.className = "version-desc";
        descDiv.textContent = v.description || "";

        item.appendChild(numberDiv);
        item.appendChild(titleDiv);
        item.appendChild(descDiv);
        dropdown.appendChild(item);
      });

      console.log("[Version History] Loaded", versions.length, "versions from API");
    } catch (error) {
      console.warn("[Version History] Failed to load from API:", error.message);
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
    // RENDERER - EXTREME PROFESSIONAL SETUP
    // =========================
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      precision: "highp",                    // Presisi shader tertinggi
      alpha: true,                           // Support transparency
      premultipliedAlpha: false,             // Better color accuracy
      preserveDrawingBuffer: true,           // For screenshots
      logarithmicDepthBuffer: false          // Disabled for better performance on most models
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x for performance
    
    // CRITICAL: Set output color space for proper texture colors.
    // This build of three.js (r128) only knows outputEncoding; assigning the
    // newer outputColorSpace name silently did nothing, so textured models
    // rendered darker here than in the Main Viewer and in Blender.
    if (
      typeof THREE.SRGBColorSpace !== "undefined" &&
      "outputColorSpace" in renderer
    ) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    
    // Tone mapping for realistic lighting (ACES Filmic = industry standard)
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    
    // Enable shadows for realism
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Soft shadows
    
    // Physical correct lighting
    renderer.useLegacyLights = false; // Use physical lights
    
    container.appendChild(renderer.domElement);
    
    console.log('[Renderer] Extreme professional setup initialized');
    console.log('[Renderer] Color space:', renderer.outputEncoding !== undefined ? renderer.outputEncoding : renderer.outputColorSpace);
    console.log('[Renderer] Tone mapping:', renderer.toneMapping);

    // =========================
    // ORBIT CONTROLS
    // =========================
    const controls = new THREE.OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = true;
    
    // Natural rotation direction settings
    controls.rotateSpeed = 1.0; // Normal rotation speed
    controls.zoomSpeed = 1.0; // Normal zoom speed
    controls.panSpeed = 1.0; // Normal pan speed
    
    // Ensure natural direction (no inversion)
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    
    // Min/max zoom limits
    controls.minDistance = 0.1;
    controls.maxDistance = 10000;
    
    // Min/max polar angle (vertical rotation limits)
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;

    // =========================
    // LIGHTING - EVO THEME YELLOW/CYAN SETUP
    // =========================
    // Ambient light untuk base illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Main directional light dengan cyan accent (EVO theme)
    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.5); // Cyan key light
    dirLight1.position.set(300, 400, 200);
    dirLight1.castShadow = true;
    
    // High-res shadow map for quality
    dirLight1.shadow.mapSize.width = 2048;
    dirLight1.shadow.mapSize.height = 2048;
    dirLight1.shadow.camera.near = 0.5;
    dirLight1.shadow.camera.far = 2000;
    dirLight1.shadow.bias = -0.0001;
    
    scene.add(dirLight1);

    // Fill light dengan yellow accent (EVO theme)
    const dirLight2 = new THREE.DirectionalLight(0xfbc861, 0.8); // Yellow fill light
    dirLight2.position.set(-200, 100, -300);
    scene.add(dirLight2);
    
    // Rim light untuk depth dengan cyan
    const rimLight = new THREE.DirectionalLight(0x00dce6, 0.6); // Cyan rim light
    rimLight.position.set(0, 200, -300);
    scene.add(rimLight);
    
    // Hemisphere light untuk natural sky/ground lighting
    const hemiLight = new THREE.HemisphereLight(0xddeeff, 0x0f0e0d, 0.3);
    scene.add(hemiLight);
    
    console.log('[Lighting] Ultra realistic 4-point lighting setup complete');

    let gridHelper = new THREE.GridHelper(500, 50, 0xfbc861, 0x22222a);
    gridHelper.position.y = 0;
    // GridHelper not added to scene in Texture Studio (removed per PRD)

    // Initialize touch marker (declare before calling initTouchMarker)
    let touchMarker = null;
    let touchMarkerParent = null;
    let pointer = new THREE.Vector3();
    
    // Initialize new interaction systems
    initTouchMarker();
    setupRotationControls();
    setupDesktopControls();
    
    // Setup touch event listeners
    renderer.domElement.addEventListener('touchstart', handleTouchStart, { passive: false });
    renderer.domElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', handleTouchEnd, { passive: false });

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
    // Texture the custom-image workflow currently binds to the OBJ materials.
    let objAppliedTexture = null;
    let objPatternActive = false;
    let preserveImportedMaterials = false;
    let originalObjMaterials = new Map(); // Legacy cache retained for compatibility.
    // A pristine copy of the OBJ/MTL materials. This is deliberately separate
    // from the active custom map so removing a PNG restores the MTL appearance.
    let objBaseMaterials = new Map();
    // Files of the active OBJ import session. Every MTL texture reference
    // (map_Kd) is resolved against this list.
    let objAssetFiles = [];
    // Blob URLs handed to MTLLoader for the active model. They must stay alive
    // while the model is displayed and are revoked when the session is replaced.
    let activeObjTextureUrls = [];
    // Normalized map_Kd references of the active MTL, used to tell a native
    // scanner texture apart from a custom texture the user selected.
    let nativeObjTextureKeys = [];
    // Above this triangle count the edge overlay is skipped so the viewer stays
    // responsive; matches the Main Viewer limit.
    const OBJ_EDGE_TRIANGLE_LIMIT = 300000;

    const modelBounds = {
      min: new THREE.Vector3(),
      max: new THREE.Vector3(),
      size: new THREE.Vector3(50, 50, 50),
      center: new THREE.Vector3(),
    };

    // Auto-center and auto-orient model using bounding box
    function autoCenterModel() {
      if (!currentGroup) return;
      
      currentGroup.updateMatrixWorld(true);
      
      const box = new THREE.Box3().setFromObject(currentGroup);
      const center = new THREE.Vector3();
      box.getCenter(center);
      
      // Pindahkan ke ORIGIN MUTLAK (0,0,0)
      currentGroup.position.sub(center);
      
      // Update bounds setelah reposition
      const newBox = new THREE.Box3().setFromObject(currentGroup);
      newBox.getSize(modelBounds.size);
      newBox.getCenter(modelBounds.center);
      modelBounds.min.copy(newBox.min);
      modelBounds.max.copy(newBox.max);
      
      console.log('[Auto-Center] Model centered to origin (0,0,0)');
      console.log('[Auto-Center] Final position:', currentGroup.position);
      showToast("success", "Model Di-Center", "Model otomatis di-center ke origin (0,0,0).", 2000);
    }

    // ==========================================
    // TOUCH GESTURE SYSTEM (MOBILE/TABLET)
    // ==========================================
    let touchMode = "idle"; // idle, tap, pan, orbit, pinch
    let touchStartDistance = 0;
    let touchStartCenter = { x: 0, y: 0 };
    let touchStartTime = 0;
    let touchStartPositions = [];
    const TAP_THRESHOLD = 10; // pixels
    const TAP_TIME_THRESHOLD = 300; // ms

    function updateInteractionIndicator(mode) {
      const panEl = document.getElementById('indicator-pan');
      const rotateEl = document.getElementById('indicator-rotate');
      if (!panEl || !rotateEl) return;

      if (mode === 'pan' || mode === 'tap') {
        panEl.classList.add('visible');
        rotateEl.classList.remove('visible');
      } else if (mode === 'orbit' || mode === 'pinch') {
        panEl.classList.remove('visible');
        rotateEl.classList.add('visible');
      } else {
        panEl.classList.remove('visible');
        rotateEl.classList.remove('visible');
      }
    }

    function initTouchMarker() {
      // Use existing touchMarker from global scope
      if (!touchMarker) {
        const markerGeo = new THREE.SphereGeometry(0.5, 32, 32);
        const markerMat = new THREE.MeshBasicMaterial({ 
          color: 0xff0000, 
          depthTest: false,
          transparent: true,
          opacity: 0.9
        });
        touchMarker = new THREE.Mesh(markerGeo, markerMat);
        touchMarker.visible = false;
        touchMarker.renderOrder = 10;
        scene.add(touchMarker);
        
        console.log('[Touch System] Touch marker initialized');
      }
    }

    function getTouchDistance(touch1, touch2) {
      return Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
    }

    function getTouchCenter(touches) {
      let x = 0, y = 0;
      touches.forEach(t => {
        x += t.clientX;
        y += t.clientY;
      });
      return { x: x / touches.length, y: y / touches.length };
    }

    function handleTouchStart(event) {
      event.preventDefault();
      
      const touches = event.touches;
      const touchCount = touches.length;
      
      touchStartTime = Date.now();
      touchStartPositions = Array.from(touches).map(t => ({ x: t.clientX, y: t.clientY }));
      
      if (touchCount === 1) {
        touchMode = "tap";
        console.log('[Touch System] 1 finger - tap mode');
        updateInteractionIndicator('tap');
        
        // Show marker at touch position
        showTouchMarker(touches[0]);
      } else if (touchCount === 2) {
        touchMode = "orbit";
        touchStartDistance = getTouchDistance(touches[0], touches[1]);
        touchStartCenter = getTouchCenter(touches);
        console.log('[Touch System] 2 fingers - orbit mode');
        updateInteractionIndicator('orbit');
        
        // Show marker at center of two fingers
        const centerTouch = {
          clientX: touchStartCenter.x,
          clientY: touchStartCenter.y
        };
        showTouchMarker(centerTouch);
      } else {
        touchMode = "idle";
        updateInteractionIndicator('idle');
      }
    }

    function handleTouchMove(event) {
      event.preventDefault();
      
      const touches = event.touches;
      const touchCount = touches.length;
      
      if (touchCount === 1) {
        // 1 finger - Check if it's still a tap or became pan
        const currentPos = { x: touches[0].clientX, y: touches[0].clientY };
        const distance = Math.hypot(
          currentPos.x - touchStartPositions[0].x,
          currentPos.y - touchStartPositions[0].y
        );
        
        if (distance > TAP_THRESHOLD) {
          touchMode = "pan";
          console.log('[Touch System] 1 finger - pan mode');
          updateInteractionIndicator('pan');
          
          // Implement pan logic
          const deltaX = currentPos.x - touchStartPositions[0].x;
          const deltaY = currentPos.y - touchStartPositions[0].y;
          
          // Pan the model (move position)
          const panSpeed = 0.01;
          currentGroup.position.x -= deltaX * panSpeed;
          currentGroup.position.y += deltaY * panSpeed;
          
          // Update controls target
          controls.target.copy(currentGroup.position);
          controls.update();
          
          touchStartPositions[0] = currentPos;
        }
      } else if (touchCount === 2) {
        // 2 fingers - Check if orbit or pinch
        const currentDistance = getTouchDistance(touches[0], touches[1]);
        const currentCenter = getTouchCenter(touches);
        
        const distanceDelta = currentDistance - touchStartDistance;
        
        if (Math.abs(distanceDelta) > 5) {
          // Pinch - zoom
          touchMode = "pinch";
          console.log('[Touch System] 2 fingers - pinch mode');
          updateInteractionIndicator('pinch');
          
          const zoomSpeed = 0.002;
          const zoomFactor = 1 + distanceDelta * zoomSpeed;
          
          // Zoom in/out
          const vector = new THREE.Vector3();
          camera.getWorldDirection(vector);
          camera.position.addScaledVector(vector, distanceDelta * zoomSpeed);
          controls.update();
          
          touchStartDistance = currentDistance;
        } else {
          // Orbit - rotate
          touchMode = "orbit";
          console.log('[Touch System] 2 fingers - orbit mode');
          updateInteractionIndicator('orbit');
          
          const deltaX = currentCenter.x - touchStartCenter.x;
          const deltaY = currentCenter.y - touchStartCenter.y;
          
          // Rotate around target
          const rotateSpeed = 0.005;
          
          // Horizontal drag = Y rotation
          currentGroup.rotation.y += deltaX * rotateSpeed;
          
          // Vertical drag = X rotation (with limits)
          currentGroup.rotation.x += deltaY * rotateSpeed;
          
          touchStartCenter = currentCenter;
        }
      }
    }

    function handleTouchEnd(event) {
      event.preventDefault();
      
      const touchDuration = Date.now() - touchStartTime;
      
      if (touchMode === "tap" && touchDuration < TAP_TIME_THRESHOLD) {
        // It was a tap - keep marker visible
        console.log('[Touch System] Tap detected - marker stays visible');
      }
      
      // Hide marker when touch ends
      if (touchMarker) {
        touchMarker.visible = false;
      }
      
      touchMode = "idle";
      updateInteractionIndicator('idle');
      console.log('[Touch System] Touch ended - idle mode, marker hidden');
    }

    function showTouchMarker(touch) {
      if (!currentGroup || !touchMarker) return;
      
      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((touch.clientX - rect.left) / rect.width) * 2 - 1,
        -((touch.clientY - rect.top) / rect.height) * 2 + 1
      );
      
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(currentGroup.children, true);
      
      if (intersects.length > 0) {
        const point = intersects[0].point;
        touchMarker.position.copy(point);
        touchMarker.visible = true;
        
        console.log('[Touch System] Marker placed at:', point);
        
        // Update marker info if visible
        const markerInfo = document.getElementById('touch-marker-info');
        const markerPos = document.getElementById('marker-pos');
        if (markerInfo && markerPos) {
          markerInfo.style.display = 'block';
          markerPos.textContent = `(${point.x.toFixed(2)}, ${point.y.toFixed(2)}, ${point.z.toFixed(2)})`;
        }
      }
    }

    // ==========================================
    // ROTATION CONTROL SYSTEM
    // ==========================================
    let rotationValues = { x: 0, y: 0, z: 0 };
    let axisHelper = null;
    let axisVisible = false;

    function setupRotationControls() {
      const xSlider = document.getElementById('rotation-x-slider');
      const ySlider = document.getElementById('rotation-y-slider');
      const zSlider = document.getElementById('rotation-z-slider');
      const xValue = document.getElementById('rotation-x-value');
      const yValue = document.getElementById('rotation-y-value');
      const zValue = document.getElementById('rotation-z-value');

      let sliderAdjusting = false;

      function onSliderStart() {
        sliderAdjusting = true;
        controls.enabled = false;
      }

      function onSliderEnd() {
        sliderAdjusting = false;
        controls.enabled = true;
      }

      function applySliderRotation() {
        if (currentGroup) {
          currentGroup.rotation.x = (rotationValues.x * Math.PI) / 180;
          currentGroup.rotation.y = (rotationValues.y * Math.PI) / 180;
          currentGroup.rotation.z = (rotationValues.z * Math.PI) / 180;
          currentGroup.updateMatrixWorld(true);
        }
      }

      const sliders = [xSlider, ySlider, zSlider];
      sliders.forEach((slider) => {
        if (!slider) return;
        slider.addEventListener('mousedown', onSliderStart);
        slider.addEventListener('touchstart', onSliderStart, { passive: true });
        slider.addEventListener('mouseup', onSliderEnd);
        slider.addEventListener('touchend', onSliderEnd);
      });
      document.addEventListener('mouseup', () => {
        if (sliderAdjusting) onSliderEnd();
      });
      
      if (xSlider) {
        xSlider.addEventListener('input', (e) => {
          rotationValues.x = parseFloat(e.target.value);
          applySliderRotation();
          if (xValue) xValue.textContent = `${rotationValues.x}°`;
        });
      }
      
      if (ySlider) {
        ySlider.addEventListener('input', (e) => {
          rotationValues.y = parseFloat(e.target.value);
          applySliderRotation();
          if (yValue) yValue.textContent = `${rotationValues.y}°`;
        });
      }
      
      if (zSlider) {
        zSlider.addEventListener('input', (e) => {
          rotationValues.z = parseFloat(e.target.value);
          applySliderRotation();
          if (zValue) zValue.textContent = `${rotationValues.z}°`;
        });
      }
      
      // Auto orient button
      const btnAutoOrient = document.getElementById('btn-auto-orient');
      if (btnAutoOrient) {
        btnAutoOrient.addEventListener('click', () => {
          if (currentGroup) {
            autoOrientTextureModel();
            updateRotationSliders();
            showToast("success", "Auto Orient", "Model orientasi otomatis diterapkan.", 2000);
          }
        });
      }
      
      // Reset rotation button
      const btnReset = document.getElementById('btn-reset-rotation');
      if (btnReset) {
        btnReset.addEventListener('click', () => {
          rotationValues = { x: 0, y: 0, z: 0 };
          if (currentGroup) {
            currentGroup.rotation.set(0, 0, 0);
          }
          updateRotationSliders();
          showToast("success", "Reset Rotation", "Rotasi di-reset ke 0°.", 2000);
        });
      }
      
      // Axis toggle
      const btnAxis = document.getElementById('btn-toggle-axis');
      if (btnAxis) {
        btnAxis.addEventListener('click', () => {
          toggleAxisHelper();
        });
      }
      
      // Dock toggle (mobile)
      const dockToggle = document.getElementById('dock-toggle');
      const dock = document.getElementById('rotation-control-dock');
      if (dockToggle && dock) {
        dockToggle.addEventListener('click', () => {
          dock.classList.toggle('dock-open');
        });
      }
      
      console.log('[Rotation Controls] Setup complete');
    }

    function updateRotationSliders() {
      if (!currentGroup) return;
      
      // Get current rotation in degrees
      rotationValues.x = Math.round((currentGroup.rotation.x * 180) / Math.PI);
      rotationValues.y = Math.round((currentGroup.rotation.y * 180) / Math.PI);
      rotationValues.z = Math.round((currentGroup.rotation.z * 180) / Math.PI);
      
      // Update sliders
      const xSlider = document.getElementById('rotation-x-slider');
      const ySlider = document.getElementById('rotation-y-slider');
      const zSlider = document.getElementById('rotation-z-slider');
      const xValue = document.getElementById('rotation-x-value');
      const yValue = document.getElementById('rotation-y-value');
      const zValue = document.getElementById('rotation-z-value');
      
      if (xSlider) xSlider.value = rotationValues.x;
      if (ySlider) ySlider.value = rotationValues.y;
      if (zSlider) zSlider.value = rotationValues.z;
      if (xValue) xValue.textContent = `${rotationValues.x}°`;
      if (yValue) yValue.textContent = `${rotationValues.y}°`;
      if (zValue) zValue.textContent = `${rotationValues.z}°`;
    }

    function toggleAxisHelper() {
      if (!axisHelper) {
        // Create axis helper
        axisHelper = new THREE.AxesHelper(10);
        axisHelper.visible = false;
        scene.add(axisHelper);
      }
      
      axisVisible = !axisVisible;
      axisHelper.visible = axisVisible;
      
      const btnAxis = document.getElementById('btn-toggle-axis');
      if (btnAxis) {
        btnAxis.classList.toggle('active', axisVisible);
      }
      
      console.log('[Axis Helper] Visible:', axisVisible);
    }

    // ==========================================
    // DESKTOP MOUSE CONTROLS
    // ==========================================
    function setupDesktopControls() {
      // OrbitControls already handles:
      // - Left drag = orbit
      // - Right/Middle drag = pan
      // - Wheel = zoom
      
      // Add keyboard support for fine adjustment
      document.addEventListener('keydown', (e) => {
        if (!currentGroup) return;
        
        const step = 1; // 1 degree
        
        switch(e.key) {
          case 'ArrowLeft':
            rotationValues.y -= step;
            break;
          case 'ArrowRight':
            rotationValues.y += step;
            break;
          case 'ArrowUp':
            rotationValues.x -= step;
            break;
          case 'ArrowDown':
            rotationValues.x += step;
            break;
          case 'r':
          case 'R':
            rotationValues = { x: 0, y: 0, z: 0 };
            break;
          default:
            return;
        }
        
        // Clamp values
        rotationValues.x = Math.max(-180, Math.min(180, rotationValues.x));
        rotationValues.y = Math.max(-180, Math.min(180, rotationValues.y));
        rotationValues.z = Math.max(-180, Math.min(180, rotationValues.z));
        
        // Apply rotation
        currentGroup.rotation.x = (rotationValues.x * Math.PI) / 180;
        currentGroup.rotation.y = (rotationValues.y * Math.PI) / 180;
        currentGroup.rotation.z = (rotationValues.z * Math.PI) / 180;
        
        updateRotationSliders();
      });
      
      console.log('[Desktop Controls] Setup complete');
    }



    const openfilePanel = $("openfile-panel");
    const patternPanel = $("pattern-panel");
    const btnToggleOpenfile = $("btn-toggle-openfile");
    const btnToggleUi = $("btn-toggle-ui");
    const btnCloseOpenfile = $("btn-close-openfile");
    const btnClosePattern = $("btn-close-pattern");
    const btnResetView = $("btn-reset-view");

    console.log('[Panel Toggle] Elements initialized');
    console.log('[Panel Toggle] openfilePanel:', openfilePanel);
    console.log('[Panel Toggle] patternPanel:', patternPanel);
    console.log('[Panel Toggle] btnToggleOpenfile:', btnToggleOpenfile);
    console.log('[Panel Toggle] btnToggleUi:', btnToggleUi);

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

    const chkScanMode = $("chk-scan-mode");

    const btnExportStl = $("btn-export-stl");
    const btnExport3mf = $("btn-export-3mf");
    const btnExportGlb = $("btn-export-glb");

    const chkWireframe = $("chk-wireframe");
    const chkEdges = $("chk-edges");
    const chkPerspective = $("chk-perspective");

    // Model transform controls (same design as the Main Viewer)
    const txRotationXSlider = $("tx-rotation-x-slider");
    const txRotationXValue = $("tx-rotation-x-value");
    const txRotationYSlider = $("tx-rotation-y-slider");
    const txRotationYValue = $("tx-rotation-y-value");
    const txRotationZSlider = $("tx-rotation-z-slider");
    const txRotationZValue = $("tx-rotation-z-value");
    const txFlipButtons = {
      x: $("tx-flip-x"),
      y: $("tx-flip-y"),
      z: $("tx-flip-z"),
    };
    const txResetButton = $("tx-reset-transform");
    const txAutoOrientButton = $("tx-auto-orient");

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
        } else if (/^map_kd\s+/i.test(trimmed) && currentMaterial) {
          // Strip the optional texture flags so only the file name remains.
          const value = trimmed
            .replace(/^map_kd\s+/i, "")
            .replace(/(^|\s)-(?:blendu|blendv|cc|clamp)\s+(?:on|off)(?=\s|$)/gi, " ")
            .replace(/(^|\s)-(?:texres|imfchan|type|boost)\s+\S+/gi, " ")
            .replace(/(^|\s)-mm\s+\S+\s+\S+/gi, " ")
            .replace(/(^|\s)-t\s+\S+\s+\S+(?:\s+\S+)?/gi, " ")
            .replace(/(^|\s)-[so]\s+(?:[-+]?\d*\.?\d+(?:\s+|$)){1,3}/gi, " ")
            .replace(/(^|\s)-bm\s+\S+/gi, " ")
            .replace(/\s{2,}/g, " ")
            .trim();
          if (value) textureMap[currentMaterial] = value;
        }
      }
      return textureMap;
    }

    // ---------------------------------------------------------------------
    // OBJ / MTL texture resolution.
    // An MTL references textures with plain relative paths (map_Kd face.jpg).
    // A browser page cannot read sibling files from disk, so every reference is
    // matched against the files the user selected and served through a blob
    // URL. Mirrors the proven Main Viewer implementation.
    // ---------------------------------------------------------------------
    function normalizeObjAssetKey(reference) {
      if (!reference) return "";
      let value = String(reference).trim().replace(/^["']|["']$/g, "");
      try {
        value = decodeURIComponent(value);
      } catch (_) {}
      value = value.replace(/^file:\/\//i, "").replace(/\\/g, "/");
      const segments = [];
      value.split("/").forEach((segment) => {
        if (!segment || segment === ".") return;
        if (segment === "..") segments.pop();
        else segments.push(segment);
      });
      return segments.join("/").toLowerCase();
    }

    function basenameForObjAsset(key) {
      const parts = String(key || "").split("/");
      return parts[parts.length - 1];
    }

    function getObjFileKeys(file) {
      const keys = new Set();
      const addKey = (value) => {
        const key = normalizeObjAssetKey(value);
        if (!key) return;
        keys.add(key);
        keys.add(basenameForObjAsset(key));
      };
      if (!file) return keys;
      addKey(file.name);
      if (file.webkitRelativePath) addKey(file.webkitRelativePath);
      if (file._zipPath) addKey(file._zipPath);
      return keys;
    }

    function getObjDirectory(file) {
      const key = normalizeObjAssetKey(
        file && (file.webkitRelativePath || file._zipPath || file.name),
      );
      return key.includes("/") ? key.slice(0, key.lastIndexOf("/")) : "";
    }

    function getTriangleCount(geometry) {
      if (!geometry || !geometry.attributes || !geometry.attributes.position)
        return 0;
      const count = geometry.index
        ? geometry.index.count
        : geometry.attributes.position.count;
      return Math.floor(count / 3);
    }

    function getObjUseMaterialNames(objText) {
      const names = [];
      const matcher = /^\s*usemtl\s+(.+?)\s*$/gim;
      let match;
      while ((match = matcher.exec(String(objText || ""))) !== null) {
        const name = match[1].trim();
        if (name && names.indexOf(name) === -1) names.push(name);
      }
      return names;
    }

    // Maps MTL texture references to the selected files. Lookup priority:
    // exact path, file name, then the OBJ directory + reference.
    function buildObjAssetResolver(files, objFile) {
      const fileByKey = new Map();
      const objectUrlByFile = new Map();
      const objectUrls = [];
      const unresolved = new Set();

      console.log('[Asset Resolver] Building resolver for files:', files?.length);
      console.log('[Asset Resolver] OBJ file:', objFile?.name);

      Array.from(files || []).forEach((file) => {
        // Try multiple path variants for better ZIP resolution
        const paths = [
          file.webkitRelativePath,
          file._zipPath,
          file._zipDir ? file._zipDir + '/' + file.name : null,
          file.name
        ].filter(Boolean);

        paths.forEach(path => {
          const normalized = normalizeObjAssetKey(path);
          if (normalized && !fileByKey.has(normalized)) {
            fileByKey.set(normalized, file);
            console.log('[Asset Resolver] Registered:', normalized, '->', file.name);
          }
        });

        // Also register basename-only version
        const baseName = file.name;
        if (!fileByKey.has(baseName)) {
          fileByKey.set(baseName, file);
        }

        getObjFileKeys(file).forEach((key) => {
          if (!fileByKey.has(key)) fileByKey.set(key, file);
        });
      });

      const objDirectory = getObjDirectory(objFile);
      console.log('[Asset Resolver] OBJ directory:', objDirectory);

      const resolveFile = (url) => {
        const key = normalizeObjAssetKey(url);
        if (!key) return null;
        const base = basenameForObjAsset(key);
        
        // Try multiple resolution strategies
        const candidates = [
          key,                           // Full path as-is
          base,                          // Just filename
          objDirectory + "/" + key,     // Relative to OBJ directory
          objDirectory + "/" + base,    // Filename relative to OBJ directory
          "./" + key,                    // Current directory
          "./" + base,                   // Current directory with basename
        ];

        for (const candidate of candidates) {
          const found = fileByKey.get(candidate);
          if (found) {
            console.log('[Asset Resolver] ✅ OK:', url, '->', candidate, '->', found.name);
            return found;
          }
        }
        
        console.warn('[Asset Resolver] ❌ FAILED:', url);
        console.warn('[Asset Resolver] Tried candidates:', candidates);
        console.warn('[Asset Resolver] Available keys:', [...fileByKey.keys()]);
        return null;
      };

      const manager = new THREE.LoadingManager();
      manager.setURLModifier((url) => {
        if (!url || /^(blob:|data:|https?:)/i.test(url)) return url;
        const file = resolveFile(url);
        if (!file) {
          unresolved.add(url);
          console.warn('[Asset Resolver] Unresolved texture:', url);
          return url;
        }
        if (!objectUrlByFile.has(file)) {
          const objectUrl = URL.createObjectURL(file);
          objectUrlByFile.set(file, objectUrl);
          objectUrls.push(objectUrl);
          console.log('[Asset Resolver] Created blob URL for:', file.name);
        }
        return objectUrlByFile.get(file);
      });

      return { manager, objectUrls, unresolved };
    }

    function releaseObjTextureUrls(urls) {
      (urls || []).forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch (_) {}
      });
    }

    // Drops the OBJ texture session when another model type is opened. The group
    // that still holds these textures is about to be replaced, so they are
    // released directly instead of going through the live-reference check.
    function releaseObjTextureSession() {
      objTextureFileName = null;
      // Only drop the shared image reference when it came from the OBJ texture;
      // a Pattern Studio image must survive loading another model.
      if (objTextureImage && activeMapImage === objTextureImage.image) {
        activeMapImage = null;
      }
      if (objAppliedTexture && typeof objAppliedTexture.dispose === "function") {
        objAppliedTexture.dispose();
      }
      objAppliedTexture = null;
      if (objTextureImage && typeof objTextureImage.dispose === "function") {
        objTextureImage.dispose();
      }
      objTextureImage = null;
      releaseObjTextureUrls(activeObjTextureUrls);
      activeObjTextureUrls = [];
      nativeObjTextureKeys = [];
      objAssetFiles = [];
      originalObjMaterials.clear();
      objBaseMaterials.clear();
    }

    // Older MTLLoader builds treat unsupported map flags as part of the
    // filename. Remove those flags without touching -s, -o, and -bm, which this
    // bundled loader understands and applies to the UV transform.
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
          // This loader expects all three scale/offset components, while
          // several CAD exporters emit just one or two.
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
      return String(mtlText || "")
        .split(/\r?\n/)
        .map((line) => {
          const match = line.match(/^(\s*k(?:a|d|s|e)\s+)([^\s]+)\s+([^\s]+)\s+([^\s]+)(.*)$/i);
          if (!match) return line;
          const values = match.slice(2, 5).map(Number);
          // Some CAD exporters write 8-bit MTL colours. Normalize only that
          // individual declaration; normalizing the whole file would turn valid
          // 0..1 colours in other materials nearly black.
          if (!values.every(Number.isFinite) || Math.max(...values) <= 1.0001) {
            return line;
          }
          return `${match[1]}${values.map((value) => value / 255).join(" ")}${match[5]}`;
        })
        .join("\n");
    }

    function configureObjTexture(texture, isColorTexture) {
      if (!texture) return;
      // A map_Kd reference without a matching file stays without an image; it
      // is reported by the import warning and must not be marked for update.
      if (!texture.image) return;
      // Diffuse maps are authored in sRGB; r128 exposes this as `encoding`.
      if (isColorTexture) texture.encoding = THREE.sRGBEncoding;
      if (renderer && renderer.capabilities) {
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      }
      texture.needsUpdate = true;
    }

    const TEXTURE_MATERIAL_SLOTS = [
      "map",
      "emissiveMap",
      "specularMap",
      "normalMap",
      "bumpMap",
      "alphaMap",
    ];

    function materialUsesTexture(material, texture) {
      if (!material) return false;
      return TEXTURE_MATERIAL_SLOTS.some((slot) => material[slot] === texture);
    }

    function isTextureStillReferenced(texture) {
      if (!texture) return false;
      let referenced = false;

      if (currentGroup) {
        currentGroup.traverse((child) => {
          if (referenced || !child.isMesh || !child.material) return;
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];
          if (materials.some((material) => materialUsesTexture(material, texture)))
            referenced = true;
        });
      }

      if (!referenced) {
        // The pristine MTL copy keeps its own references to the native maps.
        objBaseMaterials.forEach((materials) => {
          if (referenced) return;
          if (materials.some((material) => materialUsesTexture(material, texture)))
            referenced = true;
        });
      }

      return referenced;
    }

    // A texture that is still used by another material must never be disposed.
    function disposeTextureSafely(texture) {
      if (!texture || typeof texture.dispose !== "function") return;
      if (isTextureStillReferenced(texture)) return;
      texture.dispose();
    }

    function getNativeObjTextureNames() {
      const nativeNames = new Set();
      nativeObjTextureKeys.forEach((reference) => {
        nativeNames.add(reference);
        const base = basenameForObjAsset(reference);
        if (base) nativeNames.add(base);
      });
      return nativeNames;
    }

    function isNativeObjTextureFile(file) {
      if (!file || nativeObjTextureKeys.length === 0) return false;
      const nativeNames = getNativeObjTextureNames();
      return Array.from(getObjFileKeys(file)).some((key) => nativeNames.has(key));
    }

    // Same check for a stored file name, used when a texture is re-applied after
    // a sequential MTL/map_Kd update.
    function isNativeObjTextureName(fileName) {
      if (!fileName || nativeObjTextureKeys.length === 0) return false;
      const key = normalizeObjAssetKey(fileName);
      const nativeNames = getNativeObjTextureNames();
      return nativeNames.has(key) || nativeNames.has(basenameForObjAsset(key));
    }

    function togglePanel(panel) {
      if (!panel) return;
      console.log('[Panel Toggle] Toggling panel:', panel.id);
      const isActive = panel.classList.contains("active");
      console.log('[Panel Toggle] Current active state:', isActive);
      if (openfilePanel) openfilePanel.classList.remove("active");
      if (patternPanel) patternPanel.classList.remove("active");
      if (!isActive) {
        panel.classList.add("active");
        console.log('[Panel Toggle] Panel activated:', panel.id);
      }
    }

    // Debug: check if elements exist
    console.log('[Panel Toggle] Checking elements...');
    console.log('[Panel Toggle] btnToggleOpenfile:', btnToggleOpenfile);
    console.log('[Panel Toggle] openfilePanel:', openfilePanel);
    console.log('[Panel Toggle] patternPanel:', patternPanel);

    if (btnToggleOpenfile) {
      on(btnToggleOpenfile, "click", (event) => {
        console.log('[Panel Toggle] Button clicked: btn-toggle-openfile');
        event.stopPropagation();
        togglePanel(openfilePanel);
      });
      console.log('[Panel Toggle] Event listener attached to btn-toggle-openfile');
    } else {
      console.error('[Panel Toggle] btnToggleOpenfile not found!');
    }

    if (btnToggleUi) {
      on(btnToggleUi, "click", (event) => {
        console.log('[Panel Toggle] Button clicked: btn-toggle-ui');
        event.stopPropagation();
        togglePanel(patternPanel);
      });
      console.log('[Panel Toggle] Event listener attached to btn-toggle-ui');
    } else {
      console.error('[Panel Toggle] btnToggleUi not found!');
    }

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

    /* --- RECORD UPLOAD HISTORY TO DATABASE --- */
    async function recordUploadHistory(fileName, fileSizeMB) {
      try {
        const uploadData = {
          file_name: fileName,
          file_type: String(fileName).split(".").pop().toLowerCase(),
          file_size_mb: parseFloat(fileSizeMB) || 0,
          dimensions_x_mm: modelBounds.size.x || null,
          dimensions_y_mm: modelBounds.size.y || null,
          dimensions_z_mm: modelBounds.size.z || null,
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

    getProcessedCount();

    function resetView() {
      if (!currentGroup) {
        camera.position.set(250, 200, 300);
        controls.target.set(0, 50, 0);
        controls.update();
        // Also remove touch marker
        removeTouchMarker();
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

      // Remove touch marker on view reset
      removeTouchMarker();

      showToast(
        "info",
        "View Reset",
        "Kamera dikembalikan ke posisi fokus model.",
        2000,
      );
    }

    // =========================
    // TOUCH POINT / SURFACE MARKER
    // =========================

    function createTouchMarker(parentMesh) {
      if (!currentGroup || !parentMesh) return null;

      // Remove existing marker if any
      removeTouchMarker();

      // Calculate marker size based on model bounds
      const box = new THREE.Box3().setFromObject(currentGroup);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z);
      const markerSize = maxDim * 0.015; // ~1.5% of max dimension

      // Create sphere geometry for the marker
      const geometry = new THREE.SphereGeometry(markerSize, 16, 16);
      const material = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        depthTest: true,
        depthWrite: true,
        transparent: false,
      });

      touchMarker = new THREE.Mesh(geometry, material);
      touchMarker.name = "touchMarker";
      touchMarker.renderOrder = 1; // Render on top

      // Add marker as child of the intersected mesh so it follows transformations
      parentMesh.add(touchMarker);
      touchMarkerParent = parentMesh;

      return touchMarker;
    }

    function removeTouchMarker() {
      if (touchMarker) {
        // Remove from parent (could be scene or a mesh)
        if (touchMarker.parent) {
          touchMarker.parent.remove(touchMarker);
        }
        if (touchMarker.geometry) touchMarker.geometry.dispose();
        if (touchMarker.material) touchMarker.material.dispose();
        touchMarker = null;
        touchMarkerParent = null;
      }
    }

    function updateTouchMarker(intersection) {
      if (!intersection) return;

      const parentMesh = intersection.object;
      if (!parentMesh || !parentMesh.isMesh) return;

      // Create marker if needed, attached to the intersected mesh
      if (!touchMarker) {
        createTouchMarker(parentMesh);
      } else if (touchMarkerParent !== parentMesh) {
        // Marker attached to different mesh - recreate on new mesh
        createTouchMarker(parentMesh);
      }
      if (!touchMarker) return;

      // Convert world intersection point to parent mesh's local space
      const localPoint = new THREE.Vector3().copy(intersection.point);
      parentMesh.worldToLocal(localPoint);

      // Small offset along normal in local space to prevent z-fighting
      const offset = 0.001;
      const normal = intersection.face?.normal ? intersection.face.normal.clone() : new THREE.Vector3(0, 1, 0);
      // Transform normal to local space
      parentMesh.worldToLocal(normal.add(intersection.point));
      normal.sub(localPoint).normalize();

      touchMarker.position.copy(localPoint);
      touchMarker.position.addScaledVector(normal, offset);
    }

    function getPointerCoordinates(event) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function handlePointerDown(event) {
      // Show interaction indicator based on mouse button
      // Left click (0) = orbit/rotate, Right click (2) = pan
      if (event.button === 0) {
        updateInteractionIndicator('orbit');
      } else if (event.button === 2) {
        updateInteractionIndicator('pan');
      }

      // Only handle primary pointer (left click / single touch) for raycasting
      if (event.button !== undefined && event.button !== 0) return;

      // Ignore if click is on UI elements
      const target = event.target;
      if (target !== renderer.domElement) {
        // Check if click is on any UI overlay
        const isUI = target.closest('.sidebar-panel, .app-header, .app-footer, .top-action-bar, .bottom-controls-wrap, .toast-container, .loading-overlay, .modal, .share-popover, .version-dropdown, .panel-header');
        if (isUI) return;
      }

      getPointerCoordinates(event);
      
      // Set up raycaster from camera through pointer
      raycaster.setFromCamera(pointer, camera);
      
      // Collect all meshes from currentGroup (excluding helper meshes like cad_edge)
      const meshes = [];
      if (currentGroup) {
        currentGroup.traverse((child) => {
          if (child.isMesh && child.name !== "cad_edge") {
            meshes.push(child);
          }
        });
      }

      if (meshes.length === 0) return;

      // Perform raycasting
      const intersects = raycaster.intersectObjects(meshes, true);

      if (intersects.length > 0) {
        // First intersection is the closest hit
        const intersection = intersects[0];
        updateTouchMarker(intersection);
      } else {
        // No intersection - clicked on background, optionally remove marker
        // For now, keep existing marker
      }
    }

    function handlePointerUp(event) {
      // Hide marker when pointer is released
      if (touchMarker) {
        touchMarker.visible = false;
      }
      // Hide interaction indicator
      updateInteractionIndicator('idle');
    }

    // Add pointer event listeners
    const canvas = renderer.domElement;
    if (canvas) {
      // Use pointerdown for both mouse and touch
      canvas.addEventListener('pointerdown', handlePointerDown, { passive: false });
      canvas.addEventListener('pointerup', handlePointerUp, { passive: true });
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    // Also handle touch events specifically for mobile
    if (canvas) {
      canvas.addEventListener('touchstart', (event) => {
        // Prevent touch from also triggering pointerdown twice
        // handlePointerDown will be called by pointerdown
      }, { passive: true });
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
        // The Pattern Studio shader replaces the custom texture; the base MTL
        // maps stay alive in the pristine cache.
        disposeObjAppliedTexture();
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

      console.log('[CustomTexture] File selected:', file.name, file.size, 'bytes');

      const reader = new FileReader();
      reader.onload = (evt) => {
        const img = new Image();
        img.onload = () => {
          console.log('[CustomTexture] Image loaded:', img.width, 'x', img.height);
          
          // Check if OBJ workflow is active
          if (objWorkflowActive) {
            // Apply PNG to OBJ materials using UV coordinates
            const texture = new THREE.Texture(img);
            
            // CRITICAL: Force texture properties BEFORE needsUpdate
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.encoding = THREE.sRGBEncoding;
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.generateMipmaps = true;
            texture.needsUpdate = true;

            // Store image for smoothing controls
            activeMapImage = img;

            console.log('[CustomTexture] Applying to OBJ materials...');
            applyPNGToOBJMaterials(texture, file.name, true);

            if (customSwatchImg)
              customSwatchImg.style.backgroundImage = `url('${evt.target.result}')`;
            if (customNameTxt) customNameTxt.textContent = file.name;
            if (customPreviewRow) customPreviewRow.style.display = "flex";

            $$(".preset-swatch").forEach((s) => s.classList.remove("active"));
            
            console.log('[CustomTexture] ✓ Custom texture applied successfully');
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
              `Tekstur kustom <strong>${escapeHtml(file.name)}</strong> aktif.`,
            );
          }
        };
        
        img.onerror = (e) => {
          console.error('[CustomTexture] Failed to load image:', e);
          showToast("error", "Image Error", "Gagal memuat image: " + escapeHtml(file.name), 4000);
        };
        
        img.src = evt.target.result;
      };
      
      reader.onerror = (e) => {
        console.error('[CustomTexture] Failed to read file:', e);
        showToast("error", "File Error", "Gagal membaca file: " + escapeHtml(file.name), 4000);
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
    
    on(chkScanMode, "change", () => {
      // The transform is rebuilt from scratch, so the texture has to be
      // re-applied for the new mode to take effect.
      if (objWorkflowActive) updateObjMaterialTexture();

      const scanModeEnabled = readBool(chkScanMode);

      showToast(
        "info",
        "3D Scan Mode",
        scanModeEnabled
          ? "Mode 3D Scan aktif - UV dipakai 1:1 tanpa pengulangan texture"
          : "Mode 3D Scan nonaktif - pengulangan texture mengikuti Scale U/V",
        4000,
      );
    });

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

    // --- MODEL TRANSFORM (rotation + world-axis flip) ---
    // Flips are world-space mirrors applied through the model's own bounding-box
    // centre, so the model keeps its size and stays where it is. The result is
    // decomposed back into a plain TRS (negative scale), which means geometry,
    // UVs and materials are never modified.
    let txOriginalPosition = null;
    let txOriginalRotation = null;
    let txOriginalScale = null;
    let txRotationX = 0;
    let txRotationY = 0;
    let txRotationZ = 0;
    const txFlipState = { x: false, y: false, z: false };

    // Auto Orientation state
    const textureModelRotation = {
      x: 0,
      y: 0,
      z: 0
    };

    function storeOriginalTransform() {
      if (!currentGroup) return;
      txOriginalPosition = currentGroup.position.clone();
      txOriginalRotation = currentGroup.rotation.clone();
      txOriginalScale = currentGroup.scale.clone();
    }

    function clearTxState() {
      txRotationX = 0;
      txRotationY = 0;
      txRotationZ = 0;
      txFlipState.x = false;
      txFlipState.y = false;
      txFlipState.z = false;

      // Reset auto-orientation state
      textureModelRotation.x = 0;
      textureModelRotation.y = 0;
      textureModelRotation.z = 0;

      if (txRotationXSlider) txRotationXSlider.value = "0";
      if (txRotationYSlider) txRotationYSlider.value = "0";
      if (txRotationZSlider) txRotationZSlider.value = "0";
      if (txRotationXValue) txRotationXValue.textContent = "0°";
      if (txRotationYValue) txRotationYValue.textContent = "0°";
      if (txRotationZValue) txRotationZValue.textContent = "0°";

      ["x", "y", "z"].forEach((axis) => {
        const btn = txFlipButtons[axis];
        if (btn) btn.classList.remove("active");
      });
    }

    function updateTxControlsState() {
      const enabled = currentGroup !== null;
      [
        txRotationXSlider,
        txRotationYSlider,
        txRotationZSlider,
        txFlipButtons.x,
        txFlipButtons.y,
        txFlipButtons.z,
      ].forEach((el) => {
        if (el) el.disabled = !enabled;
      });
    }

    function applyModelTransform() {
      if (!currentGroup) return;

      if (!txOriginalPosition || !txOriginalRotation || !txOriginalScale) {
        storeOriginalTransform();
      }
      if (!txOriginalPosition || !txOriginalRotation || !txOriginalScale) return;

      currentGroup.scale.copy(txOriginalScale);
      currentGroup.position.copy(txOriginalPosition);
      currentGroup.rotation.copy(txOriginalRotation);
      currentGroup.rotateX((txRotationX * Math.PI) / 180);
      currentGroup.rotateY((txRotationY * Math.PI) / 180);
      currentGroup.rotateZ((txRotationZ * Math.PI) / 180);
      currentGroup.updateMatrixWorld(true);

      const activeAxes = ["x", "y", "z"].filter((axis) => txFlipState[axis]);
      if (!activeAxes.length) {
        return;
      }

      const center = new THREE.Box3()
        .setFromObject(currentGroup)
        .getCenter(new THREE.Vector3());
      const result = new THREE.Matrix4().copy(currentGroup.matrix);

      activeAxes.forEach((axis) => {
        const mirror = new THREE.Matrix4()
          .makeTranslation(center.x, center.y, center.z)
          .multiply(
            new THREE.Matrix4().makeScale(
              axis === "x" ? -1 : 1,
              axis === "y" ? -1 : 1,
              axis === "z" ? -1 : 1,
            ),
          )
          .multiply(
            new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z),
          );
        // Premultiplied so the mirror happens in world space, not in the model's
        // own rotated frame.
        result.premultiply(mirror);
      });

      result.decompose(
        currentGroup.position,
        currentGroup.quaternion,
        currentGroup.scale,
      );
      currentGroup.updateMatrixWorld(true);
    }

    function setTxRotation(axis, degrees) {
      if (axis === "x") {
        txRotationX = degrees;
        textureModelRotation.x = degrees;
        targetRotX = (degrees * Math.PI) / 180;
        if (txRotationXValue) txRotationXValue.textContent = degrees + "°";
      } else if (axis === "y") {
        txRotationY = degrees;
        textureModelRotation.y = degrees;
        targetRotY = (degrees * Math.PI) / 180;
        if (txRotationYValue) txRotationYValue.textContent = degrees + "°";
      } else if (axis === "z") {
        txRotationZ = degrees;
        textureModelRotation.z = degrees;
        if (txRotationZValue) txRotationZValue.textContent = degrees + "°";
      }
      applyModelTransform();
    }

    // Improved rotation system based on Stitch AI approach
    let targetRotY = 0;
    let targetRotX = 0;
    let isAutoRotate = false;

    // Window bridge for external slider controls (like Stitch AI)
    window.set3DModelRotationY = function(degrees) {
      if (!currentGroup) return;
      targetRotY = (degrees * Math.PI) / 180;
      isAutoRotate = false;
      // Sync with slider
      if (txRotationYSlider) {
        txRotationYSlider.value = degrees;
        setTxRotation("y", degrees);
      }
    };

    window.set3DModelRotationX = function(degrees) {
      if (!currentGroup) return;
      targetRotX = (degrees * Math.PI) / 180;
      isAutoRotate = false;
      // Sync with slider
      if (txRotationXSlider) {
        txRotationXSlider.value = degrees;
        setTxRotation("x", degrees);
      }
    };

    window.toggle3DAutoRotate = function(enable) {
      isAutoRotate = (enable !== undefined) ? enable : !isAutoRotate;
      return isAutoRotate;
    };

    window.reset3DModelRotation = function() {
      if (!currentGroup) return;
      targetRotY = 0;
      targetRotX = 0;
      isAutoRotate = false;
      // Reset sliders
      if (txRotationYSlider) {
        txRotationYSlider.value = "0";
        setTxRotation("y", 0);
      }
      if (txRotationXSlider) {
        txRotationXSlider.value = "0";
        setTxRotation("x", 0);
      }
    };

    // Improved smooth rotation in animate loop
    const originalAnimate = animate;
    animate = function() {
      requestAnimationFrame(animate);
      
      // Smooth rotation interpolation — only during auto-rotate
      if (currentGroup && isAutoRotate) {
        targetRotY += 0.015; // Auto rotate speed
        const degY = Math.round(((targetRotY * 180) / Math.PI) % 360);
        const normalizedDeg = (degY > 180) ? degY - 360 : (degY < -180 ? degY + 360 : degY);
        if (txRotationYSlider) {
          txRotationYSlider.value = normalizedDeg;
          setTxRotation("y", normalizedDeg);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    function txFlipModel(axis) {
      if (!currentGroup) {
        showToast(
          "warning",
          "Flip " + axis.toUpperCase(),
          "Buka model terlebih dahulu.",
          3000,
        );
        return;
      }

      txFlipState[axis] = !txFlipState[axis];

      const btn = txFlipButtons[axis];
      if (btn) btn.classList.toggle("active", txFlipState[axis]);

      applyModelTransform();

      showToast(
        "success",
        "Flip " + axis.toUpperCase(),
        txFlipState[axis]
          ? `Model dicerminkan pada sumbu ${axis.toUpperCase()}.`
          : `Pencerminan sumbu ${axis.toUpperCase()} dibatalkan.`,
        2500,
      );
    }

    function resetModelTransform() {
      if (!currentGroup) {
        showToast(
          "warning",
          "Reset Transform",
          "Buka model terlebih dahulu.",
          3000,
        );
        return;
      }

      clearTxState();
      applyModelTransform();

      // Remove touch marker on transform reset
      removeTouchMarker();

      showToast(
        "info",
        "Reset Transform",
        "Rotasi dan pencerminan model dikembalikan ke posisi awal.",
        2500,
      );
    }

    // Auto Orientation for Texture Studio
    // Analyzes model geometry and rotates to face camera
    function autoOrientTextureModel() {
      if (!currentGroup) {
        console.log("[Auto-Orient] No current group to orient");
        return;
      }

      console.log("[Auto-Orient] Starting auto-orientation...");

      try {
        // Compute bounding box of the model
        const box = new THREE.Box3().setFromObject(currentGroup);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        console.log(`[Auto-Orient] Current dimensions: X=${size.x.toFixed(1)}, Y=${size.y.toFixed(1)}, Z=${size.z.toFixed(1)}`);

        // Get model dimensions
        const dims = [
          { axis: "x", len: size.x },
          { axis: "y", len: size.y },
          { axis: "z", len: size.z },
        ];

        // Sort by length (largest first)
        dims.sort((a, b) => b.len - a.len);

        // The longest dimension is the "up" direction (should align with Y)
        const upAxis = dims[0].axis;

        // The second longest dimension helps determine front/back
        const frontAxis = dims[1].axis;

        // Calculate rotation needed to align upAxis with +Y
        let rotX = 0;
        let rotY = 0;
        let rotZ = 0;

        // Camera is at +Z looking toward origin (-Z direction)
        // We want the model's "front" to face the camera (+Z direction in world)

        if (upAxis === "z") {
          // Model is lying flat (Z is up), rotate +90° around X to stand up
          rotX = Math.PI / 2;
          // Now model's front (which was +Y) faces -Y, rotate 180° around Y to face camera
          rotY = Math.PI;
          // Head is now on left side, rotate -90° around Z to bring head up
          rotZ = -Math.PI / 2;
        } else if (upAxis === "x") {
          // Model is on its side (X is up), rotate +90° around Z to stand up
          rotZ = Math.PI / 2;
          // Now facing +Y, rotate 180° around Y to face camera
          rotY = Math.PI;
        } else {
          // Y is already up (upright), just face camera
          rotY = Math.PI;
        }

        // Convert to degrees for UI
        const degX = THREE.MathUtils.radToDeg(rotX);
        const degY = THREE.MathUtils.radToDeg(rotY);
        const degZ = THREE.MathUtils.radToDeg(rotZ);

        // Apply rotation to currentGroup
        // First reset to original orientation, then apply auto-orient
        currentGroup.rotation.set(0, 0, 0);
        currentGroup.rotateX(rotX);
        currentGroup.rotateY(rotY);
        currentGroup.rotateZ(rotZ);
        currentGroup.updateMatrixWorld(true);

        // Update state
        textureModelRotation.x = degX;
        textureModelRotation.y = degY;
        textureModelRotation.z = degZ;

        // Update UI sliders
        if (txRotationXSlider) txRotationXSlider.value = Math.round(degX);
        if (txRotationYSlider) txRotationYSlider.value = Math.round(degY);
        if (txRotationZSlider) txRotationZSlider.value = Math.round(degZ);
        if (txRotationXValue) txRotationXValue.textContent = Math.round(degX) + "°";
        if (txRotationYValue) txRotationYValue.textContent = Math.round(degY) + "°";
        if (txRotationZValue) txRotationZValue.textContent = Math.round(degZ) + "°";

        // Update txRotation variables for manual control
        txRotationX = degX;
        txRotationY = degY;
        txRotationZ = degZ;

        // Update original transform reference
        storeOriginalTransform();

        showToast(
          "success",
          "Auto Orient",
          "Model diorientasikan otomatis menghadap kamera.",
          3000,
        );
      } catch (error) {
        console.error("Auto Orient error:", error);
        showToast(
          "error",
          "Auto Orient",
          "Gagal menganalisis orientasi model.",
          4000,
        );
      }
    }

    on(txRotationXSlider, "input", (e) =>
      setTxRotation("x", parseFloat(e.target.value) || 0),
    );
    on(txRotationYSlider, "input", (e) =>
      setTxRotation("y", parseFloat(e.target.value) || 0),
    );
    on(txRotationZSlider, "input", (e) =>
      setTxRotation("z", parseFloat(e.target.value) || 0),
    );

    // Disable OrbitControls while manually adjusting tx-rotation sliders
    const txSliders = [txRotationXSlider, txRotationYSlider, txRotationZSlider];
    txSliders.forEach((slider) => {
      if (!slider) return;
      slider.addEventListener('mousedown', () => { controls.enabled = false; });
      slider.addEventListener('touchstart', () => { controls.enabled = false; }, { passive: true });
      slider.addEventListener('mouseup', () => { controls.enabled = true; });
      slider.addEventListener('touchend', () => { controls.enabled = true; });
    });
    document.addEventListener('mouseup', () => {
      // Re-enable OrbitControls when mouse is released anywhere
      if (!controls.enabled) controls.enabled = true;
    });
    on(txFlipButtons.x, "click", () => txFlipModel("x"));
    on(txFlipButtons.y, "click", () => txFlipModel("y"));
    on(txFlipButtons.z, "click", () => txFlipModel("z"));
    on(txResetButton, "click", resetModelTransform);
    on(txAutoOrientButton, "click", autoOrientTextureModel);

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

      // Auto-orient models where the tallest dimension is not Y (not standing upright).
      // This applies to both CAD formats (STP/STL/IGES/3MF) and OBJ/GLB files that
      // were exported with a different coordinate system (e.g., X-up or Z-up).
      const tmpBox = new THREE.Box3().setFromObject(group);
      const tmpSize = new THREE.Vector3();
      tmpBox.getSize(tmpSize);
      const tmpCenter = new THREE.Vector3();
      tmpBox.getCenter(tmpCenter);

      const dims = [
        { axis: "x", len: tmpSize.x },
        { axis: "y", len: tmpSize.y },
        { axis: "z", len: tmpSize.z },
      ];
      dims.sort((a, b) => b.len - a.len);
      const dominant = dims[0].axis;

      console.log(`[Model Orientation] ${fileName}:`);
      console.log(`  Bounding Box: min=(${tmpBox.min.x.toFixed(1)}, ${tmpBox.min.y.toFixed(1)}, ${tmpBox.min.z.toFixed(1)}), max=(${tmpBox.max.x.toFixed(1)}, ${tmpBox.max.y.toFixed(1)}, ${tmpBox.max.z.toFixed(1)})`);
      console.log(`  Size: X=${tmpSize.x.toFixed(1)} Y=${tmpSize.y.toFixed(1)} Z=${tmpSize.z.toFixed(1)}`);
      console.log(`  Center: (${tmpCenter.x.toFixed(1)}, ${tmpCenter.y.toFixed(1)}, ${tmpCenter.z.toFixed(1)})`);
      console.log(`  Dominant axis: ${dominant} (tallest dimension)`);
      console.log(`  Current rotation: (${group.rotation.x.toFixed(3)}, ${group.rotation.y.toFixed(3)}, ${group.rotation.z.toFixed(3)})`);

      // Only rotate if the dominant axis is significantly larger than Y (20% threshold).
      // This prevents rotating models that are already roughly Y-up (like person scans with arms out).
      const yLen = tmpSize.y;
      const dominantLen = dims[0].len;
      const threshold = 1.2; // 20% larger than Y
      const needsRotation = dominant !== "y" && dominantLen > yLen * threshold;

      console.log(`  Y=${yLen.toFixed(1)}, Dominant=${dominantLen.toFixed(1)}, Threshold=${threshold}x, Needs rotation: ${needsRotation}`);

      if (needsRotation) {
        if (dominant === "z") {
          // Z-up: rotate so Z becomes Y (stands up) and Y becomes -Z (faces camera)
          console.log(`  [Auto-Orient] Z-up detected (Z=${dominantLen.toFixed(1)} > Y*${threshold}=${(yLen*threshold).toFixed(1)}) → applying rotation (π/2, π/2, -π/2)`);
          group.rotation.set(Math.PI / 2, Math.PI / 2, -Math.PI / 2);
        } else if (dominant === "x") {
          // X-up: rotate so X becomes Y (stands up). Use -90° to keep upright, not upside down.
          console.log(`  [Auto-Orient] X-up detected (X=${dominantLen.toFixed(1)} > Y*${threshold}=${(yLen*threshold).toFixed(1)}) → applying rotation.z = -π/2`);
          group.rotation.z = -Math.PI / 2;
        }
        console.log(`  [Auto-Orient] New rotation: (${group.rotation.x.toFixed(3)}, ${group.rotation.y.toFixed(3)}, ${group.rotation.z.toFixed(3)})`);
      } else {
        console.log(`  [Auto-Orient] Model is already Y-up (within ${threshold}x threshold), preserving orientation`);
      }

      // Recalculate bounds after orientation
      const orientBox = new THREE.Box3().setFromObject(group);
      const orientSize = new THREE.Vector3();
      orientBox.getSize(orientSize);
      const orientCenter = new THREE.Vector3();
      orientBox.getCenter(orientCenter);
      console.log(`  [After Orientation] Size: X=${orientSize.x.toFixed(1)} Y=${orientSize.y.toFixed(1)} Z=${orientSize.z.toFixed(1)}`);
      console.log(`  [After Orientation] Center: (${orientCenter.x.toFixed(1)}, ${orientCenter.y.toFixed(1)}, ${orientCenter.z.toFixed(1)})`);
      modelBounds.min.copy(orientBox.min);
      modelBounds.max.copy(orientBox.max);

      // Fresh model: drop any previous rotation/flip and re-enable the controls.
      clearTxState();
      storeOriginalTransform();
      updateTxControlsState();

      // Enable rotation sliders
      if (txRotationXSlider) txRotationXSlider.disabled = false;
      if (txRotationYSlider) txRotationYSlider.disabled = false;
      if (txRotationZSlider) txRotationZSlider.disabled = false;
      
      // Auto-center model to origin
      autoCenterModel();
      
      // Update rotation sliders to match current rotation
      updateRotationSliders();

      if (objWorkflowActive) captureObjBaseMaterials();

      // Calculate maxDim for default scaling
      const maxDim = Math.max(
        modelBounds.size.x,
        modelBounds.size.y,
        modelBounds.size.z,
      );

      // Remove GridHelper from Texture Studio (keep for Main Viewer)
      if (gridHelper) {
        scene.remove(gridHelper);
        gridHelper = null;
      }

      // For OBJ models, use more conservative default scaling
      // that respects existing UV coordinates better
      if (objWorkflowActive) {
        // Use smaller default values for OBJ to preserve UV mapping
        const defaultScale = 25; // 25mm scale for OBJ models
        if (rngScaleU) rngScaleU.value = defaultScale;
        if (numScaleU) numScaleU.value = defaultScale;
        if (rngScaleV) rngScaleV.value = defaultScale;
        if (numScaleV) numScaleV.value = defaultScale;
      } else {
        // For CAD models without UV, use size-based calculation
        const defaultTile = Math.max(5, Math.round(maxDim * 0.25));
        if (rngScaleU) rngScaleU.value = defaultTile;
        if (numScaleU) numScaleU.value = defaultTile;
        if (rngScaleV) rngScaleV.value = defaultTile;
        if (numScaleV) numScaleV.value = defaultTile;
      }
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

      // Auto-orientation is already handled in finalizeLoadedModel() with threshold logic.
      // Don't call autoOrientTextureModel() here as it applies unwanted additional rotation.
      // autoOrientTextureModel();

      incrementProcessedCount();
      showToast(
        "success",
        "Model Dimuat",
        `File <strong>${escapeHtml(fileName)}</strong> berhasil dibuka.`,
      );
    }

    // ZIP Processing for Texture Studio
    async function loadTextureStudioZip(zipFile) {
      setLoading(true, "MEMUAT ZIP ASSET...");

      if (typeof JSZip === "undefined") {
        throw new Error("JSZip library tidak tersedia.");
      }

      try {
        const zip = await JSZip.loadAsync(zipFile);

        // Find all relevant files in ZIP (recursive)
        const objFiles = [];
        const mtlFiles = [];
        const textureFiles = [];

        zip.forEach((relativePath, zipEntry) => {
          if (zipEntry.dir) return;

          const lowerPath = relativePath.toLowerCase();
          const fileName = relativePath.split('/').pop();

          if (lowerPath.endsWith('.obj')) {
            objFiles.push({ path: relativePath, name: fileName, entry: zipEntry });
          } else if (lowerPath.endsWith('.mtl')) {
            mtlFiles.push({ path: relativePath, name: fileName, entry: zipEntry });
          } else if (lowerPath.endsWith('.png') || lowerPath.endsWith('.jpg') || lowerPath.endsWith('.jpeg')) {
            textureFiles.push({ path: relativePath, name: fileName, entry: zipEntry });
          }
        });

        // Validate OBJ
        if (objFiles.length === 0) {
          throw new Error("File OBJ tidak ditemukan di dalam ZIP.");
        }

        // Select OBJ (deterministic: first by path)
        objFiles.sort((a, b) => a.path.localeCompare(b.path));
        const selectedObj = objFiles[0];

        if (objFiles.length > 1) {
          showToast(
            "warning",
            "Beberapa OBJ Ditemukan",
            `ZIP berisi ${objFiles.length} file OBJ. Menggunakan: ${escapeHtml(selectedObj.name)}`,
            5000
          );
        }

        // Read OBJ content
        const objText = await selectedObj.entry.async("text");

        // Select MTL
        let mtlText = null;
        let selectedMtl = null;

        if (mtlFiles.length > 0) {
          // Try to find MTL referenced by OBJ
          const mtlRefMatch = objText.match(/mtllib\s+(\S+)/i);
          if (mtlRefMatch) {
            const referencedMtl = mtlRefMatch[1].trim();
            const normalizedRef = referencedMtl.replace(/\\/g, '/').toLowerCase();

            selectedMtl = mtlFiles.find(f =>
              f.path.toLowerCase().endsWith(normalizedRef) ||
              f.name.toLowerCase() === normalizedRef
            );
          }

          // Fallback: first MTL by path
          if (!selectedMtl) {
            mtlFiles.sort((a, b) => a.path.localeCompare(b.path));
            selectedMtl = mtlFiles[0];
          }

          if (selectedMtl) {
            mtlText = await selectedMtl.entry.async("text");

            if (mtlFiles.length > 1) {
              showToast(
                "info",
                "MTL Ditemukan",
                `Menggunakan MTL: ${escapeHtml(selectedMtl.name)}`,
                3000
              );
            }
          }
        } else {
          showToast("warning", "MTL Tidak Ditemukan", "Model akan dibuka sebagai OBJ tanpa material.", 4000);
        }

        // Create File-like objects for texture resolution
        // Use wrapper objects since webkitRelativePath is read-only on File
        const assetFiles = [];

        // Add all texture files as blob URLs with proper path resolution
        for (const texFile of textureFiles) {
          const blob = await texFile.entry.async("blob");
          // Determine proper MIME type
          let mimeType = blob.type || 'image/jpeg';
          if (texFile.name.toLowerCase().endsWith('.png')) {
            mimeType = 'image/png';
          } else if (texFile.name.toLowerCase().endsWith('.jpg') || texFile.name.toLowerCase().endsWith('.jpeg')) {
            mimeType = 'image/jpeg';
          }
          
          const file = new File([blob], texFile.name, { type: mimeType });
          // Store the relative path for resolution (using custom property)
          file._zipPath = texFile.path;
          // Also store directory path for better resolution
          file._zipDir = texFile.path.substring(0, texFile.path.lastIndexOf('/'));
          assetFiles.push(file);
        }

        // Add MTL as asset file if exists
        if (selectedMtl) {
          const mtlBlob = await selectedMtl.entry.async("blob");
          const mtlFile = new File([mtlBlob], selectedMtl.name, { type: "text/plain" });
          mtlFile._zipPath = selectedMtl.path;
          mtlFile._zipDir = selectedMtl.path.substring(0, selectedMtl.path.lastIndexOf('/'));
          assetFiles.push(mtlFile);
        }

        // Add OBJ as asset file
        const objBlob = await selectedObj.entry.async("blob");
        const objFile = new File([objBlob], selectedObj.name, { type: "text/plain" });
        objFile._zipPath = selectedObj.path;
        objFile._zipDir = selectedObj.path.substring(0, selectedObj.path.lastIndexOf('/'));
        assetFiles.push(objFile);

        // Load OBJ with MTL and assets
        await loadOBJ(objText, mtlText, selectedObj.name, assetFiles);

        // Check for unresolved MTL texture references
        if (mtlText) {
          const textureRefs = parseMTLTextureReferences(mtlText);
          const missingTextures = [];

          for (const [materialName, textureRef] of Object.entries(textureRefs)) {
            const normalizedRef = normalizeObjAssetKey(textureRef);
            const baseName = basenameForObjAsset(normalizedRef);

            const found = textureFiles.some(tf => {
              const tfKey = normalizeObjAssetKey(tf.path);
              const tfBase = basenameForObjAsset(tfKey);
              return tfKey === normalizedRef || tfBase === baseName;
            });

            if (!found) {
              missingTextures.push(`${materialName} -> ${textureRef}`);
            }
          }

          if (missingTextures.length > 0) {
            showToast(
              "warning",
              "Tekstur MTL Tidak Ditemukan",
              `Referensi texture tidak ditemukan di ZIP: ${escapeHtml(missingTextures.slice(0, 3).join(", "))}`,
              8000
            );
          }
        }

        showToast("success", "ZIP Berhasil Dimuat", `Asset dari ${escapeHtml(zipFile.name)} siap ditampilkan.`, 3000);

      } catch (error) {
        console.error("ZIP processing error:", error);
        showToast("error", "ZIP Error", escapeHtml(error.message || "Gagal memproses file ZIP."), 7000);
        throw error;
      } finally {
        setLoading(false);
      }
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
      releaseObjTextureSession();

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
      releaseObjTextureSession();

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

    async function loadOBJ(objText, mtlText, fileName, assetFiles) {
      setLoading(true, "MEMUAT MODEL OBJ...");

      if (!THREE.OBJLoader) throw new Error("OBJLoader belum termuat.");

      if (assetFiles && assetFiles.length)
        objAssetFiles = Array.from(assetFiles);

      // A new OBJ begins a new material/texture session.
      if (objTextureImage && typeof objTextureImage.dispose === "function") {
        objTextureImage.dispose();
      }
      // Only drop the shared image reference when it came from the previous OBJ
      // texture; a Pattern Studio image must survive loading another model.
      if (objTextureImage && activeMapImage === objTextureImage.image) {
        activeMapImage = null;
      }
      disposeObjAppliedTexture();
      objTextureImage = null;
      objTextureFileName = null;
      objBaseMaterials.clear();
      releaseObjTextureUrls(activeObjTextureUrls);
      activeObjTextureUrls = [];
      nativeObjTextureKeys = [];

      let unresolvedTextures = new Set();
      let texturesReady = Promise.resolve();

      // Store OBJ content for sequential workflow
      objSourceText = objText;
      objSourceFileName = fileName;

      let materialsCreator = null;

      if (mtlText && THREE.MTLLoader) {
        try {
          const objFileRef =
            objAssetFiles.find((file) => file.name === fileName) || { name: fileName };
          // MTL texture references are resolved against the selected files;
          // the loader receives blob URLs instead of unreachable file paths.
          const assets = buildObjAssetResolver(objAssetFiles, objFileRef);

          const mtlLoader = new THREE.MTLLoader(assets.manager);
          if (mtlLoader.setMaterialOptions) {
            mtlLoader.setMaterialOptions({ side: THREE.DoubleSide });
          }

          const cleanedMtlText = normalizeMtlColorValues(
            normalizeMtlTextureDeclarations(mtlText),
          );
          materialsCreator = mtlLoader.parse(cleanedMtlText, "");
          materialsCreator.preload();

          activeObjTextureUrls = assets.objectUrls;
          unresolvedTextures = assets.unresolved;

          const textureRefs = parseMTLTextureReferences(mtlText);
          nativeObjTextureKeys = Object.values(textureRefs)
            .map((reference) => normalizeObjAssetKey(reference))
            .filter(Boolean);
          console.log('[OBJ] MTL texture references:', textureRefs);

          // Store MTL content for sequential workflow
          mtlSourceText = mtlText;
          mtlSourceFileName = fileName.replace(/\.[^/.]+$/, "") + ".mtl";

          const hasTextureDeclarations = Object.values(
            materialsCreator.materialsInfo || {},
          ).some((info) =>
            Object.keys(info).some(
              (key) => key.startsWith("map_") || key === "bump" || key === "norm",
            ),
          );
          if (hasTextureDeclarations) {
            // Native scanner textures are still downloading; wait for them so
            // the model never appears without its map_Kd textures.
            texturesReady = new Promise((resolve) => {
              let settled = false;
              const finish = () => {
                if (settled) return;
                settled = true;
                resolve();
              };
              assets.manager.onLoad = finish;
              setTimeout(finish, 15000);
            });
          }

          console.log('[OBJ] MTL materials created and preloaded');
        } catch (e) {
          console.warn("MTL parse warning:", e);
          materialsCreator = null;
        }
      }

      // Store materialsCreator for later MTL application
      objMaterialsCreator = materialsCreator;

      const objLoader = new THREE.OBJLoader();
      if (materialsCreator) objLoader.setMaterials(materialsCreator);

      const group = objLoader.parse(objText);

      await texturesReady;

      let totalTriangles = 0;
      group.traverse((child) => {
        if (child.isMesh && child.geometry)
          totalTriangles += getTriangleCount(child.geometry);
      });
      const showEdges = readBool(chkEdges);
      const edgesAllowed = totalTriangles <= OBJ_EDGE_TRIANGLE_LIMIT;
      const outlineMat = new THREE.LineBasicMaterial({ color: 0xfbc861 });

      group.traverse((child) => {
        if (child.isMesh && child.geometry) {
          // Source normals are preserved; only meshes without them get a
          // computed set.
          if (!child.geometry.attributes.normal)
            child.geometry.computeVertexNormals();

          // usemtl -> newmtl -> material -> map_Kd: every mesh keeps the
          // material (and therefore the texture) the MTL assigned to it.
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];
          materials.filter(Boolean).forEach((material) => {
            material.side = THREE.DoubleSide;
            configureObjTexture(material.map, true);
            configureObjTexture(material.emissiveMap, true);
            configureObjTexture(material.specularMap, false);
            configureObjTexture(material.normalMap, false);
            configureObjTexture(material.bumpMap, false);
            configureObjTexture(material.alphaMap, false);
            material.needsUpdate = true;
          });

          if (showEdges && edgesAllowed) {
            const edgesGeo = new THREE.EdgesGeometry(child.geometry, 30);
            const edgesObj = new THREE.LineSegments(edgesGeo, outlineMat);
            edgesObj.name = "cad_edge";
            edgesObj.visible = true;
            child.add(edgesObj);
          }
        }
      });

      if (!edgesAllowed && showEdges) {
        showToast(
          "info",
          "Garis Tepi Dinonaktifkan untuk Model Besar",
          `Model berisi ${totalTriangles.toLocaleString()} segitiga. Geometri dan UV asli tetap dipertahankan agar tekstur akurat.`,
          7000,
        );
      }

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

      if (unresolvedTextures.size) {
        showToast(
          "warning",
          "Sebagian Tekstur Tidak Ditemukan",
          `Pilih juga file tekstur berikut saat import: <strong>${escapeHtml([...unresolvedTextures].slice(0, 3).join(", "))}</strong>.`,
          8000,
        );
      }
      if (materialsCreator) {
        const missingMtlMaterials = getObjUseMaterialNames(objText).filter(
          (name) => !materialsCreator.materials[name],
        );
        if (missingMtlMaterials.length) {
          showToast(
            "warning",
            "Material MTL Tidak Cocok",
            `OBJ meminta material <strong>${escapeHtml(missingMtlMaterials.slice(0, 3).join(", "))}</strong>, tetapi nama tersebut tidak ada di MTL yang dipilih.`,
            8000,
          );
        }
      }
    }

    async function loadMTLForOBJ(mtlText, mtlFileName) {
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
        await loadOBJ(objSourceText, mtlText, objSourceFileName, objAssetFiles);
        mtlSourceFileName = mtlFileName;

        // An image the new MTL itself references was mapped per material by the
        // loader, so it must not be re-applied as a blanket override.
        if (customImage && !isNativeObjTextureName(customName)) {
          const customTexture = new THREE.Texture(customImage);
          customTexture.encoding = THREE.sRGBEncoding;
          customTexture.needsUpdate = true;
          applyPNGToOBJMaterials(customTexture, customName || "custom-texture");
        }

        showToast("success", "MTL Diterapkan", `Material dari ${escapeHtml(mtlFileName)} berhasil diterapkan.`, 2500);
      } catch (e) {
        console.error("MTL apply error:", e);
        showToast("error", "MTL Error", "Gagal menerapkan MTL: " + escapeHtml(e.message || String(e)), 4000);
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
        // Pattern Studio replaces the whole material list with a single shader,
        // so the restored shape comes from the captured materials.
        child.material = baseMaterials.length > 1 ? restored : restored[0];
      });
    }

    // Builds the texture the custom-image workflow binds to the OBJ materials.
    // Only the texture transform (repeat/offset/rotation) is changed here; the
    // UV attributes that came from the OBJ are never touched.
    function createAdjustedObjTexture(sourceImage) {
      if (!sourceImage) return null;
      const smoothing = readNum(numSmoothing, 0);
      let image = sourceImage;

      if (smoothing > 0) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.min(image.width, 4096);
        canvas.height = Math.min(image.height, 4096);
        const context = canvas.getContext("2d");
        context.filter = `blur(${smoothing}px)`;
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        image = canvas;
      }

      const adjustedTexture = new THREE.Texture(image);
      adjustedTexture.wrapS = THREE.RepeatWrapping;
      adjustedTexture.wrapT = THREE.RepeatWrapping;

      // The slider is a physical size in millimetres, so 25 mm is the neutral
      // 1:1 value. 3D Scan Mode pins the transform to exactly 1:1.
      if (readBool(chkScanMode)) {
        adjustedTexture.repeat.set(1, 1);
      } else {
        const scaleU = readNum(rngScaleU, 25);
        const scaleV = readNum(rngScaleV, 25);
        adjustedTexture.repeat.set(scaleU / 25, scaleV / 25);
      }
      adjustedTexture.offset.set(readNum(numOffsetU, 0), readNum(numOffsetV, 0));
      adjustedTexture.rotation = (readNum(numRotation, 0) * Math.PI) / 180;
      adjustedTexture.center.set(0.5, 0.5);

      // OBJLoader (r128) stores vt without flipping V, so the default
      // flipY = true is the orientation Blender and the Main Viewer show.
      adjustedTexture.flipY = true;
      // Diffuse maps are authored in sRGB; r128 exposes this as `encoding`.
      adjustedTexture.encoding = THREE.sRGBEncoding;
      if (renderer && renderer.capabilities) {
        adjustedTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      }
      adjustedTexture.needsUpdate = true;

      return adjustedTexture;
    }

    // Called only after the texture has been dropped from every material or
    // while a whole model session is being discarded, so the live-reference
    // check is skipped on purpose.
    function disposeObjAppliedTexture() {
      if (objAppliedTexture && typeof objAppliedTexture.dispose === "function") {
        objAppliedTexture.dispose();
      }
      objAppliedTexture = null;
    }

    function hasObjMeshUv(mesh) {
      return Boolean(mesh && mesh.geometry && mesh.geometry.attributes.uv);
    }

    // Applies the user's custom image to every OBJ material that has UV data.
    // Returns how many materials were textured and which ones had to be skipped.
    function bindObjCustomTextureToMaterials(texture) {
      const result = { applied: 0, skipped: 0 };
      if (!currentGroup || !texture) return result;

      // Swap every reference first, then dispose: a texture is still "in use"
      // while a material points at it.
      const staleTextures = new Set();
      currentGroup.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => {
          if (!material) return;
          if (!hasObjMeshUv(child)) {
            result.skipped += 1;
            return;
          }
          if (material.map && material.map !== texture) staleTextures.add(material.map);
          material.map = texture;
          if (material.color && material.color.getHex() === 0x000000) {
            material.color.setHex(0xffffff);
          }
          material.needsUpdate = true;
          result.applied += 1;
        });
      });

      staleTextures.forEach((staleTexture) => disposeTextureSafely(staleTexture));
      return result;
    }

    function clearObjCustomTexture() {
      restoreObjBaseMaterials();

      // Drop the references before disposing; disposeTextureSafely keeps any
      // texture that is still bound to a material alive.
      const staleTexture = objTextureImage;
      objTextureImage = null;
      objTextureFileName = null;
      activeMapImage = null;
      objPatternActive = false;
      disposeObjAppliedTexture();
      disposeTextureSafely(staleTexture);
    }

    // Read-only diagnostics for a model whose texture does not appear. Not used
    // by the UI; exposed on window.TextureStudioDebug.
    function inspectUVGeometry(geometry) {
      if (!geometry || !geometry.attributes) return { hasUV: false };
      const uv = geometry.attributes.uv;
      const report = {
        hasUV: Boolean(uv),
        uvCount: uv ? uv.count : 0,
        hasNormal: Boolean(geometry.attributes.normal),
        triangleCount: getTriangleCount(geometry),
      };
      if (uv) {
        let minU = Infinity;
        let minV = Infinity;
        let maxU = -Infinity;
        let maxV = -Infinity;
        for (let index = 0; index < uv.count; index += 1) {
          const u = uv.getX(index);
          const v = uv.getY(index);
          minU = Math.min(minU, u);
          maxU = Math.max(maxU, u);
          minV = Math.min(minV, v);
          maxV = Math.max(maxV, v);
        }
        report.uvRange = { minU, minV, maxU, maxV };
      }
      return report;
    }

    function inspectTextureStudioMaterials(group) {
      const target = group || currentGroup;
      const meshes = [];
      if (!target) return meshes;

      target.traverse((child) => {
        if (!child.isMesh) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        meshes.push({
          name: child.name || "(unnamed)",
          materialType: materials.map((material) => material && material.type),
          uv: inspectUVGeometry(child.geometry),
          map: materials.map((material) =>
            material && material.map
              ? {
                  name: material.map.name || "(unnamed)",
                  size: material.map.image
                    ? `${material.map.image.width}x${material.map.image.height}`
                    : null,
                  encoding: material.map.encoding,
                  flipY: material.map.flipY,
                  repeat: [material.map.repeat.x, material.map.repeat.y],
                  offset: [material.map.offset.x, material.map.offset.y],
                }
              : null,
          ),
        });
      });
      return meshes;
    }

    window.TextureStudioDebug = {
      inspectUVGeometry,
      inspectTextureStudioMaterials,
      getSession: () => ({
        objWorkflowActive,
        objSourceFileName,
        mtlSourceFileName,
        materialNames: objMaterialsCreator
          ? Object.keys(objMaterialsCreator.materialsInfo || {})
          : [],
        nativeTextureKeys: [...nativeObjTextureKeys],
        assetFileNames: objAssetFiles.map((file) => file.name),
        customTextureFileName: objTextureFileName,
        rendererOutputEncoding: renderer ? renderer.outputEncoding : null,
      }),
    };

    // Decodes a user-selected image file into a texture. The decoded image is
    // the source for the adjusted texture, so no colour grading or cropping is
    // applied to a native scanner texture.
    function loadImageFileTexture(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error(`File texture gagal dibaca: ${file.name}`));
        reader.onload = (evt) => {
          const img = new Image();
          img.onerror = () => reject(new Error(`Gagal memuat gambar texture: ${file.name}`));
          img.onload = () => {
            const texture = new THREE.Texture(img);
            texture.encoding = THREE.sRGBEncoding;
            texture.needsUpdate = true;
            resolve(texture);
          };
          img.src = evt.target.result;
        };
        reader.readAsDataURL(file);
      });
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
            if (input) input.value = "25";
          });
          updateScaleDisplays();
        }
        if (objPatternActive) {
          restoreObjBaseMaterials();
          activeShaderMaterial = null;
          objPatternActive = false;
        }

        if (objBaseMaterials.size === 0) captureObjBaseMaterials();

        const adjustedTexture = createAdjustedObjTexture(texture.image);
        if (!adjustedTexture) {
          showToast("warning", "Texture", "Gambar texture tidak dapat dibaca.", 3000);
          return;
        }

        // Store the source image; the previous textures are released only after
        // every material has been rebound to the new one.
        const previousTexture = objTextureImage;
        const previousAppliedTexture = objAppliedTexture;
        objTextureImage = texture;
        objTextureFileName = textureFileName;
        activeMapImage = texture.image;
        objAppliedTexture = adjustedTexture;

        console.log(
          "[Texture] Applying custom texture:",
          textureFileName,
          texture.image ? `${texture.image.width}x${texture.image.height}` : "(unknown size)",
        );

        const { applied, skipped } = bindObjCustomTextureToMaterials(adjustedTexture);
        disposeTextureSafely(previousAppliedTexture);
        disposeTextureSafely(previousTexture);

        if (applied === 0) {
          console.warn("[Texture] No OBJ material with UV data to apply the texture to.");
          showToast("warning", "Texture", "Tidak ada material yang ditemukan untuk texture.", 3000);
        } else {
          renderer.render(scene, camera);
          showToast("success", "Texture PNG", `Texture ${escapeHtml(textureFileName)} berhasil diterapkan!`, 2500);
        }

        if (skipped > 0) {
          console.warn(`[Texture] ${skipped} material tanpa UV dilewati.`);
          showToast(
            "warning",
            "UV Tidak Ditemukan",
            `${skipped} material tidak memiliki UV sehingga texture dilewati. UV dari OBJ tidak diubah otomatis.`,
            5000,
          );
        }
      } catch (e) {
        console.error("[Texture] PNG apply error:", e);
        showToast("error", "Texture Error", "Gagal menerapkan texture: " + escapeHtml(e.message || String(e)), 4000);
      } finally {
        setLoading(false);
      }
    }

    function updateObjMaterialTexture() {
      if (!objWorkflowActive || !objTextureImage) return;

      const sourceImage = objTextureImage.image;
      if (!currentGroup || !sourceImage) return;

      const adjustedTexture = createAdjustedObjTexture(sourceImage);
      if (!adjustedTexture) return;

      disposeObjAppliedTexture();
      objAppliedTexture = adjustedTexture;
      // Rebinding the texture must not dispose the base MTL maps kept in the
      // pristine cache, so the shared helper handles the stale references.
      bindObjCustomTextureToMaterials(adjustedTexture);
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
      releaseObjTextureSession();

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
      releaseObjTextureSession();

      const LoaderCtor =
        THREE.TMFLoader || THREE.ThreeMFLoader || THREE["3MFLoader"];
      if (!LoaderCtor) throw new Error("3MFLoader belum termuat.");

      const loader = new LoaderCtor();
      const group = loader.parse(arrayBuffer);

      console.log('[3MF Loader] Parsed group:', group);
      console.log('[3MF Loader] Children count:', group?.children?.length);
      
      if (group && group.children) {
        let meshCount = 0;
        let emptyGroupCount = 0;
        group.traverse((child) => {
          if (child.isMesh) meshCount++;
          if (child.isGroup && child.children.length === 0) emptyGroupCount++;
        });
        console.log('[3MF Loader] Mesh count:', meshCount);
        console.log('[3MF Loader] Empty groups:', emptyGroupCount);
        
        if (meshCount === 0) {
          console.warn('[3MF Loader] WARNING: No meshes found in 3MF file. The file may have an unsupported structure.');
          console.warn('[3MF Loader] Please check the 3MF file structure or try a different file.');
        }
      }

      if (!group || (group.children && group.children.length === 0)) {
        throw new Error("File 3MF tidak mengandung model yang dapat ditampilkan.");
      }
      
      if (group && group.children && group.children.length > 0) {
        let hasVisibleMesh = false;
        group.traverse((child) => {
          if (child.isMesh && child.geometry) hasVisibleMesh = true;
        });
        if (!hasVisibleMesh) {
          console.error('[3MF Loader] ERROR: Group has children but no visible meshes. The 3MF file structure may be incompatible.');
          showToast("error", "3MF Gagal", "File 3MF tidak memiliki mesh yang valid. Struktur file mungkin tidak didukung.", 5000);
          setLoading(false);
          return;
        }
      }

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
      showToast("success", "3MF Dimuat", "Model 3MF berhasil dimuat.", 3000);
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
      releaseObjTextureSession();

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
        // Check for ZIP file (Texture Studio ZIP workflow)
        const fileZip = files.find((f) => f.name.toLowerCase().endsWith(".zip"));

        if (fileZip) {
          // If ZIP is selected along with other files, prioritize ZIP
          if (files.length > 1) {
            showToast("info", "ZIP Terdeteksi", "Memproses file ZIP sebagai prioritas utama.", 3000);
          }
          await loadTextureStudioZip(fileZip);

          const loadedFile = fileZip;
          await recordUploadHistory(
            loadedFile.name,
            loadedFile.size / 1024 / 1024,
          );
          return;
        }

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
          // A texture selected together with the MTL must be resolvable too, so
          // the loader can map every map_Kd reference it declares.
          const additions = [fileMtl, filePng]
            .filter(Boolean)
            .filter((file) => !objAssetFiles.some((existing) => existing.name === file.name));
          if (additions.length) objAssetFiles = objAssetFiles.concat(additions);
          await loadMTLForOBJ(mtlText, fileMtl.name);
          return;
        }

        // Handle sequential texture upload (OBJ already loaded)
        if (filePng && !fileObj && !fileMtl && objWorkflowActive) {
          if (isNativeObjTextureFile(filePng)) {
            // This is the image the MTL already references, so it is mapped per
            // material through map_Kd instead of overriding every material.
            if (!objAssetFiles.some((file) => file.name === filePng.name)) {
              objAssetFiles = objAssetFiles.concat([filePng]);
            }
            await loadOBJ(objSourceText, mtlSourceText, objSourceFileName, objAssetFiles);
            showToast(
              "success",
              "Texture Bawaan",
              `Texture <strong>${escapeHtml(filePng.name)}</strong> dipetakan sesuai UV dan map_Kd dari MTL.`,
              5000,
            );
          } else {
            const texture = await loadImageFileTexture(filePng);
            activeMapImage = texture.image;
            applyPNGToOBJMaterials(texture, filePng.name, true);
          }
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
          // Every selected file is handed to the loader so the MTL texture
          // references can be resolved against them.
          await loadOBJ(objText, mtlText, fileObj.name, files);

          if (filePng) {
            if (isNativeObjTextureFile(filePng)) {
              // Already mapped per material while the OBJ was parsed; replacing
              // it here would discard the MTL's own texture assignment.
              showToast(
                "success",
                "Texture Bawaan",
                `Texture <strong>${escapeHtml(filePng.name)}</strong> dipetakan sesuai UV dan map_Kd dari MTL.`,
                5000,
              );
            } else {
              const texture = await loadImageFileTexture(filePng);
              activeMapImage = texture.image;
              applyPNGToOBJMaterials(texture, filePng.name, true);
            }
          }
        } else {
          throw new Error(
            "Format file tidak didukung. Gunakan format STP, STEP, STL, OBJ, SKP, 3MF, atau GLB.",
          );
        }

        const loadedFile =
          fileGlb || file3mf || fileCad || fileStl || fileSkp || fileObj;
        if (loadedFile) {
          await recordUploadHistory(
            loadedFile.name,
            loadedFile.size / 1024 / 1024,
          );
        }
      } catch (err) {
        console.error("File processing error:", err);
        showToast(
          "error",
          "Gagal Membuka File",
          escapeHtml((err && err.message) || String(err)),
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
        } else if (/\.zip$/i.test(url)) {
          // For ZIP samples, create a File object and use the ZIP loader
          const blob = new Blob([buf], { type: "application/zip" });
          const zipFile = new File([blob], name, { type: "application/zip" });
          await loadTextureStudioZip(zipFile);
        } else {
          throw new Error("Format sample tidak dikenal.");
        }

        await recordUploadHistory(name, buf.byteLength / 1024 / 1024);
      } catch (err) {
        console.error("Error loading sample:", err);
        showToast(
          "error",
          "Gagal Memuat Sample",
          escapeHtml((err && err.message) || String(err)),
        );
      } finally {
        setLoading(false);
      }
    }

    on(btnSampleCad, "click", () =>
      fetchAndLoadSample("./sample/sample_evolusi.zip", "sample_evolusi.zip"),
    );
    on(btnSampleStl, "click", () =>
      fetchAndLoadSample("./sample/sample_logo_evolusi.stl", "sample_logo_evolusi.stl"),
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
        `File ${escapeHtml(link.download)} berhasil diunduh.`,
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
        `File 3MF ${escapeHtml(link.download)} siap digunakan di slicer 3D printer!`,
      );
    }

    on(btnExport3mf, "click", () => {
      export3MF().catch((err) => {
        console.error("3MF export error:", err);
        showToast(
          "error",
          "Export 3MF",
          escapeHtml((err && err.message) || "Gagal membuat paket 3MF."),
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
      `File GLB <strong>${escapeHtml(link.download)}</strong> berhasil diunduh.`,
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
          escapeHtml((error && error.message) || "Tidak dapat membuat file GLB. Pastikan model dan texture sudah termuat."),
          7000,
        );
      },
    );
  } catch (error) {
    console.error("GLB export startup error:", error);
    showToast(
      "error",
      "Export GLB Gagal",
      escapeHtml((error && error.message) || "Tidak dapat memulai ekspor GLB."),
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
