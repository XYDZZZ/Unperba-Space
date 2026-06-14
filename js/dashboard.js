// ============================================================
// UNPERBA DASHBOARD CONTROLLER v3
// ============================================================
var session = null,
  rejectTargetId = null,
  editingRoomId = null;

document.addEventListener("DOMContentLoaded", function () {
  session = DB.getSession();
  if (!session || !session.nama || !session.role) {
    window.location.replace("../index.html");
    return;
  }
  console.log("✓ Session loaded:", session.nama, session.role);
  console.log("✓ Total rooms available:", DB.getRooms().length);
  document.documentElement.setAttribute("data-theme", DB.getTheme());
  updateThemeIcon();
  setupUser();
  setupNav();
  renderCampusSVG();
  initMapDrag();
  updatePendingBadge();
  showPage("map");
  window.addEventListener("unperba:update", function () {
    renderCampusSVG();
    updatePendingBadge();
  });
});

// ── User / Nav ───────────────────────────────────────────────
function setupUser() {
  var rl = {
    mahasiswa: "Mahasiswa",
    dosen: "Dosen/Staf",
    validator: "Validator",
    admin: "Admin Sistem",
  };
  document.getElementById("userAv").textContent = session.nama
    .charAt(0)
    .toUpperCase();
  document.getElementById("userName").textContent = session.nama;
  document.getElementById("userRl").textContent =
    rl[session.role] || session.role;
  var rt = document.getElementById("roleTag");
  rt.textContent = rl[session.role] || session.role;
  rt.className = "role-tag rt-" + session.role;
}
function setupNav() {
  if (session.role === "validator" || session.role === "admin")
    document.getElementById("navValidator").classList.remove("hidden");
  if (session.role === "admin")
    document.getElementById("navAdmin").classList.remove("hidden");
}
function doLogout() {
  DB.clearSession();
  window.location.replace("../index.html");
}

// ── Theme ────────────────────────────────────────────────────
function toggleTheme() {
  var t = DB.getTheme() === "dark" ? "light" : "dark";
  DB.setTheme(t);
  document.documentElement.setAttribute("data-theme", t);
  updateThemeIcon();
}
function updateThemeIcon() {
  var dark = DB.getTheme() === "dark";
  document.getElementById("themeIcon").innerHTML = dark
    ? '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}

// ── Pages ────────────────────────────────────────────────────
function showPage(page) {
  document.querySelectorAll(".page-section").forEach(function (s) {
    s.classList.remove("active");
  });
  document.querySelectorAll(".nav-item").forEach(function (n) {
    n.classList.remove("active");
  });
  var sec = document.getElementById("page-" + page);
  if (sec) sec.classList.add("active");
  var nav = document.getElementById("nav-" + page);
  if (nav) nav.classList.add("active");
  var titles = {
    map: "Denah Kampus",
    schedule: "Jadwal Mingguan",
    bookings: "Peminjaman Saya",
    validator: "Resolusi Konflik",
    admin: "Kelola Ruangan",
    users: "Kelola Pengguna",
  };
  document.getElementById("breadTitle").textContent = titles[page] || "";
  if (page === "bookings") renderMyBookings();
  if (page === "validator") renderValidatorPage();
  if (page === "admin") renderAdminPage();
  if (page === "users") renderUsersPage();
  if (page === "schedule") renderSchedulePage();
  closeRoomPanel();
}

// ── Overlays ─────────────────────────────────────────────────
function openOverlay(id) {
  document.getElementById(id).classList.add("open");
}
function closeOverlay(id) {
  document.getElementById(id).classList.remove("open");
}
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".overlay").forEach(function (o) {
    o.addEventListener("click", function (e) {
      if (e.target !== o) return;
      // If overlay has data-confirm-close, show warning
      if (o.getAttribute("data-confirm-close") === "true") {
        showBookingWarning(o);
      } else {
        o.classList.remove("open");
      }
    });
  });
});

function showBookingWarning(overlay) {
  if (document.getElementById("bookingExitWarn")) return;
  var bg = document.createElement("div");
  bg.id = "bookingExitWarn";
  bg.style.cssText =
    "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;padding:16px;";
  var box = document.createElement("div");
  box.style.cssText =
    "background:var(--surface);border:1px solid var(--border2);border-radius:16px;padding:24px 28px;max-width:340px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.8);";
  box.innerHTML =
    '<div style="font-size:1.4rem;margin-bottom:10px;">&#9888;</div>' +
    '<div style="font-family:var(--font-display);font-size:1rem;font-weight:700;margin-bottom:8px;">Yakin ingin keluar?</div>' +
    '<div style="font-size:.84rem;color:var(--text2);margin-bottom:20px;line-height:1.5;">Data booking yang sudah diisi akan hilang jika keluar sekarang.</div>' +
    '<div style="display:flex;gap:10px;justify-content:center;">' +
    '<button id="btnStay" style="padding:9px 18px;border-radius:9px;background:var(--surface2);color:var(--text);border:1px solid var(--border2);font-family:var(--font);font-size:.875rem;font-weight:600;cursor:pointer;">Lanjut Isi</button>' +
    '<button id="btnLeave" style="padding:9px 18px;border-radius:9px;background:var(--red-dim);color:var(--red);border:1px solid var(--red-border);font-family:var(--font);font-size:.875rem;font-weight:600;cursor:pointer;">Keluar</button>' +
    "</div>";
  bg.appendChild(box);
  document.body.appendChild(bg);
  document.getElementById("btnStay").onclick = function () {
    bg.remove();
  };
  document.getElementById("btnLeave").onclick = function () {
    bg.remove();
    overlay.classList.remove("open");
  };
}

