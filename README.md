# EVO Web 3D Viewer & Texture Studio — v1.7

Panduan deployment, konfigurasi, keamanan, dan troubleshooting.

Aplikasi ini terdiri dari **dua halaman** yang berjalan di atas satu backend PHP:

| Halaman | Fungsi |
| --- | --- |
| `index.html` | **3D Viewer** — membuka & memvisualisasikan file 3D/CAD di browser |
| `texture.html` (atau `/texture`) | **Texture Studio** — mengelola material & texture dari file OBJ/MTL |

Semua file 3D diproses **secara lokal di browser**. Server hanya dipakai untuk counter,
riwayat upload, dan versi — file model tidak di-upload ke server.

---

## 1. Format File yang Didukung

```text
.STP   .STEP
.STL
.OBJ   .MTL
.SKP
.IGS   .IGES
.GLB   (import & export)
```

Format selain daftar di atas **ditolak**. Validasi memakai *allowlist*, bukan *blocklist*.

---

## 2. Fitur Utama

**3D Viewer**

- Visualisasi Three.js + pemrosesan WebAssembly (OpenCASCADE) dan OpenSKP
- Dimensi X/Y/Z, Bounding Box, CAD Edges, Grid Floor, Section/Cut View
- Estimasi berat (material, density, infill, support)
- Analisis support complexity: `LOW` / `MEDIUM` / `HIGH` / `EXTREME`
- Transform Model (rotate & flip X/Y/Z) dengan label angka real-time
- Unit & jumlah desimal, Reset View
- Riwayat upload + global upload counter
- Optimasi file besar (non-destruktif — file asli tidak diubah)

**Texture Studio**

- OBJ + MTL + texture scanner (`map_Kd`) native — UV dari OBJ adalah *source of truth*
- Custom texture (JPG/PNG), pengaturan repeat/offset/rotation
- Pattern Studio (pattern prosedural pada material terpisah)
- Transform Model dengan label angka, GLB export
- Riwayat upload tercatat melalui API yang sama

---

## 3. Struktur Direktori

```text
v1.7/
├── index.html                  # 3D Viewer
├── texture.html                # Texture Studio (rewrite: /texture)
│
├── api/                        # Backend PHP
│   ├── db-config.php           # Auto-detect WordPress ($wpdb) / SQLite
│   ├── cors-helper.php         # Library CORS (bukan endpoint)
│   ├── rate-limit.php          # Library rate limit (bukan endpoint)
│   ├── get-counter.php         # GET  — global counter
│   ├── increment-counter.php   # POST — naikkan counter
│   ├── upload-history.php      # POST — catat riwayat upload
│   ├── version-history.php     # GET  — daftar versi
│   ├── database.sqlite         # DB lokal (otomatis dibuat, TIDAK untuk publik)
│   ├── ratelimit.json          # State rate limit (runtime, otomatis dibuat)
│   └── .htaccess               # Proteksi folder API
│
├── js/
│   ├── ui.js                   # UI, panel, toast, footer, versi
│   ├── app.js                  # Bootstrap & state viewer utama
│   ├── loaders.js              # Loader STP/STEP/STL/OBJ/MTL/SKP/IGS/GLB
│   ├── viewer.js               # Scene, kamera, transform, bounding box
│   ├── analysis.js             # Dimensi, volume, berat, support complexity
│   └── texture.js              # Bundle Texture Studio (scoped)
│
├── css/
│   ├── app.css                 # Style 3D Viewer
│   └── texture.css             # Style Texture Studio
│
├── libs/                       # three.js, OrbitControls, OCCT, OpenSKP, loader
├── textures/                   # Pattern bawaan Texture Studio
├── assets/  logo.png
├── sample/                     # Contoh file uji
│
├── google_apps_script_setup.js # Template integrasi Google Drive (opsional)
├── PANDUAN_SETUP_GOOGLE_DRIVE.txt
├── server.js                   # Dev server Node (port 8080)
├── run_viewer.bat              # Launcher dev server Windows
├── build_wasm_data.js          # Build helper: occt-import-js.wasm
└── .htaccess                   # Proteksi root + security headers
```

---

## 4. Persyaratan Sistem

**Browser** — Chrome / Edge / Firefox versi modern (WebGL, WebAssembly, File API, Fetch).

**Server** — PHP 7.4+ dengan ekstensi `pdo_sqlite` dan `sqlite3` (untuk mode non-WordPress).

