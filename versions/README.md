# Arsip Versi Aplikasi WEB 3D VIEWER

Folder ini berisi rekaman dan berkas aplikasi dari seluruh versi yang pernah dibuat (v1.3 hingga v1.5) agar terorganisasi secara rapi dan terdokumentasi dengan baik.

---

## Struktur Direktori

```
versions/
├── README.md            # Dokumentasi riwayat versi aplikasi
├── v1.3/
│   └── index.html       # Versi 1.3: Dukungan CAD Solid (STP/STEP), STL, dan IGES
├── v1.4/
│   └── index.html       # Versi 1.4: Penambahan dukungan OBJ & MTL serta material Al & SS
└── v1.5/
    └── index.html       # Versi 1.5: Penambahan SketchUp (.skp), branding logo resmi, dan label 3D mobile-friendly
```

---

## Riwayat & Catatan Rilis Versi

### 1. Versi 1.3 (`versions/v1.3/index.html`)
- **Fokus Utama**: CAD & Mesh Viewer dasar.
- **Format File yang Didukung**: `.stp`, `.step`, `.stl`, `.iges`, `.igs`.
- **Fitur Utama**:
  - Engine OpenCASCADE WebAssembly lokal untuk membaca solid B-Rep STEP/IGES.
  - Three.js STLLoader untuk membaca geometri STL mesh.
  - Kontur garis tepi (*CAD edges*), cross-section cut (*section cut* sumbu X/Y/Z), estimasi berat material (PLA, ABS, PETG, TPU, Resin).

### 2. Versi 1.4 (`versions/v1.4/index.html`)
- **Fokus Utama**: Penambahan format Wavefront 3D dan perluasan material density.
- **Format File yang Didukung**: `.stp`, `.step`, `.stl`, `.iges`, `.igs`, `.obj`, `.mtl`.
- **Fitur Utama**:
  - Penambahan library `OBJLoader.js` dan `MTLLoader.js` lokal.
  - Dukungan pembukaan file `.obj` tunggal maupun berpasangan dengan file material `.mtl`.
  - Penambahan pilihan *material density* baru untuk logam: **Aluminium** (2.70 g/cm³) dan **Stainless Steel** (7.93 g/cm³).

### 3. Versi 1.5 (`versions/v1.5/index.html` & Root `index.html`)
- **Fokus Utama**: Integrasi SketchUp (.skp), branding identitas resmi, penyederhanaan antarmuka, dan optimasi mobile.
- **Format File yang Didukung**: `.stp`, `.step`, `.stl`, `.iges`, `.igs`, `.obj`, `.mtl`, `.skp`.
- **Fitur Utama**:
  - Penambahan library `openskp.min.js` lokal untuk membaca format binary Trimble SketchUp (`.skp`).
  - Penggantian badge teks logo dengan aset gambar logo resmi Evolusi 3D (`assets/logo.png`).
  - Penyederhanaan judul utama menjadi **"WEB 3D VIEWER"**.
  - Penyederhanaan label versi menjadi **"v1.5"**.
  - Peningkatan ukuran visual, padding, dan resolusi tinggi (High-DPI 512x128) pada label dimensi bounding box (P, L, T) agar angka terbaca sangat jelas pada layar ponsel tanpa perlu zoom manual.