function openRoomPanel(roomId) {
  var room = DB.getRoom(roomId);
  if (!room) return;
  var status = DB.getRoomStatus(roomId);
  var cfg = STATUS_CFG[status] || STATUS_CFG.unknown;
  // Always allow booking request (even if engaged) - user can book for future time
  var canBook = room.status_fisik === "aktif" && room.kategori !== "khusus";
  var disMsg = {
    engaged: "Sedang digunakan",
    maintenance: "Dalam perbaikan",
    classified: "Tidak untuk umum",
  };
  var katColor =
    room.kategori === "bebas"
      ? "pill-green"
      : room.kategori === "terbatas"
        ? "pill-blue"
        : "pill-gray";
  var katLabel = room.kategori.charAt(0).toUpperCase() + room.kategori.slice(1);
  document.getElementById("rpTitle").textContent = room.nama;
  document.getElementById("rpBody").innerHTML =
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
    '<span class="pill ' +
    cfg.pill +
    '"><span class="dot" style="background:' +
    cfg.color +
    '"></span>' +
    cfg.label +
    "</span>" +
    '<span class="pill ' +
    katColor +
    '">' +
    katLabel +
    "</span>" +
    "</div>" +
    '<div class="info-2col">' +
    '<div class="info-tile"><div class="lbl">Kapasitas</div><div class="val">' +
    room.kapasitas +
    " orang</div></div>" +
    '<div class="info-tile"><div class="lbl">Lantai</div><div class="val">' +
    (room.lantai > 0 ? "Lantai " + room.lantai : "Luar Gedung") +
    "</div></div>" +
    '<div class="info-tile" style="grid-column:span 2;"><div class="lbl">Fasilitas</div>' +
    '<div class="fac-tags" style="margin-top:6px;">' +
    room.fasilitas
      .map(function (f) {
        return '<span class="fac-tag">' + f + "</span>";
      })
      .join("") +
    "</div></div>" +
    "</div>" +
    '<div class="rp-divider"></div>' +
    '<div class="rp-schedule"><div class="rp-sch-title">Jadwal 7 Hari ke Depan</div>' +
    buildRoomSchedule(roomId) +
    "</div>" +
    '<div class="rp-divider"></div>' +
    (canBook
      ? '<button class="book-btn" onclick="openBookingModal(\'' +
        roomId +
        "')\">" +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
        "Ajukan Peminjaman</button>" +
        (session.role === "dosen" || session.role === "admin"
          ? '<button class="book-btn" style="background:rgba(79,142,247,0.12);color:var(--accent);box-shadow:none;border:1px solid rgba(79,142,247,0.3);margin-top:6px;" onclick="openRecurringModal(\'' +
            roomId +
            "')\">" +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>' +
            " Booking Berulang (1 Bulan)</button>"
          : "") +
        '<p style="font-size:.72rem;color:var(--text3);text-align:center;margin-top:4px;">' +
        (room.kategori === "bebas"
          ? "&#9989; Auto-approve"
          : "&#128203; Perlu persetujuan Validator") +
        "</p>"
      : '<button class="book-btn" disabled>' +
        (disMsg[status] || "Tidak dapat dipinjam") +
        "</button>");
  document.getElementById("roomPanel").classList.add("open");
}
// Handle room click from within building modal floor plan
// Opens room panel but KEEPS building modal open so user can go back
function handleFloorRoomClick(roomId) {
  openRoomPanel(roomId);
  // Don't close building modal - user can still see floor plan
  // Building modal goes behind room panel on mobile
}

function closeRoomPanel() {
  document.getElementById("roomPanel").classList.remove("open");
}

// ── Booking ──────────────────────────────────────────────────
function openBookingModal(roomId, prefillDate) {
  var room = DB.getRoom(roomId);
  if (!room) return;
  document.getElementById("bRoomId").value = roomId;
  document.getElementById("bRoomName").value = room.nama;
  document.getElementById("bCapHint").textContent =
    "Kapasitas maks: " + room.kapasitas + " orang";
  document.getElementById("bookingModalTitle").textContent =
    "Peminjaman \u2014 " + room.nama;
  document.getElementById("bAlert").classList.add("hidden");
  document.getElementById("bTujuan").value = "";
  document.getElementById("bPeserta").value = "";
  document.getElementById("bNote").value = "";
  var now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  var base = prefillDate ? new Date(prefillDate) : new Date(now);
  base.setMinutes(base.getMinutes() - base.getTimezoneOffset());
  document.getElementById("bMulai").min = now.toISOString().slice(0, 16);
  document.getElementById("bMulai").value = base.toISOString().slice(0, 16);
  var endD = new Date(base);
  endD.setHours(endD.getHours() + 2);
  endD.setMinutes(endD.getMinutes() - endD.getTimezoneOffset());
  document.getElementById("bSelesai").value = endD.toISOString().slice(0, 16);
  openOverlay("bookingOverlay");
}
function submitBooking() {
  var roomId = document.getElementById("bRoomId").value;
  var tujuan = document.getElementById("bTujuan").value.trim();
  var mulai = document.getElementById("bMulai").value;
  var selesai = document.getElementById("bSelesai").value;
  var peserta = parseInt(document.getElementById("bPeserta").value) || 0;
  var note = document.getElementById("bNote").value.trim();
  var room = DB.getRoom(roomId);
  function bAlert(msg) {
    var el = document.getElementById("bAlert");
    el.className = "alert alert-error";
    el.textContent = msg;
    el.classList.remove("hidden");
  }
  if (!tujuan || !mulai || !selesai || !peserta) {
    bAlert("Harap isi semua field wajib.");
    return;
  }
  if (new Date(selesai) <= new Date(mulai)) {
    bAlert("Waktu selesai harus lebih besar dari mulai.");
    return;
  }
  if (new Date(mulai) < new Date()) {
    bAlert("Tidak boleh booking waktu yang sudah lewat.");
    return;
  }
  var maxDays = session.role === "dosen" ? 180 : 30;
  if ((new Date(mulai) - new Date()) / 86400000 > maxDays) {
    bAlert(
      "Batas booking " +
        maxDays +
        " hari ke depan untuk role " +
        session.role +
        ".",
    );
    return;
  }
  if (peserta > room.kapasitas) {
    bAlert(
      "Peserta (" + peserta + ") melebihi kapasitas (" + room.kapasitas + ").",
    );
    return;
  }
  var conflicts = DB.getConflicts(roomId, mulai, selesai);
  var autoApprove = room.kategori === "bebas" && conflicts.length === 0;
  DB.addBooking({
    room_id: roomId,
    room_nama: room.nama,
    user_id: session.id,
    user_nama: session.nama,
    user_wa: session.wa,
    user_role: session.role,
    tujuan_acara: tujuan,
    waktu_mulai: mulai,
    waktu_selesai: selesai,
    estimasi_peserta: peserta,
    catatan_tambahan: note,
    status: autoApprove ? "approved" : "pending",
  });
  closeOverlay("bookingOverlay");
  closeRoomPanel();
  renderCampusSVG();
  updatePendingBadge();
  dispatchUpdate("booking");
  if (autoApprove) {
    toast(
      "Booking disetujui otomatis! Notifikasi akan dikirim ke WhatsApp " +
        session.wa,
      "success",
    );
    showWANotifInfo(room.nama, "approved", session.wa);
  } else {
    toast(
      "Pengajuan dikirim. Notifikasi persetujuan akan dikirim ke WA Anda.",
      "info",
    );
    showWANotifInfo(room.nama, "pending", session.wa);
  }
}

