// ============================================================
// UNPERBA — SCHEDULE WIDGET v2
// ============================================================

let schedWeekStart = getMonday(new Date());

function getMonday(d) {
  var dt = new Date(d);
  var day = dt.getDay();
  var diff = dt.getDate() - day + (day===0 ? -6 : 1);
  dt.setDate(diff); dt.setHours(0,0,0,0);
  return dt;
}

function renderSchedulePage() {
  var container = document.getElementById('scheduleContent');
  container.innerHTML = '';

  // Filter controls
  var filterDiv = document.createElement('div');
  filterDiv.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:4px;';

  var allRooms=DB.getRooms().filter(function(r){return r.id!=='area-gerbang'&&r.id!=='area-park-rek'&&r.id!=='area-park-tm'&&r.id!=='area-park-dosen';});
  var bookableRooms=allRooms;
  var groupDefs=[
    {key:'kelas',label:'Ruang Kelas'},{key:'lab',label:'Lab'},{key:'aula',label:'Aula'},
    {key:'kantor',label:'Kantor'},{key:'umum',label:'Fasilitas Umum'},
    {key:'fasilitas',label:'Fasilitas Kampus'},{key:'sekre',label:'Sekretariat'},{key:'parkiran',label:'Parkiran'}
  ];
  var grpd={};
  allRooms.forEach(function(r){var k=r.tipe||'umum';if(!grpd[k])grpd[k]=[];grpd[k].push(r);});
  var options='';
  groupDefs.forEach(function(g){var items=grpd[g.key];if(!items||!items.length)return;
    options+='<optgroup label="'+g.label+'">';
    items.forEach(function(r){options+='<option value="'+r.id+'">'+r.nama+'</option>';});
    options+='</optgroup>';
  });
  filterDiv.innerHTML = '<div class="fg" style="flex:1;min-width:180px;">'
    + '<label>Filter Ruangan</label>'
    + '<select id="schedRoomFilter" class="sel-sm" style="width:100%;padding:9px 12px;font-size:.875rem;" onchange="renderSchedulePage()">'
    + '<option value="">Semua Ruangan</option>'
    + options
    + '</select></div>';
  container.appendChild(filterDiv);

  // Week grid
  var card = document.createElement('div');
  card.className = 'schedule-card';
  card.innerHTML = buildWeekGrid();
  container.appendChild(card);

  // Today list
  var todayCard = document.createElement('div');
  todayCard.className = 'schedule-card';
  todayCard.innerHTML = buildTodayList();
  container.appendChild(todayCard);
}

// Room schedule (used in room detail panel)
function buildRoomSchedule(roomId) {
  var today = new Date(); today.setHours(0,0,0,0);
  var end = new Date(today); end.setDate(end.getDate()+7);
  var bookings = DB.getBookings().filter(function(b) {
    if (b.room_id !== roomId) return false;
    if (b.status==='cancelled' || b.status==='rejected') return false;
    return new Date(b.waktu_mulai) <= end && new Date(b.waktu_selesai) >= today;
  }).sort(function(a,b){ return new Date(a.waktu_mulai)-new Date(b.waktu_mulai); });

  if (bookings.length===0) return '<div class="sch-empty">Tidak ada jadwal minggu ini ✓</div>';

  return bookings.map(function(b) {
    var s = STATUS_CFG[b.status] || STATUS_CFG.unknown;
    return '<div class="sch-slot">'
      + '<span class="sch-dot" style="background:' + s.color + '"></span>'
      + '<span class="sch-time">' + fmtDateShort(b.waktu_mulai) + ' ' + fmtTime(b.waktu_mulai) + '-' + fmtTime(b.waktu_selesai) + '</span>'
      + '<span class="sch-label">' + b.tujuan_acara + '</span>'
      + '<span class="pill ' + s.pill + '" style="font-size:.68rem;padding:2px 8px;">' + s.label + '</span>'
      + '</div>';
  }).join('');
}

