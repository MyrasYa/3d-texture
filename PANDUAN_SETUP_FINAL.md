# EVO Web 3D Viewer v1.6

## Panduan Setup, Konfigurasi, Testing, dan Deployment

Dokumen ini merupakan panduan penggunaan dan deployment **EVO Web 3D Viewer v1.6**.

Aplikasi ini merupakan web-based 3D viewer yang digunakan untuk membuka dan memvisualisasikan beberapa format file 3D/CAD secara lokal melalui browser.

> **Status integrasi Google Drive:** Opsional / dapat dikonfigurasi belakangan.
>
> Aplikasi tetap dapat digunakan tanpa integrasi Google Drive dan Google Sheets.

---

# 1. Gambaran Umum

EVO Web 3D Viewer v1.6 memiliki fungsi utama:

- Membuka file 3D/CAD melalui browser.
- Visualisasi model 3D menggunakan Three.js.
- Mendukung beberapa format file.
- Pemrosesan file CAD menggunakan WebAssembly.
- Menampilkan dimensi objek.
- Bounding Box.
- CAD Edges.
- Grid Floor.
- Section/Cut View.
- Estimasi berat.
- Analisis support complexity.
- Riwayat upload.
- Global upload counter.
- Optimasi file berukuran besar.
- Dukungan upload background ke Google Drive melalui Google Apps Script.

Format file yang didukung:

```text
.STP
.STEP
.STL
.OBJ
.MTL
.SKP
.IGS
.IGES
```

---

# 2. Struktur Folder

Struktur utama project:

```text
v1.6/
│
├── index.html
│
├── api/
│   ├── db-config.php
│   ├── database.sqlite
│   ├── get-counter.php
│   ├── increment-counter.php
│   ├── upload-history.php
│   ├── cors-helper.php
│   └── .htaccess
│
├── libs/
│   ├── three.js
│   ├── OrbitControls
│   ├── occt-import-js
│   ├── OpenSKP
│   └── library lainnya
│
├── sample/
│   ├── sample_box.stp
│   └── sample_cube.stl
│
├── google_apps_script_setup.js
│
├── PANDUAN_SETUP.md
│
└── .htaccess
```

---

# 3. Persyaratan Sistem

## Browser

Disarankan menggunakan browser modern:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox

Chrome/Edge direkomendasikan untuk pengujian utama karena aplikasi menggunakan:

- WebGL
- WebAssembly
- File API
- Fetch API
- JavaScript modern

---

## Server Lokal

Aplikasi menggunakan PHP untuk beberapa API.

Server lokal yang dapat digunakan:

- Laragon
- XAMPP
- Apache
- Web server lain yang mendukung PHP

PHP digunakan untuk:

```text
api/get-counter.php
api/increment-counter.php
api/upload-history.php
```

---

# 4. Cara Menjalankan di Localhost

## Opsi A — Laragon

Letakkan folder project ke:

```text
C:\laragon\www\stp-viewer\
```

Contoh:

```text
C:\laragon\www\stp-viewer\v1.6\
```

Kemudian jalankan:

```text
Laragon
    ↓
Start All
```

Buka browser:

```text
http://localhost/stp-viewer/v1.6/
```

atau:

```text
http://localhost/stp-viewer/v1.6/index.html
```

---

## Opsi B — XAMPP

Letakkan project ke:

```text
C:\xampp\htdocs\stp-viewer\
```

Kemudian aktifkan:

```text
Apache
```

Buka:

```text
http://localhost/stp-viewer/v1.6/
```

---

# 5. Jangan Membuka index.html Secara Langsung

Hindari membuka:

```text
file:///C:/.../index.html
```

Gunakan web server lokal:

```text
http://localhost/...
```

Hal ini penting karena aplikasi menggunakan:

- PHP API
- WebAssembly
- Fetch
- Local file processing
- library eksternal

---

# 6. Database

EVO Web 3D Viewer menggunakan sistem database yang dapat bekerja dalam dua environment.

## Localhost Non-WordPress

Aplikasi menggunakan:

```text
SQLite
```

Database:

```text
api/database.sqlite
```

Database akan digunakan untuk:

- Upload history
- Global upload counter

---

## WordPress

Jika project dijalankan dalam environment WordPress dan `$wpdb` tersedia, konfigurasi database dapat menggunakan:

```text
MySQL WordPress
```

Tidak perlu membuat kredensial MySQL tambahan apabila project berjalan menggunakan database WordPress yang sudah tersedia.

---

# 7. SQLite Localhost

Pada environment localhost biasa, database SQLite digunakan.

File:

```text
api/database.sqlite
```

Pastikan PHP memiliki extension:

```text
pdo_sqlite
sqlite3
```

Untuk mengecek extension PHP:

```bash
php -m
```

Pastikan terdapat:

```text
PDO
pdo_sqlite
sqlite3
```

Jika database belum tersedia, konfigurasi `db-config.php` akan menangani proses inisialisasi database sesuai konfigurasi project.

---

# 8. API Endpoint

API utama:

```text
api/get-counter.php
api/increment-counter.php
api/upload-history.php
```

## Get Counter

Endpoint:

```text
GET /api/get-counter.php
```

Contoh:

```text
http://localhost/stp-viewer/v1.6/api/get-counter.php
```

Response:

```json
{
  "success": true,
  "counter": 52403,
  "last_updated": "2026-09-17 07:25:52"
}
```

---

## Increment Counter

Endpoint:

```text
POST /api/increment-counter.php
```

Digunakan ketika file berhasil diproses.

---

## Upload History

Endpoint:

```text
POST /api/upload-history.php
```

Data yang dapat disimpan:

```text
file_name
file_type
file_size_mb
dimensions_x_mm
dimensions_y_mm
dimensions_z_mm
volume_cm3
material_used
estimated_weight_gram
support_complexity
```

---

# 9. Pengujian Database

Sebelum melakukan deployment, pastikan endpoint dapat diakses.

### Test Counter

Buka:

```text
http://localhost/stp-viewer/v1.6/api/get-counter.php
```

Jika berhasil, response harus memiliki:

```json
"success": true
```

Kemudian lakukan upload file melalui viewer.

Pastikan counter bertambah.

---

# 10. Pengujian Viewer

Setelah website berjalan, lakukan pengujian berikut.

## STL

1. Klik Open File.
2. Pilih file `.stl`.
3. Pastikan model muncul.
4. Pastikan dapat:
   - Rotate
   - Zoom
   - Pan

5. Test Grid.
6. Test Bounding Box.
7. Test CAD Edges.
8. Test Reset View.

---

## STP / STEP

1. Pilih file `.stp` atau `.step`.
2. Tunggu proses WebAssembly.
3. Pastikan model muncul.
4. Pastikan dimensi terbaca.
5. Pastikan volume dapat dihitung jika model tertutup.
6. Test CAD Edges.
7. Test Bounding Box.
8. Test Reset View.

---

## IGS / IGES

1. Pilih `.igs` atau `.iges`.
2. Tunggu proses WebAssembly.
3. Pastikan model muncul.
4. Test rotate/zoom/pan.
5. Test dimensi.
6. Test bounding box.

---

## OBJ + MTL

Untuk model OBJ yang memiliki material:

```text
model.obj
model.mtl
texture.jpg
```

Pilih file OBJ dan MTL secara bersamaan apabila diperlukan.

Pastikan:

- Model muncul.
- Material terbaca.
- Texture/material tidak menyebabkan error.

---

## SKP

Pilih:

```text
model.skp
```

Kemudian pastikan:

- Model berhasil dibaca.
- Model tampil.
- Dimensi dapat dihitung.
- CAD edges dapat ditampilkan.

---

# 11. Pengujian Replace Model

Fitur penting yang harus diuji:

```text
File A
  ↓
Tampil

File B
  ↓
File A dihapus dari scene
  ↓
File B tampil
```

Pengujian:

1. Buka file pertama.
2. Pastikan model muncul.
3. Jangan reload browser.
4. Klik Open File lagi.
5. Pilih file kedua.
6. Pastikan file pertama sudah tidak tampil.
7. Pastikan file kedua menjadi model aktif.

Recent file/history tidak boleh ikut terhapus hanya karena model aktif diganti.

---

# 12. Reset View

Tombol:

```text
Reset View
```

digunakan untuk mengembalikan posisi kamera.

Reset View **tidak dimaksudkan untuk menghapus file dari recent/history**.

Model aktif tetap dapat ditampilkan setelah kamera di-reset.

---

# 13. File Besar

Aplikasi memiliki mekanisme optimasi untuk file besar.

Konfigurasi saat ini menggunakan batas optimasi sekitar:

```text
> 50 MB
```

Optimasi bertujuan mengurangi beban rendering browser.

Contoh:

```text
File asli
400 MB
    ↓
Browser membaca file
    ↓
Geometry processing
    ↓
Simplification
    ↓
Rendering lebih ringan
```

File asli tidak dimodifikasi oleh proses visualisasi.

---

# 14. Catatan File 300–400 MB

File CAD berukuran besar dapat membutuhkan:

- RAM tinggi
- CPU tinggi
- waktu parsing lebih lama
- WebAssembly processing lebih lama
- GPU/WebGL lebih berat

Oleh karena itu, keberhasilan membuka file besar bergantung pada:

- ukuran file
- jumlah polygon/triangle
- kompleksitas model
- jumlah part
- kemampuan komputer
- browser
- GPU
- RAM

Optimasi di viewer hanya membantu mengurangi beban rendering/geometry.

---

# 15. Support Structure Complexity

Viewer memiliki analisis:

```text
LOW
MEDIUM
HIGH
EXTREME
```

Tujuan fitur ini adalah memberikan estimasi tingkat kompleksitas support pada proses 3D printing.

Interpretasi umum:

```text
LOW
Sedikit atau hampir tidak ada area yang berpotensi membutuhkan support.

MEDIUM
Terdapat beberapa area overhang.

HIGH
Terdapat cukup banyak area overhang atau bentuk yang membutuhkan perhatian.

EXTREME
Area overhang cukup dominan dan model berpotensi membutuhkan struktur support yang signifikan.
```

> Nilai ini merupakan estimasi berbasis geometri, bukan simulasi slicing printer secara penuh.

Hasil dapat berbeda dengan software slicer seperti Bambu Studio, PrusaSlicer, Cura, atau software lainnya.

---

# 16. Weight Estimation

Viewer memiliki fitur estimasi berat.

Parameter yang digunakan antara lain:

- Material
- Density
- Infill
- Support
- Volume model

Hasil:

```text
Volume
Estimated Weight
```

Hasil merupakan estimasi dan bukan pengukuran berat aktual.

Perbedaan dapat terjadi karena:

- infill pattern
- wall/perimeter
- support structure
- printer settings
- material aktual
- toleransi slicing
- model tidak watertight

---

# 17. Google Drive & Google Sheets

## Status

Integrasi Google Drive **tidak wajib diaktifkan saat pertama kali menjalankan aplikasi**.

Viewer tetap dapat digunakan tanpa Google Apps Script.

Konfigurasi:

```js
const GAS_WEB_APP_URL = "";
```

Jika kosong, proses upload Google Drive tidak dijalankan.

---

# 18. File Google Apps Script

File:

```text
google_apps_script_setup.js
```

digunakan untuk integrasi:

```text
Browser
   ↓
Google Apps Script
   ↓
Google Drive
   ↓
Google Sheets
```

Integrasi ini dapat dilakukan setelah core viewer selesai diuji.

---

# 19. Setup Google Drive

Jika integrasi sudah diperlukan:

### Step 1

Buka:

```text
https://script.google.com/
```

Buat project baru.

---

### Step 2

Masukkan kode dari:

```text
google_apps_script_setup.js
```

---

### Step 3

Ganti:

```js
const TARGET_FOLDER_ID = "GANTI_DENGAN_ID_FOLDER_DRIVE_ANDA";
```