// ── My Bookings ──────────────────────────────────────────────
function renderMyBookings() {
  var all = DB.getBookings().filter(function (b) {
    return b.user_id === session.id || b.user_nama === session.nama;
  });
  // Wrap table for responsive scroll
  var tableCard = document.querySelector("#page-bookings .table-card");
  if (tableCard && !tableCard.querySelector(".table-wrap")) {
    var tbl = tableCard.querySelector("table");
    if (tbl) {
      var wrap = document.createElement("div");
      wrap.className = "table-wrap";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    }
  }
  var tbody = document.getElementById("myBookingsTbody");
  if (!all.length) {
    tbody.innerHTML =
      '<tr><td colspan="8" class="empty-cell">Belum ada pengajuan.</td></tr>';
    return;
  }
  tbody.innerHTML = all
    .slice()
    .reverse()
    .map(function (b) {
      var sc = STATUS_CFG[b.status] || STATUS_CFG.unknown;
      return (
        "<tr>" +
        '<td class="mono" style="font-size:.72rem;color:var(--text3);">' +
        b.id +
        "</td>" +
        '<td style="font-weight:600;">' +
        b.room_nama +
        "</td>" +
        '<td style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
        b.tujuan_acara +
        "</td>" +
        '<td style="font-size:.8rem;">' +
        fmtDate(b.waktu_mulai) +
        "</td>" +
        '<td style="font-size:.8rem;">' +
        fmtDate(b.waktu_selesai) +
        "</td>" +
        '<td><span class="pill ' +
        sc.pill +
        '" style="font-size:.7rem;"><span class="dot" style="background:' +
        sc.color +
        '"></span>' +
        sc.label +
        "</span></td>" +
        '<td style="font-size:.8rem;color:var(--text2);">' +
        (b.catatan_val || "\u2014") +
        "</td>" +
        "<td>" +
        (b.status === "pending"
          ? '<button class="btn-sm danger" onclick="cancelBooking(\'' +
            b.id +
            "')\">Batalkan</button>"
          : "\u2014") +
        "</td>" +
        "</tr>"
      );
    })
    .join("");
}
function cancelBooking(id) {
  DB.updateBooking(id, { status: "cancelled" });
  renderMyBookings();
  renderCampusSVG();
  updatePendingBadge();
  toast("Pengajuan dibatalkan.", "info");
}

// ── Validator ────────────────────────────────────────────────
function updatePendingBadge() {
  var count = DB.getBookings().filter(function (b) {
    return b.status === "pending";
  }).length;
  var badge = document.getElementById("pendingBadge");
  badge.textContent = count;
  badge.classList.toggle("hidden", count === 0);
}
function renderValidatorPage() {
  var all = DB.getBookings();
  var pending = all.filter(function (b) {
    return b.status === "pending";
  });
  var approved = all.filter(function (b) {
    return b.status === "approved";
  });
  var rejected = all.filter(function (b) {
    return b.status === "rejected";
  });

  document.getElementById("valStats").innerHTML = [
    {
      num: pending.length,
      lbl: "Pending",
      color: "yellow",
      icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    },
    {
      num: approved.length,
      lbl: "Disetujui",
      color: "green",
      icon: '<polyline points="20 6 9 17 4 12"/>',
    },
    {
      num: rejected.length,
      lbl: "Ditolak",
      color: "red",
      icon: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    },
  ]
    .map(function (s) {
      return (
        '<div class="stat-card"><div class="stat-icon" style="background:var(--' +
        s.color +
        '-dim);">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--' +
        s.color +
        ')" stroke-width="2">' +
        s.icon +
        "</svg>" +
        '</div><div><div class="stat-num">' +
        s.num +
        '</div><div class="stat-lbl">' +
        s.lbl +
        "</div></div></div>"
      );
    })
    .join("");

  // Read filter values
  var sfEl = document.getElementById("valStatusFilter");
  var tfEl = document.getElementById("valTimeFilter");
  var statusF = sfEl ? sfEl.value : "pending";
  var timeF = tfEl ? tfEl.value : "all";

  // Time filter helper
  function inTimeRange(iso) {
    if (timeF === "all") return true;
    var d = new Date(iso),
      now = new Date();
    if (timeF === "today") {
      return d.toDateString() === now.toDateString();
    }
    if (timeF === "week") {
      var weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return d >= weekAgo;
    }
    if (timeF === "month") {
      var monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return d >= monthAgo;
    }
    return true;
  }

  // Get filtered bookings
  var filtered = all
    .filter(function (b) {
      if (statusF === "pending") return b.status === "pending";
      if (statusF === "approved") return b.status === "approved";
      if (statusF === "rejected") return b.status === "rejected";
      return true; // 'all'
    })
    .filter(function (b) {
      return inTimeRange(b.created_at);
    });

  var list = document.getElementById("conflictList");

  if (statusF === "pending" || statusF === "all") {
    var showPending = filtered.filter(function (b) {
      return b.status === "pending";
    });
    if (!showPending.length && statusF === "pending") {
      list.innerHTML =
        '<div class="schedule-card" style="padding:40px;text-align:center;color:var(--text3);">Tidak ada pengajuan pending saat ini &#10003;</div>' +
        buildHistoryTable(all);
      return;
    }
    var pendingHTML = showPending
      .slice()
      .reverse()
      .map(function (b) {
        var cf = DB.getConflicts(
          b.room_id,
          b.waktu_mulai,
          b.waktu_selesai,
          b.id,
        );
        var cfNote =
          cf.length > 0
            ? '<span style="color:var(--yellow);font-size:.77rem;">&#9888; ' +
              cf.length +
              " pengajuan lain beriris waktu</span>"
            : '<span style="color:var(--green);font-size:.77rem;">&#10003; Tidak ada konflik</span>';
        // Calculate deadline: 24h from creation
        var created = new Date(b.created_at);
        var deadline = new Date(created.getTime() + 24 * 60 * 60 * 1000);
        var now = new Date();
        var hoursLeft = Math.max(0, Math.round((deadline - now) / 3600000));
        var deadlineBadge =
          '<span style="font-size:.72rem;color:' +
          (hoursLeft < 3 ? "var(--red)" : "var(--yellow)") +
          ';">&#9201; Tenggat: ' +
          hoursLeft +
          " jam lagi</span>";
        return (
          '<div class="conflict-card">' +
          '<div class="cc-info">' +
          '<div class="cc-room">' +
          b.room_nama +
          "</div>" +
          '<div class="cc-meta">' +
          "<span>&#128100; " +
          b.user_nama +
          ' <span class="role-tag rt-' +
          b.user_role +
          '" style="font-size:.62rem;">' +
          b.user_role +
          "</span></span>" +
          "<span>&#128197; " +
          fmtDate(b.waktu_mulai) +
          "</span>" +
          "<span>&#9201; s.d. " +
          fmtDate(b.waktu_selesai) +
          "</span>" +
          "<span>&#128101; " +
          b.estimasi_peserta +
          " org</span>" +
          "</div>" +
          '<div class="cc-purpose">' +
          b.tujuan_acara +
          "</div>" +
          '<div style="display:flex;gap:10px;margin-top:5px;">' +
          cfNote +
          "&nbsp;&nbsp;" +
          deadlineBadge +
          "</div>" +
          '<div class="cc-id" style="margin-top:4px;">ID: ' +
          b.id +
          " &middot; Diajukan: " +
          fmtDate(b.created_at) +
          "</div>" +
          "</div>" +
          '<div class="cc-actions">' +
          '<button class="btn-acc" onclick="approveBooking(\'' +
          b.id +
          "')\">&#10003; ACC</button>" +
          '<button class="btn-rej" onclick="openRejectModal(\'' +
          b.id +
          "')\">&#10005; Tolak</button>" +
          "</div></div>"
        );
      })
      .join("");
    list.innerHTML = pendingHTML + buildHistoryTable(all);
  } else {
    // Showing approved/rejected/all history
    list.innerHTML = buildHistoryTable(filtered, true);
  }
}

