require("dotenv").config();

const bcrypt = require("bcryptjs");
const { getDb, migrate } = require("../db");

const db = getDb();

db.serialize(() => {
  migrate(db, (migrateErr) => {
    if (migrateErr) {
      // eslint-disable-next-line no-console
      console.error("Gagal menjalankan migrasi:", migrateErr);
      db.close();
      return;
    }

    db.serialize(() => {
      db.run("DELETE FROM score_events");
      db.run("DELETE FROM users");

      const stmt = db.prepare(
        `
        INSERT INTO users (username, password_hash, display_name, profile_data, total_score)
        VALUES (?, ?, ?, ?, ?);
      `
      );

      const seedUsers = [
        {
          username: "budi",
          password: "budi123",
          displayName: "Budi",
          profile: {
            namaLengkap: "Budi Santoso",
            kelas: "5A",
            sekolah: "SD Nusantara",
            avatarUrl: "https://example.com/avatar-budi.png",
          },
          totalScore: 1200,
        },
        {
          username: "siti",
          password: "siti123",
          displayName: "Siti",
          profile: {
            namaLengkap: "Siti Aminah",
            kelas: "5B",
            sekolah: "SD Nusantara",
            avatarUrl: "https://example.com/avatar-siti.png",
          },
          totalScore: 950,
        },
        {
          username: "agus",
          password: "agus123",
          displayName: "Agus",
          profile: {
            namaLengkap: "Agus Salim",
            kelas: "5C",
            sekolah: "SD Nusantara",
            avatarUrl: "https://example.com/avatar-agus.png",
          },
          totalScore: 600,
        },
      ];

      for (const user of seedUsers) {
        const passwordHash = bcrypt.hashSync(user.password, 10);
        stmt.run([
          user.username,
          passwordHash,
          user.displayName,
          JSON.stringify(user.profile),
          user.totalScore,
        ]);
      }

      stmt.finalize((err) => {
        if (err) {
          // eslint-disable-next-line no-console
          console.error("Gagal menyimpan user awal:", err);
        } else {
          // eslint-disable-next-line no-console
          console.log("Database berhasil di-init dengan user dummy.");
        }
        db.close();
      });
    });
  });
});