function buildWeekGrid() {
  var bookableRooms=DB.getRooms().filter(function(r){return r.id!=='area-gerbang'&&r.id!=='area-park-rek'&&r.id!=='area-park-tm'&&r.id!=='area-park-dosen';});
  var filterId = document.getElementById('schedRoomFilter') ? document.getElementById('schedRoomFilter').value : '';
  var displayRooms = filterId ? bookableRooms.filter(function(r){return r.id===filterId;}) : bookableRooms;

  var days = [];
  for (let i=0; i<7; i++) {
    var d = new Date(schedWeekStart);
    d.setDate(d.getDate()+i);
    days.push(d);
  }
  var today = new Date(); today.setHours(0,0,0,0);
  var dayNames = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
  var monthNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

  var wStart = new Date(schedWeekStart);
  var wEnd = new Date(schedWeekStart); wEnd.setDate(wEnd.getDate()+6);
  var weekLabel = wStart.getDate() + ' ' + monthNames[wStart.getMonth()] + ' \u2013 ' + wEnd.getDate() + ' ' + monthNames[wEnd.getMonth()] + ' ' + wEnd.getFullYear();

  // Build header cells
  let headerCells = '<th style="width:120px;text-align:left;padding:6px 8px;font-size:.72rem;color:var(--text3);">Ruangan</th>';
  days.forEach(function(d, i) {
    var isToday = d.getTime() === today.getTime();
    var numStyle = isToday ? 'background:var(--accent);color:#fff;' : ('color:' + (isToday ? 'var(--accent)' : 'var(--text2)') + ';');
    headerCells += '<th style="padding:4px;text-align:center;">'
      + '<div style="font-size:.68rem;color:' + (isToday?'var(--accent)':'var(--text3)') + ';">' + dayNames[i] + '</div>'
      + '<div style="width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-top:2px;font-size:.82rem;font-weight:700;' + numStyle + '">' + d.getDate() + '</div>'
      + '</th>';
  });

  // Build room rows
  let roomRows = '';
  displayRooms.forEach(function(room) {
    let cells = '<td style="padding:4px 8px;font-size:.8rem;font-weight:600;white-space:nowrap;cursor:pointer;color:var(--text2);" onclick="openRoomPanel(\'' + room.id + '\');showPage(\'map\');">' + room.nama + '</td>';
    days.forEach(function(d) {
      var dayStart = new Date(d); dayStart.setHours(0,0,0,0);
      var dayEnd = new Date(d); dayEnd.setHours(23,59,59,999);
      var isToday = d.getTime() === today.getTime();
      var bks = DB.getBookings().filter(function(b) {
        if (b.room_id !== room.id) return false;
        if (b.status==='cancelled' || b.status==='rejected') return false;
        return new Date(b.waktu_mulai) < dayEnd && new Date(b.waktu_selesai) > dayStart;
      });
      var todayBg = isToday ? 'background:rgba(79,142,247,0.04);border-radius:6px;' : '';
      if (bks.length === 0) {
        cells += '<td style="padding:3px;text-align:center;' + todayBg + '">'
          + '<div style="height:34px;border-radius:6px;background:rgba(34,197,94,0.06);border:1px dashed rgba(34,197,94,0.2);display:flex;align-items:center;justify-content:center;font-size:.68rem;color:rgba(34,197,94,0.5);cursor:pointer;" onclick="openBookingFromSchedule(\'' + room.id + '\',\'' + d.toISOString() + '\')">'
          + 'Kosong</div></td>';
      } else {
        let evts = '';
        bks.slice(0,2).forEach(function(b) {
          var sc = STATUS_CFG[b.status] || STATUS_CFG.unknown;
          var h = bks.length > 1 ? '15' : '34';
          evts += '<div style="height:' + h + 'px;border-radius:5px;background:' + sc.color + '22;border:1px solid ' + sc.color + '55;font-size:.62rem;font-weight:600;color:' + sc.color + ';overflow:hidden;white-space:nowrap;padding:0 4px;display:flex;align-items:center;cursor:pointer;margin-bottom:2px;" title="' + b.tujuan_acara + ' | ' + fmtTime(b.waktu_mulai) + '-' + fmtTime(b.waktu_selesai) + '">' + fmtTime(b.waktu_mulai) + ' ' + b.tujuan_acara.slice(0,10) + '</div>';
        });
        if (bks.length > 2) evts += '<div style="font-size:.62rem;color:var(--text3);text-align:center;">+' + (bks.length-2) + ' lagi</div>';
        cells += '<td style="padding:3px;text-align:center;' + todayBg + '">' + evts + '</td>';
      }
    });
    roomRows += '<tr>' + cells + '</tr>';
  });

  return '<div class="schedule-head">'
    + '<h3>Jadwal Mingguan</h3>'
    + '<div class="week-nav">'
    + '<button class="wn-btn" onclick="prevWeek()">&#8249;</button>'
    + '<span class="week-label">' + weekLabel + '</span>'
    + '<button class="wn-btn" onclick="nextWeek()">&#8250;</button>'
    + '<button class="btn-sm secondary" onclick="schedWeekStart=getMonday(new Date());renderSchedulePage()" style="margin-left:4px;padding:5px 10px;font-size:.75rem;">Hari Ini</button>'
    + '</div></div>'
    + '<div class="schedule-grid"><div style="overflow-x:auto;">'
    + '<table style="width:100%;border-collapse:separate;border-spacing:3px;min-width:700px;">'
    + '<thead><tr>' + headerCells + '</tr></thead>'
    + '<tbody>' + roomRows + '</tbody>'
    + '</table></div></div>';
}