function buildHistoryTable(bookings, fullView) {
  var hist = bookings
    .filter(function (b) {
      return (
        b.status === "approved" ||
        b.status === "rejected" ||
        b.status === "cancelled"
      );
    })
    .slice()
    .reverse();
  if (!hist.length && !fullView) return "";

  var rows = hist.length
    ? hist
        .map(function (b) {
          var sc = STATUS_CFG[b.status] || STATUS_CFG.unknown;
          return (
            "<tr>" +
            '<td style="font-weight:600;">' +
            b.room_nama +
            "</td>" +
            '<td style="font-size:.82rem;">' +
            b.user_nama +
            '<br><span style="font-size:.7rem;color:var(--text3);">' +
            b.user_role +
            "</span></td>" +
            '<td style="font-size:.82rem;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
            b.tujuan_acara +
            "</td>" +
            '<td style="font-size:.78rem;color:var(--text2);">' +
            fmtDate(b.waktu_mulai) +
            "</td>" +
            '<td><span class="pill ' +
            sc.pill +
            '" style="font-size:.68rem;"><span class="dot" style="background:' +
            sc.color +
            '"></span>' +
            sc.label +
            "</span></td>" +
            '<td style="font-size:.78rem;color:var(--text2);">' +
            (b.catatan_val || "-") +
            "</td>" +
            "</tr>"
          );
        })
        .join("")
    : '<tr><td colspan="6" class="empty-cell">Belum ada riwayat.</td></tr>';

  return (
    '<div class="table-card" style="margin-top:' +
    (fullView ? "0" : "16px") +
    '">' +
    '<div class="table-head"><h3>&#128203; Riwayat Keputusan</h3>' +
    '<span style="font-size:.78rem;color:var(--text3);">' +
    hist.length +
    " entri</span></div>" +
    '<div class="table-wrap">' +
    "<table><thead><tr>" +
    "<th>Ruangan</th><th>Pengaju</th><th>Tujuan</th><th>Waktu</th><th>Status</th><th>Catatan</th>" +
    "</tr></thead><tbody>" +
    rows +
    "</tbody></table></div></div>"
  );
}

function approveBooking(id) {
  var b = DB.getBookings().find(function (x) {
    return x.id === id;
  });
  if (!b) return;
  var cf = DB.getConflicts(b.room_id, b.waktu_mulai, b.waktu_selesai, id);
  cf.forEach(function (c) {
    DB.updateBooking(c.id, {
      status: "rejected",
      catatan_val:
        'Kalah antrean dengan "' + b.tujuan_acara + '" (' + b.user_nama + ")",
    });
  });
  DB.updateBooking(id, {
    status: "approved",
    catatan_val: "Disetujui oleh Validator",
  });
  sendWAToUser(b, "approved", "Disetujui oleh Validator");
  cf.forEach(function (c) {
    sendWAToUser(c, "rejected", "Kalah antrean");
  });
  toast(
    "Booking " +
      b.room_nama +
      " disetujui." +
      (cf.length ? " " + cf.length + " lainnya ditolak otomatis." : ""),
    "success",
  );
  renderValidatorPage();
  renderCampusSVG();
  updatePendingBadge();
}
function openRejectModal(id) {
  rejectTargetId = id;
  document.getElementById("rejectReason").value = "";
  openOverlay("rejectOverlay");
}
function submitReject() {
  if (!rejectTargetId) return;
  var reason =
    document.getElementById("rejectReason").value.trim() ||
    "Ditolak oleh Validator";
  var b = DB.getBookings().find(function (x) {
    return x.id === rejectTargetId;
  });
  DB.updateBooking(rejectTargetId, { status: "rejected", catatan_val: reason });
  sendWAToUser(b, "rejected", reason);
  closeOverlay("rejectOverlay");
  toast("Booking " + (b ? b.room_nama : "") + " ditolak.", "error");
  rejectTargetId = null;
  renderValidatorPage();
  renderCampusSVG();
  updatePendingBadge();
}

// ── ADMIN: Rooms ─────────────────────────────────────────────
function renderAdminPage() {
  var rooms = DB.getRooms();
  console.log("renderAdminPage - Total rooms:", rooms.length);
  var container = document.getElementById("roomManageList");
  if (!container) {
    console.error("roomManageList container not found!");
    return;
  }
  var grouped = {};
  rooms.forEach(function (r) {
    var k = r.tipe === "lab" ? "kelas" : r.tipe || "kelas";
    if (!grouped[k]) grouped[k] = [];
    grouped[k].push(r);
  });
  var gMeta = {
    kelas: {
      label: "Ruang Kelas & Lab",
      icon: "&#127979;",
      color: "var(--blue)",
    },
    fasilitas: {
      label: "Fasilitas Umum",
      icon: "&#127963;",
      color: "var(--green)",
    },
    parkiran: { label: "Parkiran", icon: "&#127359;", color: "var(--text3)" },
    sekre: { label: "Sekretariat", icon: "&#127970;", color: "var(--yellow)" },
  };
  var coreIds = [
    "area-kantin1",
    "area-kantin2",
    "area-masjid",
    "area-lapangan",
    "area-yayasan",
    "area-park-mhs",
    "area-gerbang",
  ];
  var katOpts =
    '<option value="bebas">Bebas (Hijau)</option>' +
    '<option value="terbatas">Terbatas (Biru)</option>' +
    '<option value="khusus">Khusus (Abu)</option>' +
    '<option value="umum">Umum (Putih)</option>';
  var html =
    '<div style="padding:12px 18px 8px;font-size:.78rem;color:var(--text3);">' +
    "Total " +
    rooms.length +
    " area &nbsp;&mdash;&nbsp; Klik dropdown untuk ubah kategori/status, perubahan langsung update denah</div>";

  ["kelas", "fasilitas", "parkiran", "sekre"].forEach(function (key) {
    var items = grouped[key];
    if (!items || !items.length) return;
    var meta = gMeta[key];
    html +=
      '<div style="padding:8px 18px 4px;font-size:.72rem;font-weight:700;color:' +
      meta.color +
      ';text-transform:uppercase;letter-spacing:.08em;border-top:1px solid var(--border);display:flex;align-items:center;gap:6px;">' +
      meta.icon +
      " " +
      meta.label +
      ' <span style="font-size:.7rem;font-weight:400;color:var(--text3);">(' +
      items.length +
      ")</span></div>";
    items.forEach(function (r) {
      var st = DB.getRoomStatus(r.id);
      var sc = STATUS_CFG[st] || STATUS_CFG.unknown;
      var isCore = coreIds.includes(r.id);
      var fasStr =
        r.fasilitas.slice(0, 3).join(", ") +
        (r.fasilitas.length > 3 ? "..." : "");
      html +=
        '<div class="room-row">' +
        '<div class="rr-info">' +
        '<span class="rr-name">' +
        r.nama +
        "</span>" +
        '<span class="rr-cap">' +
        (r.lantai > 0
          ? "Lantai " + r.lantai + " &middot; "
          : r.gedung === "kampus"
            ? "Area Kampus &middot; "
            : "") +
        (r.kapasitas > 0 ? r.kapasitas + " org &middot; " : "") +
        '<span style="color:var(--text3);">' +
        fasStr +
        "</span>" +
        "</span>" +
        "</div>" +
        '<div class="rr-actions">' +
        '<span class="pill ' +
        sc.pill +
        '" style="font-size:.66rem;min-width:72px;justify-content:center;">' +
        sc.label +
        "</span>" +
        '<select class="sel-sm" onchange="adminSetKategori(\'' +
        r.id +
        "',this.value)\">" +
        katOpts.replace(
          'value="' + r.kategori + '"',
          'value="' + r.kategori + '" selected',
        ) +
        "</select>" +
        '<select class="sel-sm" onchange="adminSetFisik(\'' +
        r.id +
        "',this.value)\">" +
        '<option value="aktif"' +
        (r.status_fisik === "aktif" ? " selected" : "") +
        ">Aktif</option>" +
        '<option value="maintenance"' +
        (r.status_fisik === "maintenance" ? " selected" : "") +
        ">Maintenance</option>" +
        "</select>" +
        '<button class="btn-icon-sm" onclick="openEditRoomModal(\'' +
        r.id +
        '\')" title="Edit">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
        "</button>" +
        (!isCore
          ? '<button class="btn-icon-sm danger" onclick="deleteRoom(\'' +
            r.id +
            '\')" title="Hapus">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>' +
            "</button>"
          : '<span style="font-size:.68rem;color:var(--text3);padding:0 4px;">Core</span>') +
        "</div></div>";
    });
  });
  container.innerHTML = html;
}
function adminSetKategori(id, val) {
  DB.updateRoom(id, { kategori: val });
  renderCampusSVG();
  renderAdminPage();
  toast('Kategori diubah ke "' + val + '".', "success");
  dispatchUpdate("room");
}
function adminSetFisik(id, val) {
  DB.updateRoom(id, { status_fisik: val });
  renderCampusSVG();
  renderAdminPage();
  toast('Status fisik diubah ke "' + val + '".', "success");
  dispatchUpdate("room");
}

