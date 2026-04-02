## Backend Edunusantara (Login + Leaderboard)

Backend ini menambahkan database untuk:

- **Login user** (register + login dengan JWT)
- **Profile user** (disimpan di tabel `users` + kolom `profile_data` sebagai JSON, supaya fleksibel mengikuti data di halaman profil)
- **Leaderboard realtime** (via REST API + Socket.IO)

### 1. Instalasi

```bash
cd d:\edunusantara
npm install
```

Lalu salin `.env.example` menjadi `.env` dan sesuaikan jika perlu:

```bash
cp .env.example .env
```

### 2. Inisialisasi database

```bash
npm run init-db
```

Perintah ini akan:

- Membuat folder `data/` jika belum ada
- Menjalankan migrasi (tabel `users` dan `score_events`)
- Mengisi beberapa user dummy (budi, siti, agus) dengan password masing-masing `xxx123`

### 3. Menjalankan server

```bash
npm run start
```

Server akan berjalan di `http://localhost:4000` (atau port lain sesuai `.env`).

### 4. Endpoint penting

- **POST `/api/register`**
  - Body: `{ "username", "password", "displayName", "profile": { ...data profil sesuai halaman profile } }`
  - Response: `{ token, user }`

- **POST `/api/login`**
  - Body: `{ "username", "password" }`
  - Response: `{ token, user }`

- **GET `/api/profile`**
  - Header: `Authorization: Bearer <token>`
  - Response: data profile user (termasuk `profile` yang berasal dari kolom `profile_data`)

- **POST `/api/score`**
  - Header: `Authorization: Bearer <token>`
  - Body: `{ "deltaScore": number, "source": "nama-game-atau-aktivitas" }`
  - Fungsi: menambah skor user (dipakai oleh permainan / aktivitas belajar), otomatis update leaderboard dan broadcast via Socket.IO.

- **GET `/api/leaderboard`**
  - Query opsional: `?limit=20`
  - Response: array user urut dari skor tertinggi.

### 5. Realtime leaderboard (Socket.IO)

Tambahkan di frontend (misal di halaman leaderboard) script:

```html
<script src="https://cdn.socket.io/4.8.1/socket.io.min.js"></script>
<script>
  const socket = io("http://localhost:4000");

  socket.on("leaderboard:update", (data) => {
    // data = array user dari backend
    // TODO: render ulang tampilan leaderboard di sini
    console.log("Leaderboard terbaru:", data);
  });
</script>
```

Setiap kali:

- User register,
- User login pertama kali (opsional),
- Skor user berubah lewat endpoint `/api/score`,

backend akan memanggil `broadcastLeaderboardUpdate()` dan mengirim event `leaderboard:update` ke semua client yang terhubung.

### 6. Integrasi dengan profile user yang sudah ada

- Sesuaikan object `profile` di frontend (di halaman profile / saat register) dengan struktur yang kamu pakai sekarang (contoh: `{ namaLengkap, kelas, sekolah, avatarUrl }`).
- Backend akan menyimpan object ini sebagai JSON di kolom `profile_data`, sehingga field apapun yang kamu punya di halaman profile bisa ikut tersimpan di database tanpa perlu ubah skema tabel lagi.
- Saat memanggil `/api/profile` atau `/api/leaderboard`, backend akan mengembalikan `profile` sebagai object hasil `JSON.parse(profile_data)`, jadi tinggal dipakai langsung untuk render halaman profile dan leaderboard (misal untuk menampilkan nama lengkap, kelas, avatar, dll).

