/* --- HTML ESCAPING FOR UNTRUSTED TEXT --- */
/*
 * Dipakai untuk nilai yang berasal dari luar aplikasi
 * (nama file, isi OBJ/MTL, pesan error) sebelum dimasukkan
 * ke string HTML. Markup sengaja TIDAK di-escape, hanya value.
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* --- TOAST NOTIFICATION SYSTEM --- */
function showToast(type, title, message = "", duration = 5000) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast-item ${type}`;

  const iconMap = {
    success:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"></path></svg>',
    error:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="m9 9 6 6m0-6-6 6"></path></svg>',
    warning:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.3 3.5-8 14A2 2 0 0 0 4 20.5h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z"></path><path d="M12 9v4m0 3h.01"></path></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5m0-8h.01"></path></svg>',
  };

  toast.innerHTML = `
    <div class="toast-icon">${iconMap[type] || iconMap.info}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      ${message ? `<div class="toast-msg">${message}</div>` : ""}
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;

  container.appendChild(toast);

  if (duration > 0) {
    setTimeout(() => {
      if (toast.parentElement) {
        toast.style.transition = "opacity 0.3s, transform 0.3s";
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-10px)";
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  }
  return toast;
}

/* --- DICTIONARY MULTI-LANGUAGE (EN / ID) --- */
const dictionary = {
  id: {
    openFile: "Buka File",
    resetView: "Reset Tampilan",
    controlPanel: "Panel Kontrol",
    btnOpenLocal: "BUKA LOKAL 3D (STP/STL/OBJ/SKP)",
    loadSampleText: "Muat Contoh CAD (sample_box.stp)",
    loadSampleStlText: "Muat Contoh STL (sample_cube.stl)",
    openSkpText: "Buka File SKP (OpenSKP / SketchUp)",
    copyLink: "Salin tautan",
    shareNative: "Bagikan...",
    counterTitle: "Total File 3D Diproses:",
    securityTitle: "Jaminan Keamanan Data",
    disclaimer:
      "File STP, STEP, STL, OBJ/MTL, dan SKP diproses penuh secara lokal di browser Anda. Tidak ada data yang di-upload ke server.",
    gridFloor: "Grid Floor",
    bboxLabel: "Bounding Box & Label",
    cadEdges: "Garis Tepi CAD (Edges)",
    innerRedLabel: "Sisi Dalam Merah (STL Dual Color)",
    objectDimension: "Dimensi Objek",
    unitLabel: "Satuan Unit:",
    decimalsLabel: "Desimal:",
    lengthX: "Panjang",
    widthY: "Lebar",
    heightZ: "Tinggi",
    sectionCut: "Potong Bagian",
    weightEst: "Estimasi Berat",
    weightEstTitle: "Estimasi Berat",
    transformControls: "Transform Model",
    estWeightLabel: "Estimasi Berat:",
    estDisclaimerText:
      "*Angka yang ditampilkan adalah berat estimasi berdasarkan perhitungan matematis. Hasil gramasi aktual dari slicer dapat mengalami perbedaan.",
    allCategories: "Semua Subkategori",
    versionHistory: "Versi",
    closePanel: "Tutup panel",
  },
  en: {
    openFile: "Open File",
    resetView: "Reset View",
    controlPanel: "Control Panel",
    btnOpenLocal: "OPEN LOCAL 3D (STP/STL/OBJ/SKP)",
    loadSampleText: "Load CAD Sample (sample_box.stp)",
    loadSampleStlText: "Load STL Sample (sample_cube.stl)",
    openSkpText: "Open SKP File (OpenSKP / SketchUp)",
    copyLink: "Copy link",
    shareNative: "Share...",
    counterTitle: "Total 3D Processed:",
    securityTitle: "Data Security Guarantee",
    disclaimer:
      "STP, STEP, STL, OBJ/MTL, and SKP files are processed completely locally in your browser. No data is uploaded to server.",
    gridFloor: "Grid Floor",
    bboxLabel: "Bounding Box & Label",
    cadEdges: "CAD Contour Edges",
    innerRedLabel: "Inner Red (STL Dual Color)",
    objectDimension: "Object Dimension",
    unitLabel: "Unit Measure:",
    decimalsLabel: "Decimals:",
    lengthX: "Length",
    widthY: "Width",
    heightZ: "Height",
    sectionCut: "Section Cut",
    weightEst: "Weight Estimation",
    weightEstTitle: "Weight Estimation",
    transformControls: "Transform Model",
    estWeightLabel: "Est. Weight:",
    estDisclaimerText:
      "*The displayed figure is an estimated weight based on mathematical calculations. Actual slicer weight may vary.",
    allCategories: "All Subcategories",
    versionHistory: "Version",
    closePanel: "Close panel",
  },
};

let currentLang = localStorage.getItem("evo-language") || "id";
if (!dictionary[currentLang]) currentLang = "id";

function setLanguage(lang) {
  if (!dictionary[lang]) {
    lang = "en";
  }

  currentLang = lang;
  localStorage.setItem("evo-language", lang);

  // =========================
  // UPDATE LANGUAGE BUTTON
  // =========================
  const btnId = document.getElementById("btn-lang-id");
  const btnEn = document.getElementById("btn-lang-en");

  if (btnId) {
    btnId.classList.toggle("active", lang === "id");
  }

  if (btnEn) {
    btnEn.classList.toggle("active", lang === "en");
  }

  // =========================
  // TRANSLATE ALL ELEMENTS
  // =========================
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");

    if (key && dictionary[lang][key] !== undefined) {
      el.textContent = dictionary[lang][key];
    }
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");

    if (key && dictionary[lang][key] !== undefined) {
      el.title = dictionary[lang][key];
    }
  });

  // =========================
  // SECURITY DISCLAIMER
  // =========================
  const disclaimer = document.getElementById("disclaimer-text");

  if (disclaimer && dictionary[lang].disclaimer) {
    disclaimer.textContent = dictionary[lang].disclaimer;
  }

  // =========================
  // UPDATE OTHER UI
  // =========================
  if (typeof updateWeightEstimation === "function") {
    updateWeightEstimation();
  }

  if (typeof updateFooterTickerText === "function") {
    updateFooterTickerText();
  }

  // Notify other scripts
  window.dispatchEvent(
    new CustomEvent("evo-language-change", {
      detail: { lang },
    }),
  );
}