function openAddRoomModal() {
  editingRoomId = null;
  document.getElementById("roomFormTitle").textContent = "Tambah Ruangan";
  ["rfId", "rfNama", "rfKap", "rfFasilitas"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  document.getElementById("rfLantai").value = "1";
  document.getElementById("rfKategori").value = "terbatas";
  document.getElementById("rfFasilitas").value =
    "AC, Proyektor, Papan Tulis, Kursi, Meja Dosen";
  document.getElementById("rfStatus").value = "aktif";
  openOverlay("roomFormOverlay");
}
function openEditRoomModal(roomId) {
  var room = DB.getRoom(roomId);
  if (!room) return;
  editingRoomId = roomId;
  document.getElementById("roomFormTitle").textContent = "Edit Ruangan";
  document.getElementById("rfId").value = roomId;
  document.getElementById("rfNama").value = room.nama;
  document.getElementById("rfLantai").value = String(room.lantai);
  document.getElementById("rfKap").value = room.kapasitas;
  document.getElementById("rfKategori").value = room.kategori;
  document.getElementById("rfFasilitas").value = room.fasilitas.join(", ");
  document.getElementById("rfStatus").value = room.status_fisik;
  openOverlay("roomFormOverlay");
}
function submitRoomForm() {
  var nama = document.getElementById("rfNama").value.trim();
  var lantai = parseInt(document.getElementById("rfLantai").value);
  var kap = parseInt(document.getElementById("rfKap").value) || 0;
  var kat = document.getElementById("rfKategori").value;
  var fasRaw = document.getElementById("rfFasilitas").value;
  var status = document.getElementById("rfStatus").value;
  if (!nama) {
    toast("Harap isi nama ruangan.", "error");
    return;
  }
  var fasilitas = fasRaw
    .split(",")
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);
  var data = {
    nama: nama,
    lantai: lantai,
    gedung: "utama",
    kapasitas: kap,
    kategori: kat,
    fasilitas: fasilitas,
    status_fisik: status,
    metadata: {},
  };
  if (editingRoomId) {
    DB.updateRoom(editingRoomId, data);
    toast("Ruangan diperbarui.", "success");
  } else {
    DB.addRoom(data);
    toast("Ruangan ditambahkan.", "success");
  }
  closeOverlay("roomFormOverlay");
  renderAdminPage();
  renderCampusSVG();
  dispatchUpdate("room");
}
function deleteRoom(id) {
  var room = DB.getRoom(id);
  if (!confirm('Hapus "' + (room ? room.nama : "ruangan ini") + '"?')) return;
  DB.deleteRoom(id);
  renderAdminPage();
  renderCampusSVG();
  toast("Ruangan dihapus.", "info");
}

// ── ADMIN: Users ─────────────────────────────────────────────
function renderUsersPage() {
  var allUsers = DB.getUsers();
  var roleF = document.getElementById("usersRoleFilter");
  var prodiF = document.getElementById("usersProdiFilter");
  var roleFilter = roleF ? roleF.value : "";
  var prodiFilter = prodiF ? prodiF.value : "";
  var users = allUsers.filter(function (u) {
    if (roleFilter && u.role !== roleFilter) return false;
    if (prodiFilter && u.prodi !== prodiFilter) return false;
    return true;
  });
  var tbody = document.getElementById("usersTbody");
  var rl = {
    mahasiswa: "Mahasiswa",
    dosen: "Dosen",
    validator: "Validator",
    admin: "Admin",
  };
  var prodiMap = {
    informatika: "Informatika",
    agribisnis: "Agribisnis",
    teknik_mesin: "Teknik Mesin",
    akuntansi: "Akuntansi",
    manajemen: "Manajemen",
  };
  var groups = ["admin", "validator", "dosen", "mahasiswa"];
  var rows = "";
  groups.forEach(function (role) {
    var grpUsers = users.filter(function (u) {
      return u.role === role;
    });
    if (!grpUsers.length) return;
    var rlabel = rl[role] || role;
    var rcols = {
      admin: "var(--red)",
      validator: "var(--yellow)",
      dosen: "var(--green)",
      mahasiswa: "var(--blue)",
    };
    rows +=
      '<tr><td colspan="6" style="padding:8px 14px 4px;font-size:.72rem;font-weight:700;' +
      "color:" +
      (rcols[role] || "var(--text3)") +
      ";text-transform:uppercase;letter-spacing:.08em;" +
      'background:var(--bg2);">' +
      rlabel +
      " (" +
      grpUsers.length +
      ")</td></tr>";
    grpUsers.forEach(function (u) {
      var prodiLabel = u.prodi ? prodiMap[u.prodi] || u.prodi : "";
      var prodiSpan = prodiLabel
        ? '<br><span style="font-size:.72rem;color:var(--text3);">' +
          prodiLabel +
          "</span>"
        : "";
      var nimVal = u.nim_nip || "-";
      var waVal = u.wa || "-";
      var delBtn =
        u.role !== "admin"
          ? '<button class="btn-sm danger" onclick="deleteUser(\'' +
            u.id +
            "')\">Hapus</button>"
          : '<span style="font-size:.75rem;color:var(--text3);">Protected</span>';
      rows +=
        "<tr>" +
        '<td style="font-weight:600;">' +
        u.nama +
        "</td>" +
        '<td class="mono" style="font-size:.8rem;">' +
        nimVal +
        "</td>" +
        '<td><span class="role-tag rt-' +
        u.role +
        '">' +
        rlabel +
        "</span>" +
        prodiSpan +
        "</td>" +
        '<td style="font-size:.82rem;">' +
        waVal +
        "</td>" +
        '<td style="font-size:.8rem;color:var(--text3);">' +
        fmtDateShort(u.created_at) +
        "</td>" +
        "<td>" +
        delBtn +
        "</td>" +
        "</tr>";
    });
  });
  if (!rows)
    rows =
      '<tr><td colspan="6" class="empty-cell">Tidak ada pengguna ditemukan.</td></tr>';
  tbody.innerHTML = rows;
}
function deleteUser(id) {
  var users = DB.getUsers();
  var u = users.find(function (x) {
    return x.id === id;
  });
  if (!confirm('Hapus pengguna "' + (u ? u.nama : "ini") + '"?')) return;
  DB.saveUsers(
    users.filter(function (x) {
      return x.id !== id;
    }),
  );
  renderUsersPage();
  toast("Pengguna dihapus.", "info");
}