function buildTodayList() {
  var today = new Date(); today.setHours(0,0,0,0);
  var todayEnd = new Date(today); todayEnd.setHours(23,59,59,999);
  var bks = DB.getBookings().filter(function(b) {
    if (b.status==='cancelled' || b.status==='rejected') return false;
    return new Date(b.waktu_mulai) < todayEnd && new Date(b.waktu_selesai) > today;
  }).sort(function(a,b){ return new Date(a.waktu_mulai)-new Date(b.waktu_mulai); });

  var dayName = new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  let html = '<div class="schedule-head"><h3>Jadwal Hari Ini \u2014 ' + dayName + '</h3></div>'
    + '<div style="padding:14px 18px;display:flex;flex-direction:column;gap:8px;">';

  if (bks.length === 0) {
    html += '<div class="sch-empty">Tidak ada kegiatan hari ini. Semua ruangan tersedia! &#127881;</div>';
  } else {
    bks.forEach(function(b) {
      var sc = STATUS_CFG[b.status] || STATUS_CFG.unknown;
      html += '<div class="sch-slot" style="cursor:pointer;" onclick="openRoomPanel(\'' + b.room_id + '\');showPage(\'map\');">'
        + '<span class="sch-dot" style="background:' + sc.color + '"></span>'
        + '<span class="sch-time" style="min-width:110px;">' + fmtTime(b.waktu_mulai) + '\u2013' + fmtTime(b.waktu_selesai) + '</span>'
        + '<span class="sch-label"><strong>' + b.room_nama + '</strong> \u2014 ' + b.tujuan_acara + '</span>'
        + '<span class="pill ' + sc.pill + '" style="font-size:.68rem;padding:2px 8px;">' + sc.label + '</span>'
        + '</div>';
    });
  }
  html += '</div>';
  return html;
}

function prevWeek() { schedWeekStart.setDate(schedWeekStart.getDate()-7); renderSchedulePage(); }
function nextWeek() { schedWeekStart.setDate(schedWeekStart.getDate()+7); renderSchedulePage(); }

function openBookingFromSchedule(roomId, dateIso) {
  showPage('map');
  setTimeout(function(){ openRoomPanel(roomId); setTimeout(function(){ openBookingModal(roomId, dateIso); }, 300); }, 100);
}