dengan ID folder Google Drive.

Contoh URL:

```text
https://drive.google.com/drive/folders/XXXXXXXXXXXX
```

ID folder adalah:

```text
XXXXXXXXXXXX
```

---

### Step 4

Ganti:

```js
const HISTORY_SHEET_ID = "GANTI_DENGAN_ID_SPREADSHEET_ANDA";
```

dengan ID Google Spreadsheet.

Contoh URL:

```text
https://docs.google.com/spreadsheets/d/XXXXXXXXXXXX/edit
```

ID spreadsheet adalah:

```text
XXXXXXXXXXXX
```

---

# 20. Deploy Google Apps Script

Pada Google Apps Script:

```text
Deploy
    ↓
New deployment
    ↓
Select type: Web app
```

Konfigurasi:

```text
Execute as:
Me

Who has access:
Anyone
```

Kemudian deploy.

Google akan memberikan URL:

```text
https://script.google.com/macros/s/XXXXXXXXXXXX/exec
```

---

# 21. Masukkan URL GAS ke Viewer

Buka:

```text
index.html
```

Cari:

```js
const GAS_WEB_APP_URL = "";
```

Masukkan URL Web App:

```js
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/XXXXXXXXXXXX/exec";
```

Setelah itu reload aplikasi.

---

# 22. Background Upload

Upload Google Drive dirancang berjalan di background.

Alur:

```text
User memilih file
        ↓
Viewer mulai memproses model
        ↓
Upload Google Drive berjalan di background
        ↓
Viewer tetap dapat memproses model
```

File besar dikirim menggunakan chunk.

Konfigurasi saat ini:

```text
Chunk size = 4 MB
```

---

# 23. Catatan Penting Chunked Upload

Implementasi Google Apps Script saat ini menyimpan chunk file secara terpisah untuk file besar.

Contoh:

```text
model.step.part0
model.step.part1
model.step.part2
model.step.part3
```

Untuk file yang lebih kecil dari satu chunk, file dapat dibuat sebagai satu file.

> **PENTING:** Implementasi saat ini belum boleh dianggap sebagai sistem final untuk menggabungkan chunk menjadi satu file 300–400 MB secara otomatis.

Sebelum digunakan sebagai sistem production penuh, mekanisme:

```text
Chunk Upload
      ↓
Chunk Storage
      ↓
Chunk Merge
      ↓
Final File
```

perlu diuji dan disesuaikan dengan batasan Google Apps Script dan Google Drive.

---

# 24. Google Drive Belum Dikonfigurasi?

Tidak masalah.

Jika belum diperlukan:

```js
const GAS_WEB_APP_URL = "";
```

Biarkan kosong.

Core viewer tetap dapat digunakan untuk:

```text
STP
STEP
STL
OBJ
MTL
SKP
IGS
IGES
```

serta:

```text
3D visualization
Dimension
Bounding Box
CAD Edges
Grid
Section Cut
Weight Estimation
Support Analysis
Upload Counter
Upload History
```

Google Drive dapat dikonfigurasi kemudian.

---

# 25. Security

Jangan menyimpan informasi sensitif di dalam:

```text
index.html
```

atau JavaScript client-side.

Jangan memasukkan:

```text
password
API key rahasia
database password
private token
service account credential
```

ke dalam source code frontend.

Google Apps Script URL dapat berada di frontend sebagai endpoint, tetapi akses dan validasi di sisi server tetap harus diperhatikan.

Database SQLite juga tidak boleh dapat di-download langsung melalui browser.

---

# 26. File yang Tidak Boleh Dipublikasikan

Beberapa file konfigurasi/data harus dilindungi, terutama:

```text
database.sqlite
.env
*.sql
*.log
credential files
private keys
```

Pastikan konfigurasi `.htaccess` tetap diterapkan ketika deployment.

---

# 27. Checklist Sebelum Deployment

## Viewer

