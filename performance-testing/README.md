# Performance Testing (k6)

Performance test untuk REST API aplikasi QA Playground (`http://localhost:3000/api`) dengan k6.
Sesuai Test Plan: ukur response time API, basic load test, dan lihat metric performa.
Target dari NFR-001: response time harus wajar di pemakaian normal.

## Persiapan

1. Install k6 (yang dipakai v2.2.0).
2. Jalankan aplikasi di folder `qa-playground`: `node server.js`.
3. Reset data sebelum setiap test: `npm run seed` (di folder `qa-playground`).
   Setiap test bikin banyak order, jadi kalau tidak di-seed ulang hasilnya tidak bisa dibandingkan.

URL API bisa diganti lewat environment variable `BASE_URL`.

## Cara menjalankan

| Perintah | Test | Beban | Durasi |
|---|---|---|---|
| `npm run test:smoke` | Smoke | 1 user | 30 detik |
| `npm run test:load` | Load | naik ke 20 user, tahan 3 menit | 4,5 menit |
| `npm run test:stress` | Stress | 20, 50, lalu 100 user, masing-masing ditahan 2 menit | 11 menit |
| `npm run test:order-only` | Investigasi | 20 user, hanya create order + order history | 2,75 menit |

Report tersimpan di `reports/`:
`<waktu>-<test>-dashboard.html` (k6 web dashboard, ada grafik, buka di browser) dan
`<waktu>-<test>-summary.json` (angka akhir setiap metric).

## Struktur

```
lib/config.js    base URL, akun customer, product ID, threshold
lib/flow.js      alur 1 user (customer journey)
tests/           smoke, load, stress, order-only
scripts/         runner k6 (report dengan timestamp + web dashboard)
reports/         hasil run, tidak di-push
```

## Alur yang dites

1 iterasi = 1 customer, dengan jeda 1 detik di antara langkah:

| Langkah | Request |
|---|---|
| Browse products | `GET /products`, filter category, search, `GET /products/:id` |
| Login | `POST /auth/login` (Charlie, Priya, atau Sam, gantian per user) |
| Place order | `POST /orders` (1 produk, quantity 1), lalu `GET /orders` |

Response juga dicek (status code dan isi), jadi kalau aplikasi lambat dan datanya salah tetap ketahuan.
Create order balikin 200, bukan 201 (BUG-027). Di sini 200 dan 201 sama-sama diterima, karena yang
diukur kecepatannya, bukan status code.

Produk 2 (Mechanical Keyboard) tidak dipesan karena price-nya string di API (BUG-025), dan produk 16
tidak dipesan karena stoknya 0.

## Kriteria lulus (threshold)

| Metric | Batas |
|---|---|
| Request gagal | < 1% |
| Response time semua request | p95 < 500 ms dan p99 < 1000 ms |
| Response time per endpoint | p95 < 500 ms |
| Check yang lulus | > 99% |

p95 < 500 ms artinya 95% request selesai di bawah 500 ms. Batasnya sama di semua test supaya bisa dibandingkan.
Di stress test threshold gagal itu wajar, karena tujuannya memang cari batas aplikasi.

## Hasil run

Run 27 Nov 2026 di laptop Windows 11 (aplikasi dan k6 di laptop yang sama), `npm run seed` sebelum setiap test.

| Test | Jam (WIB) | User | Request | Gagal | p95 semua | Hasil |
|---|---|---|---|---|---|---|
| Smoke | 19:24 | 1 | 70 | 0% | 33 ms | Lulus |
| Load run 1 | 19:25 | 20 | 9.744 | 0% | 159 ms | Tidak lulus, POST /orders p95 587 ms |
| Load run 2 | 21:13 | 20 | 10.094 | 0% | 110 ms | Lulus |
| Load run 3 | 21:17 | 20 | 10.080 | 0% | 125 ms | Lulus |
| Stress | 20:51 | 100 | 36.946 | 0% | 2.152 ms | Tidak lulus (memang diharapkan) |
| Order-only | 21:01 | 20 | 4.179 | 0% | 334 ms | Lulus |

p95 per endpoint (ms):

| Endpoint | Smoke | Load 1 | Load 2 | Load 3 | Stress | Order-only |
|---|---|---|---|---|---|---|
| GET /products | 5 | 37 | 5 | 4 | 9 | - |
| GET /products/:id | 2 | 13 | 4 | 4 | 7 | - |
| POST /auth/login | 41 | 375 | 195 | 221 | 3.250 | - |
| POST /orders | 61 | 587 | 92 | 66 | 3.293 | 334 |
| GET /orders | 3 | 159 | 66 | 55 | 1.572 | 334 |

Nama file report pakai jam UTC (7 jam lebih awal dari tabel). Report-nya cuma ada di lokal, folder `reports/` tidak di-push.

Dashboard load run 3 (20 user). Response time stabil di bawah 300 ms:

![Dashboard load test](screenshots/load-dashboard.png)

Dashboard stress test. Waktu user naik ke 100, response time ikut naik sampai sekitar 4 detik, tapi tidak ada request yang gagal:

![Dashboard stress test](screenshots/stress-dashboard.png)

## Temuan

1. Di 20 user target terpenuhi. Load test dijalankan 3 kali, run 2 dan 3 lulus semua threshold dengan jarak jauh
   (POST /orders p95 92 ms dan 66 ms). Run 1 gagal karena ada lonjakan sekitar 30 detik di semua endpoint
   (kelihatan di grafik dashboard), habis itu normal lagi. Karena tidak terulang di 2 run berikutnya,
   kemungkinan besar run 1 kena gangguan dari laptop, jadi tidak dicatat sebagai bug.
2. Tidak ada request yang gagal, sampai 100 user juga. Semua check lulus. Aplikasi jadi lambat karena request antre,
   tapi tidak crash dan datanya tetap benar.
3. Batas kapasitas sekitar 50 user di laptop ini. Di stress test throughput naik dari sekitar 35 request/detik (20 user)
   ke sekitar 55 (50 user), lalu hampir tidak naik lagi di 100 user (60 sampai 70), sedangkan p95 naik ke sekitar 3 detik.
4. Endpoint produk paling ringan, p95 di bawah 40 ms di semua beban. Yang paling berat login (sekitar 55 ms
   walaupun dipanggil sendiri), lalu create order dan order history.
5. Order history (`GET /orders`) balikin semua order tanpa pagination. Setelah test order-only, response untuk 1 customer
   naik dari 137 byte jadi 94 KB. Data yang diterima di stress test totalnya 633 MB. Belum melanggar threshold,
   jadi dicatat sebagai risiko, bukan bug.

Soal test order-only: setelah run 1 sempat ada dugaan create order lambat karena banyak login barengan.
Ternyata order-only (tanpa login di loop) malah lebih lambat (POST /orders p95 334 ms) dari load run 2 dan 3,
karena order per detiknya sekitar 2,5 kali lebih banyak. Jadi dugaan itu salah dan tidak dipakai.

Batasan: aplikasi dan k6 jalan di laptop yang sama, jadi angkanya ikut kondisi laptop.
Hasil ini buat membandingkan antar test dan antar endpoint, bukan angka pasti di production.

## Rekomendasi

* Tambah pagination di order history, misalnya 20 order per halaman.
* Kalau target user lebih dari 50, perlu optimasi di login dan endpoint order.
* Jalankan performance test di mesin yang terpisah dari aplikasi.
