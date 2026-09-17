# 10. Keamanan File Upload

Bagian ini wajib diperhatikan ketika EVO Web 3D Viewer digunakan pada server WordPress.

Tujuan utamanya adalah memastikan file 3D yang dipilih oleh pengguna **tidak dapat digunakan sebagai file executable/server-side script**.

---

## 10.1 Prinsip Pemrosesan File

Pada EVO Web 3D Viewer, file 3D pada dasarnya diproses secara lokal di browser.

Alur utama:

```text
User memilih file
       ↓
Browser menerima File object
       ↓
JavaScript membaca ArrayBuffer
       ↓
Three.js / OpenCASCADE / OpenSKP
       ↓
Model diproses di browser
       ↓
Model ditampilkan
```

File tidak otomatis menjadi file PHP hanya karena pengguna memilih file dari komputer.

Format yang diperbolehkan:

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

Format executable/script seperti berikut tidak boleh diproses sebagai file 3D:

```text
.PHP
.PHTML
.PHP3
.PHP4
.PHP5
.PHPS
.PHAR
.JS
.HTML
.HTM
.EXE
.SH
.BAT
.CMD
```

---

# 10.2 Validasi File

Validasi file harus menggunakan whitelist format yang diperbolehkan.

Jangan menggunakan pendekatan:

```text
"Semua file selain .php boleh di-upload"
```

Gunakan pendekatan:

```text
"Hanya format 3D yang diperlukan yang diperbolehkan"
```

Whitelist:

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

Contoh:

```javascript
const ALLOWED_EXTENSIONS = [
  ".stp",
  ".step",
  ".stl",
  ".obj",
  ".mtl",
  ".skp",
  ".igs",
  ".iges",
];
```

Sebaiknya ekstensi dibandingkan dalam lowercase:

```javascript
const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
```

Kemudian:

```javascript
if (!ALLOWED_EXTENSIONS.includes(extension)) {
  throw new Error("Format file tidak didukung.");
}
```

---

# 10.3 Jangan Mengandalkan Nama File

Nama file dari pengguna tidak boleh dianggap sebagai bukti bahwa file tersebut aman.

Contoh nama yang mencurigakan:

```text
model.php
model.php.stp
model.stp.php
model.phtml.stp
```

Validasi harus tetap menggunakan whitelist.

Untuk file yang benar-benar diproses secara lokal, file tersebut tidak akan dieksekusi oleh Apache/PHP karena hanya dibaca sebagai data oleh JavaScript.

---

# 10.4 Jika File Disimpan ke Server

Jika pada tahap berikutnya sistem memiliki fitur upload server-side, misalnya:

```text
Browser
   ↓
POST /upload
   ↓
PHP
   ↓
Server menyimpan file
```

maka keamanan harus ditingkatkan.

**Jangan menyimpan file upload ke folder yang dapat mengeksekusi PHP.**

Contoh struktur:

```text
public_html/
│
├── stp-viewer/
│   ├── index.html
│   ├── api/
│   └── libs/
│
└── uploads/
```

Folder `uploads/` harus diperlakukan sebagai **data storage**, bukan sebagai folder aplikasi.

---

# 10.5 Blokir Eksekusi PHP pada Folder Upload

Jika folder upload berada di dalam web root, tambahkan `.htaccess` pada folder tersebut.

Contoh:

```apache
# ============================================================
# EVO Web 3D Viewer - Upload Directory Security
# ============================================================

Options -Indexes

<FilesMatch "\.(php|php3|php4|php5|php7|php8|phtml|phar|phps)$">
    Order Allow,Deny
    Deny from all
</FilesMatch>

<FilesMatch "\.(cgi|pl|py|sh|bash|bin|exe|bat|cmd)$">
    Order Allow,Deny
    Deny from all
</FilesMatch>
```

Tujuannya adalah mencegah file seperti:

```text
shell.php
upload.php
cmd.php
backdoor.php
test.phtml
malicious.phar
```

dieksekusi oleh server.