```bash
php -m     # pastikan: PDO, pdo_sqlite, sqlite3
```

---

## 5. Menjalankan di Localhost

Letakkan folder project di web root, misalnya `C:\laragon\www\stp-viewer\v1.7\`, lalu
jalankan Apache (Laragon/XAMPP) dan buka:

```text
http://localhost/stp-viewer/v1.7/
http://localhost/stp-viewer/v1.7/texture.html
```

**Jangan membuka `index.html` lewat `file:///...`.** Aplikasi membutuhkan web server
karena memakai PHP API, WebAssembly, Fetch, dan library eksternal.

Alternatif tanpa Apache (dev cepat):

```text
run_viewer.bat        →  http://localhost:8080
```

> `server.js` / `run_viewer.bat` hanya untuk pengembangan lokal. Tidak diperlukan di
> hosting dan sudah diblokir oleh `.htaccess`.

---

## 6. Database

`api/db-config.php` **mendeteksi environment secara otomatis**:

| Environment | Database |
| --- | --- |
| WordPress (`$wpdb` tersedia) | MySQL WordPress — tabel `upload_history` & `global_counter` dibuat otomatis |
| Non-WordPress / localhost | SQLite — `api/database.sqlite` dibuat otomatis |

Tidak perlu mengisi kredensial MySQL manual. Pastikan folder `api/` dapat ditulisi
(`755`/`775`) agar SQLite bisa dibuat.

Data yang dicatat riwayat upload: nama file, tipe, ukuran (MB), dimensi X/Y/Z (mm),
volume (cm³), material, estimasi berat (gram), dan support complexity.

---

## 7. API Endpoint

Semua endpoint mengembalikan JSON dan sudah dilindungi CORS allowlist.

| Endpoint | Method | Keterangan |
| --- | --- | --- |
| `api/get-counter.php` | `GET` | Ambil nilai counter global |
| `api/increment-counter.php` | `POST` | Naikkan counter (setelah file berhasil diproses) |
| `api/upload-history.php` | `POST` | Catat riwayat upload |
| `api/version-history.php` | `GET` | Daftar versi aplikasi |

Contoh response `get-counter.php`:

```json
{ "success": true, "counter": 52403, "last_updated": "2026-09-17 07:25:52" }
```

### Rate limit (v1.7)

Endpoint tulis dibatasi **60 request / 60 detik per bucket per IP**. Jika terlampaui:

```text
HTTP 429  +  header Retry-After
{ "success": false, "error": "..." }
```

Bucket terpisah per endpoint (`increment`, `upload-history`), sehingga satu endpoint
yang throttle tidak mengunci endpoint lain. State disimpan di `api/ratelimit.json`
(runtime, otomatis dibuat, tidak perlu di-upload).

### Catatan library

`api/cors-helper.php`, `api/rate-limit.php`, dan `api/db-config.php` adalah **library**,
bukan endpoint. Ketiganya menolak akses langsung dari browser (`403`) dan hanya boleh
di-`require_once` dari endpoint lain.

---

## 8. Integrasi Google Drive & Sheets (Opsional)

Integrasi ini **tidak wajib**. Viewer tetap berfungsi penuh tanpa Google Drive.

```js
const GAS_WEB_APP_URL = "";   // biarkan kosong = upload background tidak dijalankan
```

Bila dibutuhkan, ikuti panduan lengkap di:

```text
PANDUAN_SETUP_GOOGLE_DRIVE.txt
```

Ringkasnya: buat project di <https://script.google.com>, paste isi
`google_apps_script_setup.js`, isi `TARGET_FOLDER_ID` dan `HISTORY_SHEET_ID`,
deploy sebagai **Web app** dengan `Execute as: Me` dan `Who has access: Anyone`,
lalu masukkan URL `/exec` ke `GAS_WEB_APP_URL` di `index.html`.

File besar dikirim per chunk (4 MB) sebagai `namafile.part0`, `namafile.part1`, dst.
Penggabungan chunk otomatis **belum final** — jangan dianggap sistem production penuh
sebelum diuji dengan ukuran file sebenarnya.

> `google_apps_script_setup.js` sengaja **tidak dapat diakses lewat URL** (diblokir
> `.htaccess`). Isi file tetap dibaca langsung dari folder project saat setup.

---

## 9. Deploy ke Hosting

### 9.1 Yang boleh dan tidak boleh di-upload

