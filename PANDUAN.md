# Penyimpanan Bersama Tanda Tangan (Google Apps Script)

Agar daftar penandatangan dan tanda tangan bisa dipakai di semua browser, komputer, dan pengguna,
data disimpan di satu file JSON di **Google Drive** milik Anda lewat Google Apps Script.
Tanpa server tambahan dan gratis. Pemasangan dilakukan **sekali saja**.

## Pemasangan

1. Buka <https://script.google.com> dan klik **Proyek baru**.
2. Hapus isi `Code.gs` bawaan, lalu tempel seluruh isi file `apps-script/Code.gs` dari repo ini.
3. Ubah baris `const ACCESS_KEY = '...'` menjadi **kode rahasia buatan Anda** (misalnya 16 karakter acak). Jangan tulis kode ini di GitHub.
4. Pilih fungsi `otorisasi` di menu fungsi, klik **Jalankan**, lalu setujui izin akses Google Drive.
5. Klik **Deploy → Deployment baru → jenis: Aplikasi web**:
   - *Jalankan sebagai*: **Saya**
   - *Yang memiliki akses*: **Siapa saja** (kode akses yang melindungi data)
6. Klik **Deploy**, lalu salin **URL aplikasi web** yang berakhiran `/exec`.

## Menghubungkan aplikasi

1. Buka aplikasi, tab **Penandatangan & Data**, kartu **Penyimpanan Bersama**.
2. Tempel URL `/exec` dan kode akses, lalu klik **Hubungkan**.
3. Penandatangan yang sudah ada di browser tersebut otomatis digabung ke server (tidak ada yang dihapus).
4. Pengguna lain cukup melakukan langkah 1–2 dengan URL dan kode yang sama. Setelah itu daftar penandatangan langsung muncul.

Agar pengguna hanya perlu mengisi kode akses, isi `DEFAULT_SYNC_URL` di `index.html` dengan URL `/exec`.

## Catatan

- **Mengubah `Code.gs` kemudian:** lakukan **Deploy → Kelola deployment → Edit → Versi baru → Deploy** agar perubahan berlaku. URL tetap sama.
- **Keamanan:** siapa pun yang tahu URL **dan** kode akses dapat membaca atau mengubah tanda tangan. Bagikan kode hanya kepada tim. Mengganti kode: ubah `ACCESS_KEY`, lalu deploy versi baru.
- **Lokasi data:** file `QC TKDN - Data Master.json` di Drive pemilik script. Anda dapat mengunduhnya sebagai cadangan.
- **Akun Google Workspace:** jika organisasi membatasi akses "Siapa saja" pada aplikasi web, minta admin mengizinkannya.
- Isian formulir (nama perusahaan, centang, dll.) **tidak** disimpan di server. Hanya daftar penandatangan dan Dasar Penilaian.