// ── AI ───────────────────────────────────────────────────────
var aiOpen = false;
function toggleAI() {
  aiOpen = !aiOpen;
  document.getElementById("aiDrawer").classList.toggle("open", aiOpen);
  if (aiOpen) document.getElementById("aiInput").focus();
}
function sendAI() {
  var input = document.getElementById("aiInput");
  var q = input.value.trim();
  if (!q) return;
  addAIMsg(q, "user");
  input.value = "";
  setTimeout(function () {
    addAIMsg(aiAnswer(q), "bot");
  }, 400);
}
function addAIMsg(text, role) {
  var msgs = document.getElementById("aiMsgs");
  var div = document.createElement("div");
  div.className = "ai-msg " + role;
  div.innerHTML = text;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}
function aiAnswer(q) {
  var ql = q.toLowerCase();
  var rooms = DB.getRooms().filter(function (r) {
    return r.tipe === "kelas" || r.tipe === "lab";
  });
  var cap = ql.match(/(\d+)\s*orang/);
  if (cap) {
    var n = parseInt(cap[1]);
    var found = rooms.filter(function (r) {
      return (
        r.kapasitas >= n &&
        r.status_fisik === "aktif" &&
        r.kategori !== "khusus"
      );
    });
    if (!found.length)
      return (
        "Tidak ada ruangan dengan kapasitas &ge;" + n + " orang yang tersedia."
      );
    return (
      "Ruangan untuk &ge;" +
      n +
      " orang:<br>" +
      found
        .map(function (r) {
          return (
            "&bull; <strong>" +
            r.nama +
            "</strong> (" +
            r.kapasitas +
            " org, " +
            r.kategori +
            ")"
          );
        })
        .join("<br>")
    );
  }
  if (ql.includes("proyektor")) {
    var found2 = rooms.filter(function (r) {
      return r.metadata && r.metadata.proyektor && r.status_fisik === "aktif";
    });
    return (
      "Ruangan berproyektor:<br>" +
      found2
        .map(function (r) {
          return "&bull; <strong>" + r.nama + "</strong>";
        })
        .join("<br>")
    );
  }
  if (ql.includes("pc") || ql.includes("komputer")) {
    var found3 = rooms.filter(function (r) {
      return r.metadata && r.metadata.pc && r.status_fisik === "aktif";
    });
    return found3.length
      ? "Ruangan dengan PC: " +
          found3
            .map(function (r) {
              return r.nama;
            })
            .join(", ")
      : "Tidak ada ruangan PC aktif.";
  }
  if (
    ql.includes("kosong") ||
    ql.includes("tersedia") ||
    ql.includes("available")
  ) {
    var avail = rooms.filter(function (r) {
      return ["available", "restricted"].includes(DB.getRoomStatus(r.id));
    });
    if (!avail.length)
      return "Semua ruangan sedang digunakan atau maintenance.";
    return (
      "Ruangan tersedia:<br>" +
      avail
        .map(function (r) {
          return (
            "&bull; <strong>" +
            r.nama +
            "</strong> &mdash; " +
            STATUS_CFG[DB.getRoomStatus(r.id)].label
          );
        })
        .join("<br>")
    );
  }
  var foundR = rooms.find(function (r) {
    return (
      r.nama.toLowerCase().includes(ql) || ql.includes(r.nama.toLowerCase())
    );
  });
  if (foundR) {
    var st = DB.getRoomStatus(foundR.id);
    return (
      "<strong>" +
      foundR.nama +
      "</strong><br>Kapasitas: " +
      foundR.kapasitas +
      " org<br>Status: " +
      STATUS_CFG[st].label +
      "<br>Fasilitas: " +
      foundR.fasilitas.join(", ")
    );
  }
  return 'Coba tanya:<br>&bull; "Cari ruang untuk 40 orang"<br>&bull; "Ruang mana yang ada proyektor"<br>&bull; "Ruang mana yang kosong sekarang"';
}
document.addEventListener("DOMContentLoaded", function () {
  var ai = document.getElementById("aiInput");
  if (ai)
    ai.addEventListener("keydown", function (e) {
      if (e.key === "Enter") sendAI();
    });
});

