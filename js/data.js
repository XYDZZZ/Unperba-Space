// ============================================================
// UNPERBA DATA STORE v4 — All rooms bookable
// ============================================================
var DB = {
  ROOMS_KEY: "unperba_rooms",
  BOOKINGS_KEY: "unperba_bookings",
  USERS_KEY: "unperba_users",
  SESSION_KEY: "unperba_session",
  THEME_KEY: "unperba_theme",

  defaultRooms: function () {
    return [
      // ── LANTAI 1 ──────────────────────────────────────
      {
        id: "room-101",
        nama: "Ruang 101",
        lantai: 1,
        tipe: "kelas",
        kategori: "terbatas",
        kapasitas: 40,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-102",
        nama: "Ruang 102",
        lantai: 1,
        tipe: "kelas",
        kategori: "bebas",
        kapasitas: 25,
        status_fisik: "aktif",
        fasilitas: ["AC", "Monitor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { monitor: true, ac: true },
      },
      {
        id: "room-lobi",
        nama: "Lobi",
        lantai: 1,
        tipe: "umum",
        kategori: "umum",
        kapasitas: 50,
        status_fisik: "aktif",
        fasilitas: ["Ruang Tunggu"],
        metadata: {},
      },
      {
        id: "room-seminar",
        nama: "R. Seminar",
        lantai: 1,
        tipe: "kelas",
        kategori: "terbatas",
        kapasitas: 60,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-dosen-feb",
        nama: "R. Dosen FEB",
        lantai: 1,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["AC", "Komputer", "Meja"],
        metadata: { ac: true },
      },
      {
        id: "room-dosen-tm",
        nama: "R. Dosen T.Mesin",
        lantai: 1,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 8,
        status_fisik: "aktif",
        fasilitas: ["AC", "Komputer", "Meja"],
        metadata: { ac: true },
      },
      {
        id: "room-dosen-agr",
        nama: "R. Dosen Agribisnis",
        lantai: 1,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 8,
        status_fisik: "aktif",
        fasilitas: ["AC", "Komputer", "Meja"],
        metadata: { ac: true },
      },
      {
        id: "room-dosen-inf",
        nama: "R. Dosen Informatika",
        lantai: 1,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 8,
        status_fisik: "aktif",
        fasilitas: ["AC", "Komputer", "Meja"],
        metadata: { ac: true },
      },
      {
        id: "room-lkk",
        nama: "R. LKK",
        lantai: 1,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["AC"],
        metadata: { ac: true },
      },
      {
        id: "room-yayasan-l1",
        nama: "R. Yayasan",
        lantai: 1,
        tipe: "kantor",
        kategori: "khusus",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["AC", "Rapat"],
        metadata: { ac: true },
      },
      {
        id: "room-pmb",
        nama: "R. PMB",
        lantai: 1,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["AC"],
        metadata: { ac: true },
      },
      {
        id: "room-gudang",
        nama: "Gudang",
        lantai: 1,
        tipe: "umum",
        kategori: "khusus",
        kapasitas: 0,
        status_fisik: "aktif",
        fasilitas: ["Storage"],
        metadata: {},
      },
      {
        id: "room-bank",
        nama: "Bank Mini",
        lantai: 1,
        tipe: "umum",
        kategori: "umum",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["ATM", "Teller"],
        metadata: {},
      },
      // ── LANTAI 2 ──────────────────────────────────────
      {
        id: "room-lab",
        nama: "Lab Komputer 1",
        lantai: 2,
        tipe: "lab",
        kategori: "terbatas",
        kapasitas: 40,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "40 PC", "Meja Dosen"],
        metadata: { proyektor: true, ac: true, pc: true, jumlah_pc: 40 },
      },
      {
        id: "room-uptsi",
        nama: "UPT SI",
        lantai: 2,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["AC", "Komputer", "Server"],
        metadata: { ac: true },
      },
      {
        id: "room-biro",
        nama: "R. Biro",
        lantai: 2,
        tipe: "kantor",
        kategori: "terbatas",
        kapasitas: 15,
        status_fisik: "aktif",
        fasilitas: ["AC", "Administrasi"],
        metadata: { ac: true },
      },
      {
        id: "room-rektorat",
        nama: "Rektorat",
        lantai: 2,
        tipe: "kantor",
        kategori: "khusus",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["AC", "Ruang Rapat", "Resepsionis"],
        metadata: { ac: true },
      },
      {
        id: "room-dekan-feb",
        nama: "R. Dekan FEB",
        lantai: 2,
        tipe: "kantor",
        kategori: "khusus",
        kapasitas: 5,
        status_fisik: "aktif",
        fasilitas: ["AC", "Ruang Dekan"],
        metadata: { ac: true },
      },
      {
        id: "room-dekan-fst",
        nama: "R. Dekan FST",
        lantai: 2,
        tipe: "kantor",
        kategori: "khusus",
        kapasitas: 5,
        status_fisik: "aktif",
        fasilitas: ["AC", "Ruang Dekan"],
        metadata: { ac: true },
      },
      // ── LANTAI 3 ──────────────────────────────────────
      {
        id: "room-lab2",
        nama: "Lab Komputer 2",
        lantai: 3,
        tipe: "lab",
        kategori: "terbatas",
        kapasitas: 30,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "30 PC", "Papan Tulis"],
        metadata: { proyektor: true, ac: true, pc: true, jumlah_pc: 30 },
      },
      {
        id: "room-lab3",
        nama: "Lab Komputer 3",
        lantai: 3,
        tipe: "lab",
        kategori: "terbatas",
        kapasitas: 30,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "30 PC", "Papan Tulis"],
        metadata: { proyektor: true, ac: true, pc: true, jumlah_pc: 30 },
      },
      {
        id: "room-rbaca",
        nama: "R. Baca",
        lantai: 3,
        tipe: "umum",
        kategori: "umum",
        kapasitas: 40,
        status_fisik: "aktif",
        fasilitas: ["Koleksi Buku", "Meja Baca", "AC"],
        metadata: { ac: true },
      },
      {
        id: "room-perpus",
        nama: "Perpustakaan",
        lantai: 3,
        tipe: "umum",
        kategori: "umum",
        kapasitas: 100,
        status_fisik: "aktif",
        fasilitas: ["Koleksi Buku", "Komputer Katalog", "AC"],
        metadata: { ac: true },
      },
      {
        id: "room-301",
        nama: "Ruang 301",
        lantai: 3,
        tipe: "kelas",
        kategori: "terbatas",
        kapasitas: 40,
        status_fisik: "aktif",
        fasilitas: ["AC", "Monitor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { monitor: true, ac: true },
      },
      {
        id: "room-302a",
        nama: "Ruang 302 A",
        lantai: 3,
        tipe: "kelas",
        kategori: "bebas",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["AC", "Monitor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { monitor: true, ac: true },
      },
      {
        id: "room-302b",
        nama: "Ruang 302 B",
        lantai: 3,
        tipe: "kelas",
        kategori: "bebas",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-303",
        nama: "Ruang 303",
        lantai: 3,
        tipe: "kelas",
        kategori: "terbatas",
        kapasitas: 50,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-304",
        nama: "Ruang 304",
        lantai: 3,
        tipe: "kelas",
        kategori: "terbatas",
        kapasitas: 50,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-305",
        nama: "Ruang 305",
        lantai: 3,
        tipe: "kelas",
        kategori: "terbatas",
        kapasitas: 50,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-306",
        nama: "Ruang 306",
        lantai: 3,
        tipe: "kelas",
        kategori: "bebas",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      {
        id: "room-307",
        nama: "Ruang 307",
        lantai: 3,
        tipe: "kelas",
        kategori: "bebas",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["AC", "Proyektor", "Papan Tulis", "Kursi", "Meja Dosen"],
        metadata: { proyektor: true, ac: true },
      },
      // ── LANTAI 4 ──────────────────────────────────────
      {
        id: "room-audi",
        nama: "Auditorium H.B. Soesasi",
        lantai: 4,
        tipe: "aula",
        kategori: "terbatas",
        kapasitas: 500,
        status_fisik: "aktif",
        fasilitas: [
          "AC",
          "Proyektor",
          "Sound System",
          "Podium",
          "Kursi",
          "Panggung",
        ],
        metadata: { proyektor: true, ac: true, sound: true },
      },
      // ── AREA KAMPUS ──────────────────────────────────
      {
        id: "area-yayasan",
        nama: "Gedung Yayasan",
        lantai: 0,
        tipe: "fasilitas",
        kategori: "khusus",
        kapasitas: 50,
        status_fisik: "aktif",
        fasilitas: ["AC", "Ruang Rapat"],
        metadata: {},
      },
      {
        id: "area-kantin1",
        nama: "Kantin 1",
        lantai: 0,
        tipe: "fasilitas",
        kategori: "umum",
        kapasitas: 100,
        status_fisik: "aktif",
        fasilitas: ["Makanan & Minuman"],
        metadata: {},
      },
      {
        id: "area-kantin2",
        nama: "Kantin 2",
        lantai: 0,
        tipe: "fasilitas",
        kategori: "umum",
        kapasitas: 100,
        status_fisik: "aktif",
        fasilitas: ["Makanan & Minuman"],
        metadata: {},
      },
      {
        id: "area-masjid",
        nama: "Masjid Kampus",
        lantai: 0,
        tipe: "fasilitas",
        kategori: "umum",
        kapasitas: 500,
        status_fisik: "aktif",
        fasilitas: ["Tempat Ibadah", "Tempat Wudhu"],
        metadata: {},
      },
      {
        id: "area-lapangan",
        nama: "Lapangan",
        lantai: 0,
        tipe: "fasilitas",
        kategori: "umum",
        kapasitas: 500,
        status_fisik: "aktif",
        fasilitas: ["Outdoor", "Multifungsi"],
        metadata: {},
      },
      {
        id: "area-park-mhs",
        nama: "Parkiran Mahasiswa",
        lantai: 0,
        tipe: "parkiran",
        kategori: "umum",
        kapasitas: 200,
        status_fisik: "aktif",
        fasilitas: ["Motor", "Mobil"],
        metadata: {},
      },
      {
        id: "area-park-dosen",
        nama: "Parkiran Dosen",
        lantai: 0,
        tipe: "parkiran",
        kategori: "umum",
        kapasitas: 50,
        status_fisik: "aktif",
        fasilitas: ["Motor", "Mobil"],
        metadata: {},
      },
      {
        id: "area-park-rek",
        nama: "Parkiran Rektor",
        lantai: 0,
        tipe: "parkiran",
        kategori: "umum",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["Parkir Khusus"],
        metadata: {},
      },
      {
        id: "area-park-tm",
        nama: "Parkiran T. Mesin",
        lantai: 0,
        tipe: "parkiran",
        kategori: "umum",
        kapasitas: 30,
        status_fisik: "aktif",
        fasilitas: ["Motor"],
        metadata: {},
      },
      {
        id: "area-bem",
        nama: "Sekretariat BEM",
        lantai: 0,
        tipe: "sekre",
        kategori: "khusus",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["Ruang Kerja"],
        metadata: {},
      },
      {
        id: "area-hima",
        nama: "Sekre Hima",
        lantai: 0,
        tipe: "sekre",
        kategori: "khusus",
        kapasitas: 15,
        status_fisik: "aktif",
        fasilitas: ["Ruang Kerja"],
        metadata: {},
      },
      {
        id: "area-bersama",
        nama: "Sekre Bersama",
        lantai: 0,
        tipe: "sekre",
        kategori: "khusus",
        kapasitas: 20,
        status_fisik: "aktif",
        fasilitas: ["Ruang Kerja"],
        metadata: {},
      },
      {
        id: "area-mpa",
        nama: "Sekre MPA",
        lantai: 0,
        tipe: "sekre",
        kategori: "khusus",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["Ruang Kerja"],
        metadata: {},
      },
      {
        id: "area-senbud",
        nama: "Sekre Senbud",
        lantai: 0,
        tipe: "sekre",
        kategori: "khusus",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["Ruang Kerja"],
        metadata: {},
      },
      {
        id: "area-tmesin",
        nama: "Sekre T. Mesin",
        lantai: 0,
        tipe: "sekre",
        kategori: "khusus",
        kapasitas: 10,
        status_fisik: "aktif",
        fasilitas: ["Ruang Kerja"],
        metadata: {},
      },
      {
        id: "area-gerbang",
        nama: "Gerbang Kampus",
        lantai: 0,
        tipe: "fasilitas",
        kategori: "umum",
        kapasitas: 0,
        status_fisik: "aktif",
        fasilitas: ["Akses Masuk/Keluar"],
        metadata: {},
      },
    ];
  },

  getRooms: function () {
    try {
      var d = localStorage.getItem(this.ROOMS_KEY);
      if (!d) {
        var r = this.defaultRooms();
        this.saveRooms(r);
        return r;
      }
      var rooms = JSON.parse(d);
      // Validate rooms array
      if (!Array.isArray(rooms) || rooms.length === 0) {
        var r0 = this.defaultRooms();
        this.saveRooms(r0);
        return r0;
      }
      // Migrate: check if new rooms exist
      var hasAudi = rooms.some(function (r) {
        return r.id === "room-audi";
      });
      var hasLab2 = rooms.some(function (r) {
        return r.id === "room-lab2";
      });
      if (!hasLab2 || !hasAudi) {
        localStorage.removeItem(this.ROOMS_KEY);
        var r2 = this.defaultRooms();
        this.saveRooms(r2);
        return r2;
      }
      return rooms;
    } catch (e) {
      console.error("Error loading rooms from localStorage:", e);
      localStorage.removeItem(this.ROOMS_KEY);
      var r3 = this.defaultRooms();
      this.saveRooms(r3);
      return r3;
    }
  },
  saveRooms: function (r) {
    try {
      localStorage.setItem(this.ROOMS_KEY, JSON.stringify(r));
    } catch (e) {
      console.error("Error saving rooms to localStorage:", e);
    }
  },
  getRoom: function (id) {
    return this.getRooms().find(function (r) {
      return r.id === id;
    });
  },
  addRoom: function (room) {
    var rooms = this.getRooms();
    var nr = Object.assign({}, room, {
      id: "room-" + Date.now(),
      status_fisik: room.status_fisik || "aktif",
      tipe: room.tipe || "kelas",
    });
    rooms.push(nr);
    this.saveRooms(rooms);
    return nr;
  },
  updateRoom: function (id, updates) {
    var rooms = this.getRooms();
    var i = rooms.findIndex(function (r) {
      return r.id === id;
    });
    if (i !== -1) {
      rooms[i] = Object.assign({}, rooms[i], updates);
      this.saveRooms(rooms);
      return rooms[i];
    }
  },
  deleteRoom: function (id) {
    this.saveRooms(
      this.getRooms().filter(function (r) {
        return r.id !== id;
      }),
    );
  },
  resetRooms: function () {
    localStorage.removeItem(this.ROOMS_KEY);
    return this.defaultRooms();
  },

  getBookings: function () {
    var d = localStorage.getItem(this.BOOKINGS_KEY);
    return d ? JSON.parse(d) : [];
  },
  saveBookings: function (b) {
    localStorage.setItem(this.BOOKINGS_KEY, JSON.stringify(b));
  },
  addBooking: function (b) {
    var all = this.getBookings();
    var nb = Object.assign(
      {
        id: "BK-" + Date.now(),
        created_at: new Date().toISOString(),
        status: "pending",
        catatan_val: "",
      },
      b,
    );
    all.push(nb);
    this.saveBookings(all);
    return nb;
  },
  updateBooking: function (id, updates) {
    var all = this.getBookings();
    var i = all.findIndex(function (b) {
      return b.id === id;
    });
    if (i !== -1) {
      all[i] = Object.assign({}, all[i], updates);
      this.saveBookings(all);
      return all[i];
    }
  },
  getConflicts: function (roomId, start, end, excludeId) {
    return this.getBookings().filter(function (b) {
      if (b.room_id !== roomId) return false;
      if (b.status === "rejected" || b.status === "cancelled") return false;
      if (excludeId && b.id === excludeId) return false;
      return (
        new Date(b.waktu_mulai) < new Date(end) &&
        new Date(b.waktu_selesai) > new Date(start)
      );
    });
  },
  getRoomStatus: function (roomId, at) {
    var room = this.getRoom(roomId);
    if (!room) return "unknown";
    if (room.status_fisik !== "aktif") return "maintenance";
    if (room.kategori === "khusus") return "classified";
    var now = at || new Date();
    var bks = this.getBookings();
    if (
      bks.find(function (b) {
        return (
          b.room_id === roomId &&
          b.status === "approved" &&
          new Date(b.waktu_mulai) <= now &&
          new Date(b.waktu_selesai) >= now
        );
      })
    )
      return "engaged";
    if (
      bks.find(function (b) {
        return (
          b.room_id === roomId &&
          b.status === "pending" &&
          new Date(b.waktu_mulai) <= now &&
          new Date(b.waktu_selesai) >= now
        );
      })
    )
      return "pending";
    if (room.kategori === "terbatas") return "restricted";
    return "available";
  },
  getBookingsForDay: function (date) {
    var d = new Date(date),
      s = new Date(d),
      e = new Date(d);
    s.setHours(0, 0, 0, 0);
    e.setHours(23, 59, 59, 999);
    return this.getBookings().filter(function (b) {
      if (b.status === "cancelled" || b.status === "rejected") return false;
      return new Date(b.waktu_mulai) < e && new Date(b.waktu_selesai) > s;
    });
  },

  defaultUsers: function () {
    var u = [
      {
        id: "u-admin",
        nama: "Administrator",
        nim_nip: "ADM001",
        role: "admin",
        prodi: "",
        wa: "",
        password: "admin123",
        created_at: new Date().toISOString(),
      },
      {
        id: "u-validator",
        nama: "Bagian Umum",
        nim_nip: "VAL001",
        role: "validator",
        prodi: "",
        wa: "",
        password: "validator123",
        created_at: new Date().toISOString(),
      },
      {
        id: "u-dosen1",
        nama: "Dr. Budi Santoso",
        nim_nip: "NIP001",
        role: "dosen",
        prodi: "",
        wa: "6281234560003",
        password: "dosen123",
        created_at: new Date().toISOString(),
      },
      {
        id: "u-mhs1",
        nama: "Andi Pratama",
        nim_nip: "NIM001",
        role: "mahasiswa",
        prodi: "informatika",
        wa: "6281234560004",
        password: "mhs123",
        created_at: new Date().toISOString(),
      },
    ];
    this.saveUsers(u);
    return u;
  },
  getUsers: function () {
    var d = localStorage.getItem(this.USERS_KEY);
    if (!d) return this.defaultUsers();
    return JSON.parse(d);
  },
  saveUsers: function (u) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(u));
  },
  findUser: function (identifier, password) {
    var id = identifier.trim();
    return this.getUsers().find(function (u) {
      if (u.password !== password) return false;
      return (
        u.nim_nip === id ||
        u.wa === id ||
        u.wa === "62" + id.replace(/^0/, "") ||
        u.nama.toLowerCase() === id.toLowerCase() ||
        u.id === id
      );
    });
  },
  addUser: function (user) {
    var users = this.getUsers();
    if (
      user.nim_nip &&
      users.find(function (u) {
        return u.nim_nip === user.nim_nip;
      })
    )
      return null;
    var nu = Object.assign({}, user, {
      id: "u-" + Date.now(),
      created_at: new Date().toISOString(),
    });
    users.push(nu);
    this.saveUsers(users);
    return nu;
  },
  resetUsers: function () {
    localStorage.removeItem(this.USERS_KEY);
    return this.defaultUsers();
  },

  getSession: function () {
    var d = localStorage.getItem(this.SESSION_KEY);
    return d ? JSON.parse(d) : null;
  },
  setSession: function (user, remember) {
    localStorage.setItem(
      this.SESSION_KEY,
      JSON.stringify(
        Object.assign({}, user, { loginTime: new Date().toISOString() }),
      ),
    );
    if (remember) localStorage.setItem("unperba_remember", user.id);
  },
  clearSession: function () {
    localStorage.removeItem(this.SESSION_KEY);
  },
  getTheme: function () {
    return localStorage.getItem(this.THEME_KEY) || "dark";
  },
  setTheme: function (t) {
    localStorage.setItem(this.THEME_KEY, t);
  },
};