**Upload:** `index.html`, `texture.html`, `api/`, `js/`, `css/`, `libs/`, `textures/`,
`assets/`, `sample/` (opsional), `.htaccess`, `api/.htaccess`.

**JANGAN upload:**

```text
.git/                     ← wajib dipastikan tidak ikut ter-upload
.env, *.key, *.pem        ← kredensial
*.sql, *.log, *.bak       ← data & backup
api/database.sqlite       ← berisi data aplikasi (dibuat ulang otomatis bila kosong)
api/ratelimit.json        ← state runtime
node_modules/, tmp/
server.js, run_viewer.bat, build_wasm_data.js
```

Jika memakai git untuk deploy (mis. `git pull` di server), pastikan `.git/` tidak
dapat diakses. `.htaccess` sudah memblokir `.git`, `.kombai`, `.vscode`, semua file
berawalan titik, serta file `.sqlite/.db/.sql/.log/.bak/.md/.txt/.json/.ini/.yml`
dan `server.js` / `google_apps_script_setup.js`.

### 9.2 WordPress

Letakkan folder project di dalam environment WordPress (mis. `public_html/stp-viewer/v1.7/`).
`db-config.php` akan mendeteksi `$wpdb` dan memakai MySQL WordPress. Pastikan API PHP
tidak diblokir oleh plugin keamanan/konfigurasi server.

### 9.3 InfinityFree (hosting gratis)

- Apache **2.4** — `.htaccess` di project sudah memakai sintaks 2.4 dengan fallback 2.2.
- SQLite didukung via PDO, dengan **limit 10 MB per file**. Database project ini hanya
  berukuran KB, jadi aman. Jangan menyimpan blob/file di SQLite.
- Wajib **HTTPS** (tersedia gratis). Jangan pernah mengakses `/api/` lewat HTTP polos.
- Folder `htdocs/` adalah web root — semua file di luar itu tidak dapat diakses publik.

### 9.4 Setelah deploy — verifikasi cepat

```text
http://domain-anda/                       → 200, viewer terbuka
http://domain-anda/texture                → 200, Texture Studio terbuka
http://domain-anda/api/get-counter.php    → 200, JSON { "success": true, ... }
http://domain-anda/api/database.sqlite    → 403
http://domain-anda/.git/config            → 403
http://domain-anda/.htaccess              → 403
```

Jika `api/database.sqlite` **tidak** menghasilkan 403, hentikan penggunaan dan perbaiki
konfigurasi `.htaccess` terlebih dahulu.

---

## 10. Checklist Keamanan

Prinsip utama: **allowlist, bukan blocklist**. File 3D selalu diperlakukan sebagai
*data*, bukan *executable code*.

**File & input**

- [ ] Hanya format 3D dalam daftar yang diproses (`.php`, `.phtml`, `.phar`, `.exe`,
      `.sh`, `.bat`, `.cmd` ditolak).
- [ ] Ekstensi dibandingkan dalam huruf kecil.
- [ ] Nama file dari user tidak dipakai sebagai system path.
- [ ] Path traversal (`../../`) tidak mungkin dilakukan.
- [ ] Ukuran file dibatasi sesuai konfigurasi aplikasi.
- [ ] MIME type tidak dijadikan satu-satunya dasar validasi.

**Server & database**

- [ ] `database.sqlite`, `.env`, `.sql`, `.log` tidak dapat di-download (403).
- [ ] `.git/` tidak dapat diakses dan tidak ikut ter-upload.
- [ ] PHP API tidak memblokir endpoint yang sah.
- [ ] Pesan error PHP tidak tampil di frontend (jangan aktifkan `display_errors`).
- [ ] Folder `api/` writeable hanya seperlunya.
- [ ] Bila ada fitur upload server-side: simpan di luar web root atau blokir eksekusi
      PHP di folder tersebut, dan validasi ulang di server.

**Frontend**

- [ ] Tidak ada password, API secret, private key, atau service account credential di
      `index.html`, `texture.html`, maupun JavaScript.
- [ ] Teks dari luar aplikasi (nama file, isi OBJ/MTL, pesan error) di-escape sebelum
      dimasukkan ke HTML (sudah diterapkan di v1.7).
- [ ] `GAS_WEB_APP_URL` hanya diisi bila integrasi Google Drive sudah benar-benar siap.

**Rate limit & CORS**

