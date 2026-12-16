# Kopi Kita — Teman Cerita

Website responsif Kopi Kita menggunakan HTML, CSS, dan JavaScript. Konten halamannya statis; satu Vercel Function menangani webhook WhatsApp Business untuk mengirim QRIS setelah pelanggan mengirim pesanan.

## Isi project

- `index.html` — pengarah dari alamat utama situs ke beranda
- `pages/index.html` — halaman utama
- `pages/menu.html` — katalog menu dan keranjang
- `pages/rsvp.html` — formulir pesan dan reservasi
- `pages/space.html` — informasi ruang kedai
- `pages/about.html` — informasi tentang Kopi Kita
- `pages/promo.html` — halaman promo dan klaim voucher
- `pages/contact.html` — kontak, peta, dan formulir masukan
- `pages/panduan.html` — ketentuan pemesanan, voucher, dan kebijakan privasi
- `api/whatsapp-webhook.mjs` — verifikasi webhook Meta dan pengiriman QRIS
- `assets/images/kopi-kita-qris.jpeg` — gambar QRIS pembayaran
- `style.css`, `pages/menu.css` — styling website
- `script.js`, `pages/menu.js` — interaksi dan fitur website
- `welcome.js` — percobaan otomatis suara sambutan sekali per sesi kunjungan dengan Text-to-Speech browser
- `voucher.js` — penyimpanan klaim dan perhitungan diskon voucher
- `PANDUAN_WEBSITE.md` — buku panduan penggunaan, pemeliharaan, dan deployment
- `3d-hero.js` — sumber eksperimen hero 3D; saat ini tidak dimuat oleh halaman website
- `assets/images/`, `assets/videos/` — gambar dan video website

## Menjalankan secara lokal

1. Buka folder project di Visual Studio Code.
2. Jalankan `index.html` dengan ekstensi **Live Server**; beranda akan terbuka di `pages/index.html`.
3. Buka alamat lokal yang ditampilkan Live Server, lalu uji navigasi ke halaman Menu, Pesan, Ruang, Tentang Kami, Promo, Ketentuan, dan Kontak.

Project tidak memerlukan `npm install` atau perintah build. Menjalankannya melalui server lokal lebih disarankan daripada membuka file langsung agar navigasi dan penyimpanan keranjang berperilaku konsisten.

Pengiriman QRIS otomatis hanya berjalan setelah checkout dikirim ke WhatsApp dan Meta WhatsApp Business Cloud API serta Redis sudah dikonfigurasi. Fitur webhook hanya tersedia pada deployment Vercel; GitHub Pages dan Live Server tidak menjalankan API.

Saat keranjang berisi pesanan, gambar QRIS juga tampil di ringkasan keranjang. Pelanggan tetap perlu menunggu konfirmasi pesanan dan total akhir sebelum membayar.

## Deploy ke Vercel

Hubungkan repository GitHub ke Vercel dan gunakan pengaturan situs statis:

- Framework Preset: **Other**
- Root Directory: folder project (biasanya `./`)
- Build Command: kosong / tidak digunakan
- Output Directory: root project (`.`) bila Vercel meminta nilai

Tidak ada `vercel.json` khusus yang dibutuhkan. Halaman utama tersedia di root, dan halaman lainnya ditautkan sebagai berkas HTML di `pages/`.

Untuk mengaktifkan webhook QRIS, siapkan environment variables Vercel sesuai `.env.example`, hubungkan Redis melalui Vercel, lalu set callback Meta ke `https://kopi-kita-teman-cerita.vercel.app/api/whatsapp-webhook` dan berlangganan field `messages`. Panduan konfigurasi lengkap ada di `PANDUAN_WEBSITE.md`. Jangan masukkan nilai rahasia ke repository atau chat.

## GitHub

Repository ini sudah terhubung melalui remote `origin` ke GitHub. Pertahankan remote tersebut agar integrasi GitHub dan deployment yang terhubung ke repository tidak terputus. Periksa URL dengan `git remote -v`, lalu simpan dan kirim perubahan ke branch `main`:

```sh
git status
git add -A
git diff --cached
git commit -m "Prepare project for GitHub and Vercel"
git push origin main
```

Jangan unggah `node_modules`, berkas `.env`, kredensial, atau rahasia. Gunakan `.env.example` hanya untuk mendokumentasikan nama variabel tanpa nilai rahasia, jika kelak project membutuhkannya.

Untuk mengundang dosen sebagai collaborator, buka repository GitHub → **Settings** → **Collaborators** / **Collaborators and teams** → **Add people**, masukkan `fauziadhiyaaf@gmail.com`, pilih akses yang diperlukan, lalu kirim undangan. Dosen perlu menerima undangan tersebut.
