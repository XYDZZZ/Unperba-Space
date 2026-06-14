// ============================================================
// UNPERBA DATA STORE v5 — Supabase Backend
// ============================================================
// STRATEGI: "Cache-Sync"
// - DB.init() async: load rooms+bookings dari Supabase ke cache memory
// - getRooms()/getBookings()/dst tetap SYNC (baca dari cache) agar
//   dashboard.js, map.js, schedule.js TIDAK perlu di-rewrite total
// - addBooking/updateBooking/dst jadi ASYNC: kirim ke Supabase,
//   lalu update cache, lalu return Promise
// - Realtime subscription: setiap perubahan dari user lain otomatis
//   sync ke cache + trigger renderCampusSVG()
// ============================================================

// ── Supabase Client Setup ───────────────────────────────────
var SUPABASE_URL = 'https://fxgxgynrvtxwefpgfjly.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4Z3hneW5ydnR4d2VmcGdmamx5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MzU2OTUsImV4cCI6MjA5NTIxMTY5NX0.3RWd2-uTsbJq0OUT_lZDIVNOt29njXTX6VBJT_l8S0I';

var sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================
// DB OBJECT
// ============================================================
var DB = {
  THEME_KEY: 'unperba_theme',
  SESSION_KEY: 'unperba_session',

  // ── In-memory cache (synced from Supabase) ─────────────────
  _rooms: [],
  _bookings: [],
  _users: [],
  _ready: false,

  // ── INIT: load everything from Supabase ────────────────────
  // Call this once on page load (await DB.init()) BEFORE
  // calling renderCampusSVG()/showPage() etc.
  init: async function(){
    await Promise.all([
      this._loadRooms(),
      this._loadBookings(),
      this._loadUsers()
    ]);
    this._ready = true;
    this._subscribeRealtime();
    return true;
  },

  _loadRooms: async function(){
    var res = await sb.from('rooms').select('*').order('id');
    if(res.error){ console.error('loadRooms error:', res.error); this._rooms=[]; return; }
    this._rooms = res.data || [];
  },
  _loadBookings: async function(){
    var res = await sb.from('bookings').select('*').order('created_at');
    if(res.error){ console.error('loadBookings error:', res.error); this._bookings=[]; return; }
    this._bookings = res.data || [];
  },
  _loadUsers: async function(){
    var res = await sb.from('profiles').select('*').order('created_at');
    if(res.error){ console.error('loadUsers error:', res.error); this._users=[]; return; }
    this._users = res.data || [];
  },

  // ── REALTIME: auto-refresh cache when data changes ─────────
  _subscribeRealtime: function(){
    var self = this;
    sb.channel('rooms-changes')
      .on('postgres_changes', { event:'*', schema:'public', table:'rooms' }, function(){
        self._loadRooms().then(function(){
          if(typeof renderCampusSVG==='function') renderCampusSVG();
          if(typeof dispatchUpdate==='function') dispatchUpdate('room');
        });
      })
      .subscribe();

    sb.channel('bookings-changes')
      .on('postgres_changes', { event:'*', schema:'public', table:'bookings' }, function(){
        self._loadBookings().then(function(){
          if(typeof renderCampusSVG==='function') renderCampusSVG();
          if(typeof updatePendingBadge==='function') updatePendingBadge();
          if(typeof dispatchUpdate==='function') dispatchUpdate('booking');
        });
      })
      .subscribe();

    sb.channel('profiles-changes')
      .on('postgres_changes', { event:'*', schema:'public', table:'profiles' }, function(){
        self._loadUsers();
      })
      .subscribe();
  },

  // ============================================================
  // ROOMS — read (sync, from cache) + write (async, to Supabase)
  // ============================================================
  getRooms: function(){ return this._rooms; },
  getRoom: function(id){ return this._rooms.find(function(r){ return r.id===id; }); },

  addRoom: async function(room){
    var nr = Object.assign({
      id: 'room-'+Date.now(),
      status_fisik: room.status_fisik || 'aktif',
      tipe: room.tipe || 'kelas',
      fasilitas: room.fasilitas || [],
      metadata: room.metadata || {}
    }, room);
    var res = await sb.from('rooms').insert(nr).select().single();
    if(res.error){ console.error('addRoom error:', res.error); throw res.error; }
    this._rooms.push(res.data);
    return res.data;
  },

  updateRoom: async function(id, updates){
    var res = await sb.from('rooms').update(updates).eq('id', id).select().single();
    if(res.error){ console.error('updateRoom error:', res.error); throw res.error; }
    var i = this._rooms.findIndex(function(r){ return r.id===id; });
    if(i!==-1) this._rooms[i] = res.data;
    return res.data;
  },

  deleteRoom: async function(id){
    var res = await sb.from('rooms').delete().eq('id', id);
    if(res.error){ console.error('deleteRoom error:', res.error); throw res.error; }
    this._rooms = this._rooms.filter(function(r){ return r.id!==id; });
  },

  // ============================================================
  // BOOKINGS — read (sync, from cache) + write (async, to Supabase)
  // ============================================================
  getBookings: function(){ return this._bookings; },

  addBooking: async function(b){
    var nb = Object.assign({
      id: 'BK-'+Date.now(),
      created_at: new Date().toISOString(),
      status: 'pending',
      catatan_val: ''
    }, b);
    var res = await sb.from('bookings').insert(nb).select().single();
    if(res.error){ console.error('addBooking error:', res.error); throw res.error; }
    this._bookings.push(res.data);
    return res.data;
  },

  updateBooking: async function(id, updates){
    var res = await sb.from('bookings').update(updates).eq('id', id).select().single();
    if(res.error){ console.error('updateBooking error:', res.error); throw res.error; }
    var i = this._bookings.findIndex(function(b){ return b.id===id; });
    if(i!==-1) this._bookings[i] = res.data;
    return res.data;
  },

  getConflicts: function(roomId, start, end, excludeId){
    return this._bookings.filter(function(b){
      if(b.room_id!==roomId) return false;
      if(b.status==='rejected'||b.status==='cancelled') return false;
      if(excludeId && b.id===excludeId) return false;
      return new Date(b.waktu_mulai) < new Date(end) && new Date(b.waktu_selesai) > new Date(start);
    });
  },

  getRoomStatus: function(roomId, at){
    var room = this.getRoom(roomId);
    if(!room) return 'unknown';
    if(room.status_fisik !== 'aktif') return 'maintenance';
    if(room.kategori === 'khusus') return 'classified';
    var now = at || new Date();
    var bks = this._bookings;
    if(bks.find(function(b){ return b.room_id===roomId && b.status==='approved' && new Date(b.waktu_mulai)<=now && new Date(b.waktu_selesai)>=now; })) return 'engaged';
    if(bks.find(function(b){ return b.room_id===roomId && b.status==='pending'  && new Date(b.waktu_mulai)<=now && new Date(b.waktu_selesai)>=now; })) return 'pending';
    if(room.kategori === 'terbatas') return 'restricted';
    return 'available';
  },

  getBookingsForDay: function(date){
    var d = new Date(date), s = new Date(d), e = new Date(d);
    s.setHours(0,0,0,0); e.setHours(23,59,59,999);
    return this._bookings.filter(function(b){
      if(b.status==='cancelled'||b.status==='rejected') return false;
      return new Date(b.waktu_mulai) < e && new Date(b.waktu_selesai) > s;
    });
  },

  // ============================================================
  // USERS / PROFILES — read (sync, from cache)
  // ============================================================
  getUsers: function(){ return this._users; },

  // Delete user (Admin only — RLS enforced).
  // Note: this only removes the profile row. The auth.users record
  // remains (Supabase Admin API needed to fully delete auth user,
  // which requires service_role key — not safe in frontend).
  deleteUser: async function(id){
    var res = await sb.from('profiles').delete().eq('id', id);
    if(res.error){ console.error('deleteUser error:', res.error); throw res.error; }
    this._users = this._users.filter(function(u){ return u.id!==id; });
  },

  // ============================================================
  // AUTH — Supabase Auth (email derived from NIM/NIP)
  // ============================================================
  // Supabase Auth requires an email. We map NIM/NIP -> dummy email:
  //   "NIM001" -> "nim001@unperba.local"
  _nimToEmail: function(nimNip){
    return nimNip.trim().toLowerCase().replace(/\s+/g,'') + '@unperba.local';
  },

  // Login using NIM/NIP + password
  login: async function(nimNip, password){
    var email = this._nimToEmail(nimNip);
    var res = await sb.auth.signInWithPassword({ email: email, password: password });
    if(res.error) return { error: res.error };

    // Fetch profile for this user
    var pRes = await sb.from('profiles').select('*').eq('id', res.data.user.id).single();
    if(pRes.error) return { error: pRes.error };

    this.setSession(pRes.data);
    return { data: pRes.data };
  },

  // Register new user via Supabase Auth (auto-creates profile via trigger)
  register: async function(user){
    // user = { nama, nim_nip, role, prodi, wa, password }
    var email = this._nimToEmail(user.nim_nip);
    var res = await sb.auth.signUp({
      email: email,
      password: user.password,
      options: {
        data: {
          nama: user.nama,
          nim_nip: user.nim_nip,
          role: user.role,
          prodi: user.prodi || null,
          wa: user.wa || null
        }
      }
    });
    if(res.error) return { error: res.error };

    // Wait briefly for trigger to create profile, then fetch it
    await new Promise(function(r){ setTimeout(r, 600); });
    var pRes = await sb.from('profiles').select('*').eq('id', res.data.user.id).single();
    return { data: pRes.data || { id:res.data.user.id, nama:user.nama, nim_nip:user.nim_nip, role:user.role, prodi:user.prodi, wa:user.wa } };
  },

  logout: async function(){
    await sb.auth.signOut();
    this.clearSession();
  },

  // ── SESSION (still localStorage — just caches the logged-in profile) ──
  getSession: function(){
    var d = localStorage.getItem(this.SESSION_KEY);
    return d ? JSON.parse(d) : null;
  },
  setSession: function(user){
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
  },
  clearSession: function(){
    localStorage.removeItem(this.SESSION_KEY);
  },

  // Restore session from Supabase Auth on page load.
  // Returns the profile if a valid Supabase session exists, else null.
  restoreSession: async function(){
    var res = await sb.auth.getSession();
    if(!res.data.session) { this.clearSession(); return null; }
    var pRes = await sb.from('profiles').select('*').eq('id', res.data.session.user.id).single();
    if(pRes.error || !pRes.data){ this.clearSession(); return null; }
    this.setSession(pRes.data);
    return pRes.data;
  },

  // ── THEME (unchanged — localStorage is fine for UI prefs) ──
  getTheme: function(){ return localStorage.getItem(this.THEME_KEY) || 'dark'; },
  setTheme: function(t){ localStorage.setItem(this.THEME_KEY, t); }
};