- [ ] Endpoint tulis mengembalikan `429` setelah 60 request/60 detik.
- [ ] Request dari origin asing ditolak oleh CORS allowlist.

---

## 11. Checklist Pengujian

**Viewer**

- [ ] `index.html` terbuka, Three.js & OrbitControls termuat
- [ ] OpenCASCADE WebAssembly & OpenSKP termuat
- [ ] `.stl`, `.stp`, `.step`, `.obj`, `.skp`, `.igs`, `.iges`, `.glb` dapat dibuka
- [ ] MTL & texture `map_Kd` terbaca (OBJ+MTL+JPG/PNG, sekuensial, maupun custom texture)
- [ ] Reset View bekerja dan tidak menghapus riwayat
- [ ] Membuka file kedua tanpa reload → model lama terhapus, model baru tampil
- [ ] Grid Floor / Bounding Box / CAD Edges / Section Cut / Unit / Decimal / Dimensi
- [ ] Weight Estimation, Support Complexity, ganti bahasa, Share, Footer
- [ ] Transform Model: rotate X/Y menampilkan label angka yang ikut berubah
- [ ] Flip X/Y/Z tidak menghilangkan model (uji dengan `sample/sample_box.stp`)

**Texture Studio**

- [ ] `texture.html` (dan `/texture`) terbuka
- [ ] UV dari OBJ tidak diubah/di-remap
- [ ] Peringatan jelas muncul bila UV tidak tersedia (bukan generate UV diam-diam)
- [ ] Custom texture, adjustment repeat/offset/rotation, remove & re-upload texture
- [ ] Pattern Studio tidak menimpa material scanner native
- [ ] Riwayat upload tercatat ke API
- [ ] GLB export berhasil

**Backend**

- [ ] SQLite bekerja / MySQL WordPress terdeteksi
- [ ] `get-counter`, `increment-counter`, `upload-history`, `version-history` bekerja
- [ ] Rate limit mengembalikan `429` setelah batas terlampaui
- [ ] File sensitif mengembalikan `403`
- [ ] Tidak ada error PHP yang bocor ke frontend

---

## 12. Troubleshooting

**Model tidak muncul** — buka `F12` → Console. Pastikan `js/` dan `libs/` termuat tanpa
404 (Three.js, OCCT, OpenSKP, OBJLoader, MTLLoader, STLLoader).

**WebAssembly error** — periksa `libs/occt-import-js.js`, `libs/occt-import-js.wasm`,
dan `locateFile`. Pastikan MIME `.wasm` = `application/wasm` (sudah diatur `.htaccess`).

**API 403** — periksa `api/.htaccess`. Jangan memakai aturan yang memblokir semua
`*.php`, karena endpoint API harus tetap dapat dieksekusi.

**API 429** — rate limit tercapai. Tunggu sesuai header `Retry-After`. Bila muncul saat
pengujian normal, periksa `api/ratelimit.json` lalu hapus file tersebut untuk mereset
(state akan dibuat ulang otomatis).

**Counter tidak berubah** — buka Console, pastikan tidak ada `Failed to fetch` /
`404` / `403` / `500` dari `api/get-counter.php` dan `api/increment-counter.php`.

**SQLite error** — pastikan ekstensi `pdo_sqlite` & `sqlite3` aktif dan folder `api/`
memiliki permission yang sesuai.

**Texture scanner tidak muncul** — periksa urutan: nama file texture cocok dengan
`map_Kd` (prioritas: nama persis → case-insensitive → basename) → path → material MTL.
Jangan langsung mengubah shader.

**Google Drive tidak menerima file** — pastikan `GAS_WEB_APP_URL` berakhiran `/exec`,
deployment memakai `Execute as: Me` dan `Who has access: Anyone`.

---

## 13. Catatan File Besar

File CAD 300–400 MB membutuhkan RAM, CPU, dan waktu parsing besar. Keberhasilannya
bergantung pada ukuran file, jumlah polygon, kompleksitas model, jumlah part, serta
kemampuan komputer/browser/GPU.

- File besar **tidak** di-resize dan **tidak** dioptimasi secara destruktif.
- Texture 2048–16384 px tidak di-resize otomatis.
- Geometri tidak disederhanakan, UV tidak dihapus, normal tidak dihitung ulang
  (hanya `computeVertexNormals()` bila normal memang tidak ada).

---

*EVO Web 3D Viewer & Texture Studio — v1.7*