window.setLanguage = setLanguage;

function initEvoNavbar() {
  const themeButton = document.getElementById("btn-theme-toggle");
  const btnLangId = document.getElementById("btn-lang-id");
  const btnLangEn = document.getElementById("btn-lang-en");

  // =========================
  // LANGUAGE BUTTONS
  // =========================
  if (btnLangId) {
    btnLangId.addEventListener("click", () => {
      setLanguage("id");
    });
  }

  if (btnLangEn) {
    btnLangEn.addEventListener("click", () => {
      setLanguage("en");
    });
  }

  // =========================
  // THEME
  // =========================
  const storedTheme = localStorage.getItem("evo-theme");
  const savedTheme = storedTheme === "light" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", savedTheme);

  if (themeButton) {
    const updateThemeLabel = (theme) => {
      const label =
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

      themeButton.setAttribute("aria-label", label);
      themeButton.setAttribute("title", label);
    };

    updateThemeLabel(savedTheme);

    themeButton.addEventListener("click", () => {
      const currentTheme =
        document.documentElement.getAttribute("data-theme") || "dark";

      const nextTheme = currentTheme === "dark" ? "light" : "dark";

      document.documentElement.setAttribute("data-theme", nextTheme);

      localStorage.setItem("evo-theme", nextTheme);

      updateThemeLabel(nextTheme);

      window.dispatchEvent(
        new CustomEvent("evo-theme-change", {
          detail: { theme: nextTheme },
        }),
      );
    });
  }

  // =========================
  // SYNC 3D RENDERER
  // =========================
  window.dispatchEvent(
    new CustomEvent("evo-theme-change", {
      detail: { theme: savedTheme },
    }),
  );

  // =========================
  // INITIAL LANGUAGE
  // =========================
  setLanguage(currentLang);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initEvoNavbar);
} else {
  initEvoNavbar();
}

/* --- SHARE MENU (COPY LINK + NATIVE SHARE) --- */
const btnShare = document.getElementById("btn-share");
const sharePopover = document.getElementById("share-popover");
const shareCopyLink = document.getElementById("share-copy-link");
const shareNative = document.getElementById("share-native");

function getShareText() {
  return `Cek file 3D CAD (STP/STEP/STL/OBJ/SKP) langsung dari browser!
100% Aman & Lokal tanpa instalasi software CAD berat.
Kunjungi: ${window.location.href}`;
}

function toggleSharePopover(forceClose = false) {
  if (!sharePopover) return;
  if (forceClose) {
    sharePopover.classList.remove("active");
    return;
  }
  sharePopover.classList.toggle("active");
}

if (btnShare) {
  btnShare.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleSharePopover();
  });
}

if (shareCopyLink) {
  shareCopyLink.addEventListener("click", (e) => {
    e.stopPropagation();
    copyToClipboard(window.location.href, true);
    toggleSharePopover(true);
  });
}