// ============================================================
// STATUS CONFIG (unchanged)
// ============================================================
var STATUS_CFG = {
  available:   {color:'#22c55e', bg:'rgba(34,197,94,0.15)',  label:'Available',   pill:'pill-green'},
  restricted:  {color:'#3b82f6', bg:'rgba(59,130,246,0.15)', label:'Terbatas',    pill:'pill-blue'},
  pending:     {color:'#f59e0b', bg:'rgba(245,158,11,0.15)', label:'Pending',     pill:'pill-yellow'},
  engaged:     {color:'#ef4444', bg:'rgba(239,68,68,0.15)',  label:'Digunakan',   pill:'pill-red'},
  classified:  {color:'#6b7280', bg:'rgba(107,114,128,0.2)', label:'Khusus',      pill:'pill-gray'},
  maintenance: {color:'#6b7280', bg:'rgba(107,114,128,0.2)', label:'Maintenance', pill:'pill-gray'},
  unknown:     {color:'#6b7280', bg:'rgba(107,114,128,0.15)',label:'Unknown',     pill:'pill-gray'}
};

// ============================================================
// UTILS (unchanged)
// ============================================================
function fmtDate(iso){ if(!iso) return '-'; return new Date(iso).toLocaleString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}); }
function fmtDateShort(iso){ if(!iso) return '-'; return new Date(iso).toLocaleDateString('id-ID',{weekday:'short',day:'2-digit',month:'short'}); }
function fmtTime(iso){ if(!iso) return '-'; return new Date(iso).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}); }

function toast(msg, type){
  var c = document.getElementById('toastContainer');
  if(!c){ c=document.createElement('div'); c.id='toastContainer'; c.className='toast-container'; document.body.appendChild(c); }
  var el = document.createElement('div');
  el.className = 'toast toast-'+(type||'info');
  var icons = {success:'&#10003;', error:'&#10005;', info:'&#8505;', warning:'&#9888;'};
  el.innerHTML = '<span class="toast-icon">'+(icons[type]||icons.info)+'</span><span>'+msg+'</span>';
  c.appendChild(el);
  requestAnimationFrame(function(){ el.classList.add('show'); });
  setTimeout(function(){ el.classList.remove('show'); setTimeout(function(){ el.remove(); }, 350); }, 3500);
}

function dispatchUpdate(type){
  window.dispatchEvent(new CustomEvent('unperba:update', {detail:{type:type}}));
}