> Konfigurasi `.htaccess` harus disesuaikan dengan versi Apache/server yang digunakan. Untuk Apache 2.4, konfigurasi `Require all denied` dapat digunakan sebagai alternatif modern.

Contoh Apache 2.4:

```apache
Options -Indexes

<FilesMatch "\.(php|php3|php4|php5|php7|php8|phtml|phar|phps)$">
    Require all denied
</FilesMatch>

<FilesMatch "\.(cgi|pl|py|sh|bash|bin|exe|bat|cmd)$">
    Require all denied
</FilesMatch>
```

---

# 10.6 Rekomendasi Lebih Aman: Simpan di Luar Web Root

Jika server memungkinkan, file upload sebaiknya disimpan di luar folder yang dapat diakses langsung melalui browser.

Contoh:

```text
/home/user/
│
├── public_html/
│   └── stp-viewer/
│
└── private_uploads/
```

Dengan struktur tersebut:

```text
Browser
   ↓
Tidak dapat mengakses
private_uploads/
```

PHP dapat membaca file jika memang diperlukan, tetapi file tidak tersedia sebagai URL publik.

Ini merupakan pendekatan yang lebih aman dibandingkan menyimpan upload di:

```text
public_html/uploads/
```

---

# 10.7 Jangan Menjalankan File Upload

File yang diterima sistem harus diperlakukan sebagai **data**, bukan sebagai program.

Jangan melakukan:

```php
include($uploaded_file);
require($uploaded_file);
eval($uploaded_file);
```

dan jangan menjalankan file upload melalui:

```php
shell_exec();
exec();
system();
passthru();
```

File 3D harus dibaca sebagai data untuk kebutuhan parsing, bukan dieksekusi.

---

# 10.8 Validasi Ukuran File

Ukuran file juga harus dibatasi.

Viewer menggunakan batas ukuran file sesuai konfigurasi aplikasi.

Contoh:

```javascript
const MAX_FILE_SIZE_MB = 100;
```

Jika file melebihi batas:

```text
File dipilih
    ↓
Cek ukuran
    ↓
> batas
    ↓
Tolak
```

Hal ini membantu mengurangi:

- penggunaan RAM berlebihan;
- CPU exhaustion;
- browser crash;
- WebAssembly memory exhaustion;
- resource abuse.

Untuk file CAD berukuran besar, batas dapat dinaikkan setelah pengujian perangkat kantor dilakukan.

---

# 10.9 Jangan Percaya MIME Type Saja

MIME type dari browser tidak boleh dijadikan satu-satunya mekanisme keamanan.

Contoh:

```javascript
file.type;
```

dapat membantu validasi, tetapi tetap gunakan:

```text
Extension whitelist
+
File size validation
+
Parsing validation
```

Jika file tidak dapat diproses oleh parser yang sesuai, file harus ditolak.

---

# 10.10 Validasi di Server Jika Ada Server Upload

Jika suatu saat upload server-side ditambahkan, validasi harus dilakukan ulang di server.

Jangan hanya melakukan:

```text
Browser validation
```

karena validasi JavaScript dapat dilewati oleh attacker.

Gunakan:

```text
Browser
   ↓
Client validation
   ↓
Server
   ↓
Server validation
   ↓
Storage
```

Server harus memeriksa:

- ukuran file;
- ekstensi;
- MIME/type;
- format yang diperbolehkan;
- nama file;
- lokasi penyimpanan;
- izin file;
- kemungkinan file executable.

---

# 10.11 Jangan Menggunakan Nama File User sebagai Path

Hindari:

```php
$path = "uploads/" . $_FILES["file"]["name"];
```

Nama file dari user dapat mengandung karakter atau path yang tidak diinginkan.

Gunakan nama file internal yang dibuat server, misalnya:

```text
a83f9c21_model.stp
```

atau UUID.

Nama asli dapat disimpan sebagai metadata/database jika memang diperlukan.

---

# 10.12 Path Traversal

Jangan memberikan user kemampuan menentukan lokasi penyimpanan.