- [ ] index.html dapat dibuka
- [ ] Three.js berhasil dimuat
- [ ] OrbitControls berhasil
- [ ] OpenCASCADE WebAssembly berhasil
- [ ] STL dapat dibuka
- [ ] STP dapat dibuka
- [ ] STEP dapat dibuka
- [ ] OBJ dapat dibuka
- [ ] MTL dapat diproses
- [ ] SKP dapat dibuka
- [ ] IGS dapat dibuka
- [ ] IGES dapat dibuka
- [ ] Reset View bekerja
- [ ] Open File kedua tidak membutuhkan reload
- [ ] Model lama terhapus ketika model baru dibuka
- [ ] Recent/history tetap tersedia

---

## UI

- [ ] Grid Floor
- [ ] Bounding Box
- [ ] CAD Edges
- [ ] Section Cut
- [ ] Unit
- [ ] Decimal
- [ ] Dimension
- [ ] Weight Estimation
- [ ] Support Complexity
- [ ] Language
- [ ] Share
- [ ] Footer

---

## Backend

- [ ] SQLite bekerja
- [ ] Counter API bekerja
- [ ] Increment Counter bekerja
- [ ] Upload History bekerja
- [ ] API tidak menghasilkan 403
- [ ] database.sqlite tidak dapat diakses langsung
- [ ] PHP error tidak muncul di frontend

---

## Google Drive

Jika belum diperlukan:

- [ ] GAS boleh belum dikonfigurasi
- [ ] `GAS_WEB_APP_URL` tetap kosong

Jika sudah diperlukan:

- [ ] Folder Drive dibuat
- [ ] Spreadsheet dibuat
- [ ] TARGET_FOLDER_ID benar
- [ ] HISTORY_SHEET_ID benar
- [ ] GAS berhasil deploy
- [ ] URL `/exec` benar
- [ ] Browser dapat mengirim request
- [ ] File masuk ke Drive
- [ ] History masuk ke Spreadsheet

---

# 28. Troubleshooting

## Model tidak muncul

Buka:

```text
F12
    ↓
Console
```

Periksa error JavaScript.

Pastikan library:

```text
Three.js
OCCT
OpenSKP
OBJLoader
MTLLoader
STLLoader
```

berhasil dimuat.

---

## WebAssembly error

Periksa file:

```text
libs/occt-import-js.js
libs/*.wasm
```

Pastikan path sesuai dengan konfigurasi:

```js
locateFile;
```

dan file dapat diakses oleh browser.

---

## API 403

Periksa:

```text
api/.htaccess
```

Pastikan file PHP API tidak diblokir.

Jangan menggunakan konfigurasi yang memblokir seluruh:

```apache
<Files "*.php">
    Deny from all
</Files>
```

karena endpoint API harus dapat dieksekusi.

---

## Counter tidak berubah

Periksa:

```text
api/get-counter.php
api/increment-counter.php
```

Kemudian buka Console browser.

Pastikan tidak terdapat:

```text
Failed to fetch
404
403
500
```

---

## SQLite error

Pastikan PHP memiliki:

```text
pdo_sqlite
sqlite3
```

dan folder:

```text
api/
```

memiliki permission yang sesuai.

---

## Google Drive tidak menerima file

Periksa:

```js
const GAS_WEB_APP_URL = "...";
```

Pastikan URL berakhiran:

```text
/exec
```

Kemudian cek deployment Google Apps Script.

Pastikan:

```text
Execute as: Me
Who has access: Anyone
```

---

# 29. Deployment ke WordPress

Project dapat ditempatkan dalam environment WordPress.

Contoh:

```text
WordPress
└── project
    └── stp-viewer
        └── v1.6
            ├── index.html
            ├── api/
            └── libs/
```

Pada environment WordPress, `db-config.php` dapat mendeteksi `$wpdb`.

Database dapat menggunakan MySQL WordPress.

Pastikan API PHP tidak diblokir oleh konfigurasi server/WordPress.

---

# 30. Prinsip Arsitektur

Secara umum aplikasi terdiri dari:

```text
                    EVO WEB 3D VIEWER
                           │
              ┌────────────┴────────────┐
              │                         │
          FRONTEND                  BACKEND
              │                         │
          index.html                PHP API
              │                         │
       ┌──────┼──────┐             ┌────┴────┐
       │      │      │             │         │
     Three  OCCT   OpenSKP       SQLite   MySQL
       │
       └───────────────┐
                       │
                 3D Processing
                       │
                Browser / WebGL
```

Google Drive merupakan integrasi tambahan:

```text
                    FRONTEND
                       │
                       │ Background Upload
                       ▼
                Google Apps Script
                       │
                ┌──────┴──────┐
                ▼             ▼
         Google Drive    Google Sheets
```

---

# 31. Status Project

Status komponen dapat dicatat menggunakan format berikut:

```text
Core Viewer              : Aktif
STL                      : Tested
STP                      : Tested
STEP                     : Development / Testing
IGS                      : Development / Testing
OBJ / MTL                : Development / Testing
SKP                      : Development / Testing
SQLite                   : Aktif
Upload Counter           : Aktif
Upload History           : Aktif
Google Drive             : Opsional / Belum wajib
Google Sheets            : Opsional / Belum wajib
```

Status tersebut perlu diperbarui kembali setelah testing terbaru.

---

# 32. Urutan Pengembangan yang Disarankan

Urutan pengerjaan project:

```text
1. Core 3D Viewer
       ↓
2. File Format Support
       ↓
3. Model Replacement / Memory Management
       ↓
4. Dimension & Bounding Box
       ↓
5. Support Analysis
       ↓
6. Weight Estimation
       ↓
7. PHP API
       ↓
8. SQLite / WordPress Database
       ↓
9. Testing
       ↓
10. Google Drive Integration
       ↓
11. Google Sheets Integration
       ↓
12. Production Deployment
```

Google Drive **tidak harus diselesaikan sebelum core viewer selesai**.

---

# 33. File Konfigurasi Google Apps Script

File:

```text
google_apps_script_setup.js
```

hanya merupakan template integrasi.

Sebelum deployment production, ganti:

```js
TARGET_FOLDER_ID;
HISTORY_SHEET_ID;
```

dengan konfigurasi sebenarnya.

Jangan menyimpan ID atau konfigurasi sensitif di dokumentasi publik apabila tidak diperlukan.

---

# 34. Kontak / Maintenance

Jika terjadi masalah setelah deployment, informasi berikut sebaiknya dikumpulkan:

```text
Browser:
Browser Version:
Operating System:
File Format:
File Size:
File Name:
Error Console:
HTTP Status:
Screenshot:
```

Contoh laporan:

```text
Browser:
Google Chrome

File:
example.step

Size:
125 MB

Problem:
Model tidak muncul setelah loading 100%.

Console:
[copy error dari F12 Console]
```

Informasi tersebut akan mempermudah proses debugging.

---

# 35. Ringkasan Cepat

Untuk menjalankan project secara lokal:

```text
1. Install Laragon/XAMPP
2. Masukkan folder v1.6 ke web root
3. Jalankan Apache
4. Buka:

http://localhost/stp-viewer/v1.6/

5. Test file 3D
6. Test API
```

Google Drive:

```text
BELUM PERLU
```

Jika nanti sudah diperlukan:

```text
Google Drive Folder
        +
Google Spreadsheet
        ↓
Google Apps Script
        ↓
Deploy Web App
        ↓
Copy /exec URL
        ↓
index.html
        ↓
GAS_WEB_APP_URL
```

---

# 36. Kesimpulan

EVO Web 3D Viewer v1.6 dapat dijalankan tanpa integrasi Google Drive.

Komponen utama viewer dan API lokal dapat diuji terlebih dahulu.

Integrasi Google Drive dan Google Sheets merupakan tahap lanjutan yang dapat dilakukan setelah:

- viewer stabil,
- seluruh format utama selesai diuji,
- file replacement berjalan,
- API database stabil,
- dan kebutuhan deployment kantor sudah final.

**Prioritas saat ini adalah memastikan core viewer stabil sebelum mengaktifkan integrasi eksternal.**