// ── RECURRING BOOKING (Dosen) ─────────────────────────────────
function openRecurringModal(roomId) {
  var room = DB.getRoom(roomId);
  if (!room) return;
  var el = document.getElementById("recurringOverlay");
  if (!el) {
    var ov = document.createElement("div");
    ov.id = "recurringOverlay";
    ov.className = "overlay";
    ov.innerHTML =
      '<div class="modal" style="max-width:520px;">' +
      '<div class="modal-head"><h2>Booking Berulang \u2014 <span id="rrecRoomName"></span></h2>' +
      '<button class="modal-close" onclick="closeOverlay(\'recurringOverlay\')">&#10005;</button></div>' +
      '<div class="modal-body">' +
      '<p style="font-size:.85rem;color:var(--text2);margin-bottom:16px;line-height:1.6;">' +
      "Booking otomatis untuk <strong>hari & jam yang sama</strong> selama 1 bulan ke depan (4 minggu). " +
      "Cocok untuk jadwal perkuliahan rutin.</p>" +
      '<input type="hidden" id="rrecRoomId"/>' +
      '<div class="booking-form">' +
      '<div class="fg"><label>Tujuan / Mata Kuliah</label>' +
      '<input type="text" id="rrecTujuan" placeholder="Contoh: Perkuliahan Basis Data, Praktikum..."/></div>' +
      '<div class="form-row-2">' +
      '<div class="fg"><label>Hari</label>' +
      '<select id="rrecHari"><option value="1">Senin</option><option value="2">Selasa</option>' +
      '<option value="3">Rabu</option><option value="4">Kamis</option>' +
      '<option value="5">Jumat</option><option value="6">Sabtu</option></select></div>' +
      '<div class="fg"><label>Jam Mulai</label>' +
      '<input type="time" id="rrecMulai" value="08:00"/></div>' +
      "</div>" +
      '<div class="fg"><label>Durasi (jam)</label>' +
      '<select id="rrecDurasi"><option value="1">1 jam</option><option value="1.5">1.5 jam</option>' +
      '<option value="2" selected>2 jam</option><option value="3">3 jam</option></select></div>' +
      '<div class="fg"><label>Estimasi Peserta</label>' +
      '<input type="number" id="rrecPeserta" min="1" placeholder="Jumlah mahasiswa..."/></div>' +
      '<div id="rrecPreview" style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:12px;font-size:.8rem;color:var(--text2);"></div>' +
      '<button class="btn-primary" onclick="submitRecurring()">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>' +
      " Buat Semua Booking (4x)</button>" +
      "</div></div></div>";
    ov.addEventListener("click", function (e) {
      if (e.target === ov) ov.classList.remove("open");
    });
    document.body.appendChild(ov);
  }
  document.getElementById("rrecRoomId").value = roomId;
  document.getElementById("rrecRoomName").textContent = room.nama;
  document.getElementById("rrecTujuan").value = "";
  document.getElementById("rrecPeserta").value = "";
  updateRecurringPreview();
  ["rrecHari", "rrecMulai", "rrecDurasi"].forEach(function (id) {
    document.getElementById(id).onchange = updateRecurringPreview;
  });
  openOverlay("recurringOverlay");
}

function updateRecurringPreview() {
  var dayNames = [
    "",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
    "Minggu",
  ];
  var hari = parseInt(document.getElementById("rrecHari").value);
  var mulaiT = document.getElementById("rrecMulai").value || "08:00";
  var dur = parseFloat(document.getElementById("rrecDurasi").value) || 2;
  var dates = getNextFourWeekdays(hari);
  var lines = dates.map(function (d) {
    var ds = d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    var selesaiT = addHours(mulaiT, dur);
    return "&#128197; " + ds + " &nbsp;" + mulaiT + " \u2013 " + selesaiT;
  });
  var prev = document.getElementById("rrecPreview");
  if (prev)
    prev.innerHTML =
      "<strong>Jadwal yang akan dibuat:</strong><br>" + lines.join("<br>");
}

function getNextFourWeekdays(dayOfWeek) {
  var result = [];
  var d = new Date();
  d.setHours(0, 0, 0, 0);
  var count = 0;
  while (result.length < 4 && count < 60) {
    d.setDate(d.getDate() + 1);
    count++;
    if (d.getDay() === dayOfWeek % 7) result.push(new Date(d));
  }
  return result;
}

function addHours(timeStr, hours) {
  var parts = timeStr.split(":");
  var totalMin =
    parseInt(parts[0]) * 60 + parseInt(parts[1]) + Math.round(hours * 60);
  var h = Math.floor(totalMin / 60) % 24;
  var m = totalMin % 60;
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}

function submitRecurring() {
  var roomId = document.getElementById("rrecRoomId").value;
  var tujuan = document.getElementById("rrecTujuan").value.trim();
  var hari = parseInt(document.getElementById("rrecHari").value);
  var mulaiT = document.getElementById("rrecMulai").value || "08:00";
  var dur = parseFloat(document.getElementById("rrecDurasi").value) || 2;
  var peserta = parseInt(document.getElementById("rrecPeserta").value) || 0;
  var room = DB.getRoom(roomId);
  if (!tujuan) {
    toast("Harap isi tujuan/mata kuliah.", "error");
    return;
  }
  if (!peserta) {
    toast("Harap isi estimasi peserta.", "error");
    return;
  }
  if (peserta > room.kapasitas) {
    toast("Peserta melebihi kapasitas " + room.kapasitas + ".", "error");
    return;
  }
  var dates = getNextFourWeekdays(hari);
  var created = 0;
  dates.forEach(function (d) {
    var mulaiISO = d.toISOString().slice(0, 10) + "T" + mulaiT;
    var selesaiT = addHours(mulaiT, dur);
    var selesaiISO = d.toISOString().slice(0, 10) + "T" + selesaiT;
    var conflicts = DB.getConflicts(roomId, mulaiISO, selesaiISO);
    var autoApprove = room.kategori === "bebas" && conflicts.length === 0;
    DB.addBooking({
      room_id: roomId,
      room_nama: room.nama,
      user_id: session.id,
      user_nama: session.nama,
      user_wa: session.wa,
      user_role: session.role,
      tujuan_acara: tujuan + " (Berulang)",
      waktu_mulai: mulaiISO,
      waktu_selesai: selesaiISO,
      estimasi_peserta: peserta,
      catatan_tambahan: "Booking berulang mingguan",
      status: autoApprove ? "approved" : "pending",
    });
    created++;
  });
  closeOverlay("recurringOverlay");
  closeRoomPanel();
  renderCampusSVG();
  updatePendingBadge();
  toast(
    "Berhasil membuat " +
      created +
      " booking berulang untuk " +
      room.nama +
      "!",
    "success",
  );
}

// ── VALIDATOR HISTORY ─────────────────────────────────────────
function renderValidatorHistory() {
  var all = DB.getBookings().filter(function (b) {
    return (
      b.status === "approved" ||
      b.status === "rejected" ||
      b.status === "cancelled"
    );
  });
  if (!all.length)
    return '<div style="text-align:center;padding:24px;color:var(--text3);">Belum ada riwayat.</div>';
  return (
    '<table style="width:100%;border-collapse:collapse;">' +
    "<thead><tr>" +
    '<th style="padding:8px 12px;text-align:left;font-size:.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;background:var(--bg2);border-bottom:1px solid var(--border);">Ruangan</th>' +
    '<th style="padding:8px 12px;text-align:left;font-size:.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;background:var(--bg2);border-bottom:1px solid var(--border);">Pengaju</th>' +
    '<th style="padding:8px 12px;text-align:left;font-size:.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;background:var(--bg2);border-bottom:1px solid var(--border);">Tujuan</th>' +
    '<th style="padding:8px 12px;text-align:left;font-size:.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;background:var(--bg2);border-bottom:1px solid var(--border);">Waktu</th>' +
    '<th style="padding:8px 12px;text-align:left;font-size:.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;background:var(--bg2);border-bottom:1px solid var(--border);">Status</th>' +
    '<th style="padding:8px 12px;text-align:left;font-size:.72rem;font-weight:700;color:var(--text3);text-transform:uppercase;background:var(--bg2);border-bottom:1px solid var(--border);">Catatan</th>' +
    "</tr></thead><tbody>" +
    all
      .slice()
      .reverse()
      .map(function (b) {
        var sc = STATUS_CFG[b.status] || STATUS_CFG.unknown;
        return (
          '<tr style="border-bottom:1px solid var(--border);">' +
          '<td style="padding:10px 12px;font-weight:600;font-size:.84rem;">' +
          b.room_nama +
          "</td>" +
          '<td style="padding:10px 12px;font-size:.82rem;">' +
          b.user_nama +
          '<br><span style="font-size:.72rem;color:var(--text3);">' +
          b.user_role +
          "</span></td>" +
          '<td style="padding:10px 12px;font-size:.82rem;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
          b.tujuan_acara +
          "</td>" +
          '<td style="padding:10px 12px;font-size:.78rem;color:var(--text2);">' +
          fmtDate(b.waktu_mulai) +
          "</td>" +
          '<td style="padding:10px 12px;"><span class="pill ' +
          sc.pill +
          '" style="font-size:.68rem;"><span class="dot" style="background:' +
          sc.color +
          '"></span>' +
          sc.label +
          "</span></td>" +
          '<td style="padding:10px 12px;font-size:.78rem;color:var(--text2);">' +
          (b.catatan_val || "\u2014") +
          "</td>" +
          "</tr>"
        );
      })
      .join("") +
    "</tbody></table>"
  );
}