if (shareNative) {
  shareNative.addEventListener("click", async (e) => {
    e.stopPropagation();
    const shareText = getShareText();
    toggleSharePopover(true);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "EVO WEB 3D VIEWER",
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        if (err.name !== "AbortError")
          copyToClipboard(window.location.href, true);
      }
    } else {
      copyToClipboard(window.location.href, true);
    }
  });
}

/* --- CATEGORIES & FOOTER TICKER --- */
/* --- DAFTAR CATEGORIES & SUBCATEGORIES (SESUAI GAMBAR 2) --- */
const FOOTER_ITEMS = [
  // Category: Evolusi 3D Product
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

  // Category: Evolusi 3D Software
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

  // Category: Evolusi 3D Services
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

  // Category: Evolusi 3D Training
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
const tickerElem = document.getElementById("ticker-text");

function getNextRandomTickerIndex() {
  if (remainingTickerIndices.length === 0) {
    remainingTickerIndices = FOOTER_ITEMS.map((_, index) => index);
  }
  const randomIndex = Math.floor(Math.random() * remainingTickerIndices.length);
  const selectedIndex = remainingTickerIndices[randomIndex];
  remainingTickerIndices.splice(randomIndex, 1);
  return selectedIndex;
}

function updateFooterTickerText() {
  if (!tickerElem) return;
  const item = FOOTER_ITEMS[currentTickerIndex];
  if (!item) return;
  const categoryText = currentLang === "en" ? item.catEn : item.catId;
  const nameText = currentLang === "en" ? item.nameEn : item.nameId;
  tickerElem.innerHTML = `
                <span class="ticker-cat">${categoryText}</span>
                <span class="ticker-subcat"><a href="${item.url}" target="_blank" rel="noopener noreferrer">${nameText}</a></span>
            `;
}

function cycleFooterTicker() {
  if (!tickerElem) return;
  tickerElem.style.opacity = "0";
  setTimeout(() => {
    currentTickerIndex = getNextRandomTickerIndex();
    updateFooterTickerText();
    tickerElem.style.opacity = "1";
  }, 400);
}

currentTickerIndex = getNextRandomTickerIndex();
updateFooterTickerText();
if (tickerElem) tickerElem.style.opacity = "1";
setInterval(cycleFooterTicker, 4000);

function openCategoryModal() {
  const listContainer = document.getElementById("modal-category-list");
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
    let itemsHtml = grouped[catName]
      .map((item) => {
        const nameText = currentLang === "en" ? item.nameEn : item.nameId;
        return `<li class="modal-list-item">▸ <a href="${item.url}" target="_blank" rel="noopener noreferrer">${nameText}</a></li>`;
      })
      .join("");
    groupDiv.innerHTML = `<div class="modal-group-title">${catName}</div><ul class="modal-list">${itemsHtml}</ul>`;
    listContainer.appendChild(groupDiv);
  }
  document.getElementById("categoryModal").style.display = "flex";
}

function closeCategoryModal() {
  document.getElementById("categoryModal").style.display = "none";
}

/* --- VERSION HISTORY DROPDOWN --- */
function toggleVersionDropdown() {
  const dropdown = document.getElementById("version-dropdown");
  dropdown.classList.toggle("active");
}

function openVersion(versionPath) {
  // Close dropdown
  const dropdown = document.getElementById("version-dropdown");
  dropdown.classList.remove("active");

  // Open version in new tab
  window.open(versionPath, "_blank");
}

// Close dropdown / share menu when clicking outside
document.addEventListener("click", function (event) {
  const versionSelector = document.querySelector(".version-selector");
  const dropdown = document.getElementById("version-dropdown");
  const shareWrap = document.querySelector(".share-menu-wrap");

  if (dropdown && versionSelector && !versionSelector.contains(event.target)) {
    dropdown.classList.remove("active");
  }
  if (sharePopover && shareWrap && !shareWrap.contains(event.target)) {
    sharePopover.classList.remove("active");
  }
});

function copyToClipboard(text, isLinkOnly = false) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        const message = isLinkOnly
          ? "Link berhasil disalin ke clipboard!"
          : "URL berhasil disalin ke clipboard!";
        showToast("success", "Tersalin", message, 3000);
      })
      .catch(() => fallbackCopyText(text, isLinkOnly));
  } else {
    fallbackCopyText(text, isLinkOnly);
  }
}

function fallbackCopyText(text, isLinkOnly = false) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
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
  } catch (err) {
    showToast("error", "Gagal", "Gagal menyalin otomatis.", 3000);
  }
  document.body.removeChild(textArea);
}