// Auto-migrate
(function () {
  var key = "unperba_users",
    raw = localStorage.getItem(key);
  if (!raw) return;
  try {
    var users = JSON.parse(raw),
      changed = false;
    users.forEach(function (u) {
      if (u.id === "u-admin" && !u.nim_nip) {
        u.nim_nip = "ADM001";
        changed = true;
      }
      if (u.id === "u-validator" && !u.nim_nip) {
        u.nim_nip = "VAL001";
        changed = true;
      }
    });
    if (changed) localStorage.setItem(key, JSON.stringify(users));
  } catch (e) {}
})();

var STATUS_CFG = {
  available: {
    color: "#22c55e",
    bg: "rgba(34,197,94,0.15)",
    label: "Available",
    pill: "pill-green",
  },
  restricted: {
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.15)",
    label: "Terbatas",
    pill: "pill-blue",
  },
  pending: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.15)",
    label: "Pending",
    pill: "pill-yellow",
  },
  engaged: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.15)",
    label: "Digunakan",
    pill: "pill-red",
  },
  classified: {
    color: "#6b7280",
    bg: "rgba(107,114,128,0.2)",
    label: "Khusus",
    pill: "pill-gray",
  },
  maintenance: {
    color: "#6b7280",
    bg: "rgba(107,114,128,0.2)",
    label: "Maintenance",
    pill: "pill-gray",
  },
  unknown: {
    color: "#6b7280",
    bg: "rgba(107,114,128,0.15)",
    label: "Unknown",
    pill: "pill-gray",
  },
};

function fmtDate(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function fmtDateShort(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}
function fmtTime(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toast(msg, type) {
  var c = document.getElementById("toastContainer");
  if (!c) {
    c = document.createElement("div");
    c.id = "toastContainer";
    c.className = "toast-container";
    document.body.appendChild(c);
  }
  var el = document.createElement("div");
  el.className = "toast toast-" + (type || "info");
  var icons = {
    success: "&#10003;",
    error: "&#10005;",
    info: "&#8505;",
    warning: "&#9888;",
  };
  el.innerHTML =
    '<span class="toast-icon">' +
    (icons[type] || icons.info) +
    "</span><span>" +
    msg +
    "</span>";
  c.appendChild(el);
  requestAnimationFrame(function () {
    el.classList.add("show");
  });
  setTimeout(function () {
    el.classList.remove("show");
    setTimeout(function () {
      el.remove();
    }, 350);
  }, 3500);
}
function dispatchUpdate(type) {
  window.dispatchEvent(
    new CustomEvent("unperba:update", { detail: { type: type } }),
  );
}