// ── SIDEBAR TOGGLE (mobile) ────────────────────────────────
function toggleSidebar() {
  var sb = document.getElementById("sidebar");
  var ov = document.getElementById("sidebarOverlay");
  var isOpen = sb.classList.contains("mobile-open");
  if (isOpen) {
    closeSidebar();
  } else {
    sb.classList.add("mobile-open");
    if (ov) ov.classList.add("show");
  }
}
function closeSidebar() {
  var sb = document.getElementById("sidebar");
  var ov = document.getElementById("sidebarOverlay");
  sb.classList.remove("mobile-open");
  if (ov) ov.classList.remove("show");
}

// Close sidebar when nav item clicked on mobile
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".nav-item").forEach(function (el) {
    el.addEventListener("click", function () {
      if (window.innerWidth <= 860) closeSidebar();
    });
  });
  // Touch swipe to close sidebar
  var startX = 0;
  var sb = document.getElementById("sidebar");
  if (sb) {
    sb.addEventListener(
      "touchstart",
      function (e) {
        startX = e.touches[0].clientX;
      },
      { passive: true },
    );
    sb.addEventListener(
      "touchend",
      function (e) {
        if (e.changedTouches[0].clientX - startX < -50) closeSidebar();
      },
      { passive: true },
    );
  }
});

// ── REALTIME COLOR REFRESH ────────────────────────────────
// Poll every 30 seconds to update room colors (for time-based status changes)
setInterval(function () {
  renderCampusSVG();
}, 30000);

// ── WhatsApp Notification Info ─────────────────────────────
function showWANotifInfo(roomNama, status, waNumber) {
  var msgs = {
    approved:
      "Booking Anda untuk *" +
      roomNama +
      "* telah *DISETUJUI* ✅\nSilakan datang tepat waktu.",
    pending:
      "Booking Anda untuk *" +
      roomNama +
      "* sedang *DIPROSES* ⏳\nNotifikasi akan dikirim saat disetujui/ditolak.",
    rejected:
      "Booking Anda untuk *" +
      roomNama +
      "* *DITOLAK* ❌\nSilakan hubungi validator untuk informasi lebih lanjut.",
  };
  var waMsg = msgs[status] || "";
  var waUrl =
    "https://wa.me/" +
    waNumber +
    "?text=" +
    encodeURIComponent("[UNPERBA Smart Campus]\n" + waMsg);

  // Show info popup
  var bg = document.createElement("div");
  bg.style.cssText =
    "position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,0.4);display:flex;align-items:flex-end;justify-content:center;padding:16px;";
  var box = document.createElement("div");
  box.style.cssText =
    "background:var(--surface);border:1px solid var(--border2);border-radius:16px 16px 16px 16px;padding:20px 22px;max-width:440px;width:100%;box-shadow:var(--shadow-lg);margin-bottom:80px;";
  box.innerHTML =
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">' +
    '<div style="width:36px;height:36px;border-radius:50%;background:#25d366;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
    "</div>" +
    '<div><div style="font-weight:700;font-size:.95rem;">Notifikasi WhatsApp</div>' +
    '<div style="font-size:.78rem;color:var(--text2);">Kirim ke: +' +
    waNumber +
    "</div></div></div>" +
    '<div style="background:var(--surface2);border-radius:10px;padding:12px;font-size:.83rem;line-height:1.6;color:var(--text2);margin-bottom:14px;font-family:var(--font-mono);white-space:pre-wrap;">' +
    "[UNPERBA Smart Campus]\n" +
    waMsg +
    "</div>" +
    '<div style="font-size:.76rem;color:var(--text3);margin-bottom:14px;">&#8505; Dalam produksi, notifikasi ini dikirim otomatis via WhatsApp API. Untuk demo, klik tombol di bawah untuk simulasi.</div>' +
    '<div style="display:flex;gap:8px;">' +
    '<a href="' +
    waUrl +
    '" target="_blank" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:9px;background:#25d366;color:#fff;font-weight:700;font-size:.87rem;text-decoration:none;">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
    " Buka WhatsApp</a>" +
    '<button onclick="this.closest(\'div[style]\').parentElement.remove()" style="padding:10px 16px;border-radius:9px;background:var(--surface2);color:var(--text);border:1px solid var(--border2);font-family:var(--font);font-size:.87rem;font-weight:600;cursor:pointer;">Tutup</button>' +
    "</div>";
  bg.appendChild(box);
  bg.addEventListener("click", function (e) {
    if (e.target === bg) bg.remove();
  });
  document.body.appendChild(bg);
  setTimeout(function () {
    bg.remove();
  }, 8000);
}

// ── WA notification on approve/reject (for validator) ──────
function sendWAToUser(booking, status, catatan) {
  if (!booking || !booking.user_wa) return;
  var msgs = {
    approved:
      "Booking Anda untuk *" +
      booking.room_nama +
      "* pada " +
      fmtDate(booking.waktu_mulai) +
      " telah *DISETUJUI* ✅",
    rejected:
      "Booking Anda untuk *" +
      booking.room_nama +
      "* pada " +
      fmtDate(booking.waktu_mulai) +
      " *DITOLAK* ❌\nAlasan: " +
      (catatan || "Tidak ada keterangan"),
  };
  var msg = msgs[status] || "";
  if (msg && booking.user_wa) {
    var waUrl =
      "https://wa.me/" +
      booking.user_wa +
      "?text=" +
      encodeURIComponent("[UNPERBA Smart Campus]\n" + msg);
    // Auto-open in new tab (will be blocked by popup blocker, that's normal)
    // In production: replace with actual WA Business API call
    var link = document.createElement("a");
    link.href = waUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.click();
  }
}