Contoh yang harus ditolak:

```text
../../index.php
../../../wp-config.php
```

Server harus menentukan sendiri direktori penyimpanan.

User hanya memberikan file, bukan lokasi penyimpanan.

---

# 10.13 Perlindungan database.sqlite

File:

```text
api/database.sqlite
```

berisi data aplikasi dan tidak boleh dapat di-download melalui browser.

URL seperti:

```text
https://domain.com/stp-viewer/v1.6/api/database.sqlite
```

harus menghasilkan:

```text
403 Forbidden
```

atau response lain yang tidak memberikan isi database.

`.htaccess` pada root/API harus tetap memblokir akses terhadap:

```text
*.sqlite
*.sql
*.env
*.log
```

---

# 10.14 Jangan Menyimpan Password di index.html

Jangan menyimpan:

```text
Database password
API secret
Private key
Service account credential
Password Google
Secret token
```

di:

```text
index.html
```

atau JavaScript frontend.

Semua informasi rahasia harus berada di sisi server.

---

# 10.15 Google Drive Upload

Jika Google Drive belum digunakan:

```javascript
const GAS_WEB_APP_URL = "";
```

biarkan kosong.

Dengan kondisi tersebut, fungsi background upload tidak mengirim file ke Google Apps Script.

Jika Google Drive diaktifkan, file akan keluar dari browser menuju endpoint Google Apps Script.

Sebelum digunakan production, pastikan:

- endpoint hanya menerima request yang diperlukan;
- validasi file diterapkan;
- ukuran file dibatasi;
- mekanisme chunk upload telah diuji;
- chunk tidak dapat digunakan untuk menjalankan script;
- akses Google Drive dibatasi sesuai kebutuhan.

---

# 10.16 Prinsip Keamanan Utama

Gunakan prinsip:

```text
ALLOWLIST
```

bukan:

```text
BLOCKLIST
```

Artinya:

### Salah

```text
Izinkan semua file
kecuali PHP
```

### Benar

```text
Izinkan hanya:

STP
STEP
STL
OBJ
MTL
SKP
IGS
IGES
```

Semua format lainnya ditolak.

---

# 10.17 Checklist Keamanan Upload

Sebelum deployment WordPress, pastikan:

- [ ] File format menggunakan whitelist.
- [ ] `.php` tidak termasuk format yang diperbolehkan.
- [ ] `.phtml` tidak termasuk format yang diperbolehkan.
- [ ] `.phar` tidak termasuk format yang diperbolehkan.
- [ ] File executable ditolak.
- [ ] Ukuran file memiliki batas.
- [ ] File tidak dieksekusi oleh PHP.
- [ ] Folder upload tidak mengizinkan eksekusi PHP.
- [ ] `database.sqlite` tidak dapat di-download.
- [ ] `.env` tidak dapat diakses.
- [ ] `.sql` tidak dapat diakses.
- [ ] `.log` tidak dapat diakses.
- [ ] Nama file user tidak digunakan langsung sebagai system path.
- [ ] Path traversal dicegah.
- [ ] Validasi server diterapkan jika upload server-side digunakan.
- [ ] Secret/API key tidak disimpan di frontend.
- [ ] Google Drive hanya diaktifkan jika sudah dikonfigurasi dengan benar.

---

# 10.18 Catatan untuk EVO Web 3D Viewer

Pada versi saat ini, file 3D diproses menggunakan browser:

```text
File 3D
   ↓
Browser
   ↓
JavaScript
   ↓
Three.js / WebAssembly
   ↓
3D Model
```

Karena itu, risiko **file upload menjadi PHP Web Shell pada server** jauh lebih kecil dibandingkan aplikasi yang menerima dan menyimpan file upload langsung ke web server.

Namun apabila fitur upload server-side atau Google Drive diaktifkan pada tahap berikutnya, seluruh aturan keamanan pada bagian ini harus tetap diterapkan.

**File 3D harus selalu diperlakukan sebagai data, bukan executable code.**
