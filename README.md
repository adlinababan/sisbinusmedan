# Kenalan dengan Sistem Informasi · BINUS @Medan

Online: https://sisbinusmedan.vercel.app

Materi slide singkat (±15 menit) untuk siswa SMA / calon mahasiswa, ditampilkan **sebelum bermain [SIstem City](https://sistem-city.vercel.app)**.

## Alur (15 slide)

1. Pembuka: *SIstem City: Be the Problem Solver di Era AI*
2. Narasumber
3. Pemanasan: sistem informasi dalam keseharian
4. Apa itu Sistem Informasi (bisnis + teknologi + manusia)
5. Bedanya dengan Ilmu Komputer
6. Pesanan Rina melewati 10 gedung (peta SIstem City)
7. Cara kerja problem solver: Diagnosa → Susun alur → Pilih teknologi
8. Yang dipelajari (mata kuliah)
9. Kekhususan SI BINUS @Medan: Business Automation (RPA) · 4 tahun · S.Kom.
10. SI di era AI
11. 10 profil lulusan (sama dengan profil di SIstem City)
12. Cocok untukmu kalau…
13. Cara main SIstem City
14. Tombol **Mulai SIstem City**
15. Terima kasih + QR Instagram @sisbinusmedan, @adlinababan_, dan materi ini

## Kota 3D di belakang slide
Latar belakang slide adalah kota 3D kampus BINUS @Medan dari `binusmedan.vercel.app?embed` (tanpa panel). Setiap slide memindahkan kamera ke adegan tertentu (`data-scene`: kota, si, cs, ai, kolab, penutup).
- **K** atau tombol **3D** di bilah atas: tampilkan/sembunyikan kota 3D (laptop lemah)
- `?no3d`: tanpa kota 3D · `?q=low`: kualitas 3D rendah
- Di layar kecil (HP) kota 3D tidak dimuat; gambar kota SIstem City dipakai sebagai latar.

## Kontrol
- **← / →**, PageUp/PageDown, Spasi, Enter (clicker presentasi): pindah slide
- **1–9** lompat ke slide · **Home/End** awal/akhir
- **F** layar penuh · **N** catatan pembicara · **H** sembunyikan bilah atas/bawah
- **G** langsung membuka SIstem City
- Di HP: geser kiri/kanan
- Tautan ke slide tertentu: `/#7`

Konten mata kuliah dan profil lulusan mengikuti data di repo `sistem-city` (`js/data.js`).
Gambar kota diambil dari tampilan SIstem City.

Situs statis tanpa proses build; cukup `python3 -m http.server` untuk mencoba lokal.

## Remote HP presenter
- Saat presentasi dibuka, muncul QR + kode 4 huruf (tetap sama di laptop yang sama). Scan dengan HP → `/remote?room=KODE`; kotak QR tertutup otomatis saat HP tersambung.
- Remote HP: Berikutnya/Sebelumnya, gambar slide sekarang & berikutnya, catatan pembicara, lompat ke slide, laser pointer (geser jari di gambar slide), layar hitam, timer, tombol **Buka SIstem City** di slide "Ayo main". Layar HP dijaga tetap menyala.
- Laptop: **R** tampilkan QR remote (atau tombol "Remote HP" di bilah atas), **B** layar hitam. `?noqr` tanpa QR di awal, `?noremote` tanpa remote, `?local=1` uji coba antar-tab.
- Realtime: Supabase Realtime broadcast (proyek SIstem City), kanal `sis-remote-KODE`. Label & catatan di HP dibaca langsung dari `index.html`; gambar kecil slide ada di `thumbs/` (perbarui bila isi slide berubah).
