# 🚀 EVO Web 3D Viewer v1.6 - Panduan Deployment

Selamat datang di *source code* **EVO Web 3D Viewer v1.6**. File dan folder di dalam direktori ini sudah siap untuk langsung di-*publish* ke server atau di-deploy ke dalam sistem WordPress Anda. 

Dokumen ini ditulis khusus untuk Tim Web Developer agar proses deployment berjalan lancar, terutama terkait manajemen **Database**, penanganan **File Besar (300-400MB)**, dan **Integrasi Google Drive**.

---

## 📂 1. Penjelasan Struktur Direktori

```text
v1.6/
├── index.html                 # Halaman utama aplikasi 3D Viewer (UI & Logic)
├── api/                       # Endpoint PHP untuk komunikasi ke database
│   ├── db-config.php          # Konfigurasi database cerdas (Auto-switch WP/SQLite)
│   ├── database.sqlite        # Otomatis terbuat jika berjalan di local (Non-WP)
│   └── ...                    # Endpoint riwayat dan counter lainnya
├── libs/                      # Pustaka WebAssembly (occt-import-js, three.js)
├── google_apps_script_setup.js # Script integrasi Google Drive & Sheet
└── README.md                  # Panduan ini
```

---

## 🗄️ 2. Konfigurasi Database (Otomatis)

Kabar baik untuk web developer: **Sistem database di aplikasi ini bersifat Auto-Detect.**

- **Untuk Deployment di WordPress (Production):**
  Jika Anda meng-upload direktori ini ke dalam environment WordPress, file `api/db-config.php` akan otomatis mendeteksi keberadaan objek `$wpdb`. Skrip akan langsung membuat tabel history (`upload_history` & `global_counter`) ke dalam database MySQL bawaan WordPress Anda secara otomatis. **Tidak perlu setup kredensial MySQL secara manual!**
- **Untuk Testing di Localhost (Development):**
  Jika Anda menjalankan ini di XAMPP/Laragon biasa tanpa WordPress, skrip akan otomatis melakukan *fallback* menggunakan **SQLite**. File `database.sqlite` akan terbuat secara otomatis di dalam folder `api/`.

> **Catatan:** Pastikan folder `api/` memiliki *permission* write (`chmod 755` atau `775`) agar PHP bisa membuat file SQLite saat dijalankan di local.

---

## ☁️ 3. Integrasi Google Drive & Google Sheets (Wajib Setup)

Aplikasi ini dirancang untuk menerima file 3D berukuran raksasa (300-400 MB). Jika di-upload menggunakan PHP biasa di server web/WP, biasanya akan terkena limit `upload_max_filesize` atau *timeout*. 

Oleh karena itu, sistem menggunakan metode **Background Chunked Upload langsung dari Browser ke Google Drive via Google Apps Script (GAS)**.

**Langkah Setup Google Apps Script:**
1. Buka file `google_apps_script_setup.js` yang ada di folder ini.
2. Ikuti instruksi di dalam komentar file tersebut untuk membuat **Web App** di [script.google.com](https://script.google.com).
3. Anda akan diminta memasukkan ID Folder Drive dan ID Spreadsheet Anda di script tersebut.
4. Setelah di-deploy dengan opsi **"Anyone can access"**, Anda akan mendapatkan **Web App URL** (berakhiran `/exec`).
5. Buka file `index.html`, cari baris kode berikut (sekitar baris 3745):
   ```javascript
   const GAS_WEB_APP_URL = '';
   ```
6. Masukkan URL yang Anda dapatkan tadi ke dalam variabel tersebut. Contoh:
   ```javascript
   const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycby.../exec';
   ```
7. Selesai! Sekarang setiap kali user nge-drop file 3D, file tersebut otomatis terpotong (per 4MB) dan diunggah ke Google Drive kantor secara asinkron (background).

---

## ⚡ 4. Optimasi File Besar (Anti-Freeze Browser)

Membuka file CAD 400MB di memori browser (WebAssembly) sangat rentan menyebabkan browser *crash/hang*. Untuk mencegah ini, kami telah melakukan optimasi pada file `index.html`.

- **Geometri Disempurnakan (Downsampling):** Parameter resolusi WebAssembly (linear dan angular deflection) disetel lebih longgar `0.5` agar jumlah mesh (*polygon count*) yang dirender ke layar jauh lebih ringan.
- **Kualitas Tetap Terjaga:** Hanya tampilan di web saja yang diringankan. File asli berukuran penuh (300-400 MB) tetap aman dan ter-upload secara orisinal tanpa kompresi ke Google Drive.
- **Background Task:** User dapat memutar-mutar (zoom, pan) model 3D di layar secara instan, sementara proses upload file 400MB berjalan di *background* menggunakan *Fetch API Chunking*.

---

## 🛠️ 5. Cara Menjalankan

1. Ekstrak folder ini ke dalam server Anda (htdocs, /var/www/html, atau folder theme/plugin WordPress).
2. Pastikan file `google_apps_script_setup.js` sudah di-setup dan URL-nya dimasukkan ke `index.html`.
3. Buka URL tujuan Anda di browser (misal: `http://localhost/stp-viewer/v1.6/index.html` atau URL website WordPress Anda).
4. Selesai! Web 3D Viewer sudah siap digunakan.

---
*Dibuat khusus untuk project EVO Web 3D Viewer.*
