// ============================================================
// UNPERBA MAP ENGINE v6.1 — FIX: rotate() transform (4 numbers bug)
// ============================================================
var mScale=1,mOx=0,mOy=0,mDragging=false,mDragStart={x:0,y:0};
function mApply(){document.getElementById('mapInner').style.transform='translate('+mOx+'px,'+mOy+'px) scale('+mScale+')';}
function mzoom(d){mScale=Math.min(3.5,Math.max(0.3,mScale+d));mApply();}
function mreset(){
  mScale=1;
  // Center the map in viewport on reset
  var vp=document.getElementById('mapViewport');
  var wrap=document.getElementById('mapSvgWrap');
  if(vp&&wrap){
    var vpW=vp.clientWidth, vpH=vp.clientHeight;
    var svgEl=wrap.querySelector('svg');
    if(svgEl){
      var svgW=parseFloat(svgEl.getAttribute('width'))||880;
      var svgH=parseFloat(svgEl.getAttribute('height'))||500;
      // Scale to fit with padding
      var scaleX=(vpW-40)/svgW, scaleY=(vpH-40)/svgH;
      mScale=Math.min(scaleX,scaleY,1.2);
      mOx=Math.max(0,(vpW-svgW*mScale)/2);
      mOy=Math.max(0,(vpH-svgH*mScale)/2);
    } else {mOx=20;mOy=20;}
  } else {mOx=0;mOy=0;}
  mApply();
}

function initMapDrag(){
  var vp=document.getElementById('mapViewport');
  vp.addEventListener('mousedown',function(e){
    var t=e.target;
    if(t.classList.contains('mroom')||t.classList.contains('mfacility')||
      (t.closest&&(t.closest('.mroom')||t.closest('.mfacility'))))return;
    mDragging=true;mDragStart={x:e.clientX-mOx,y:e.clientY-mOy};vp.style.cursor='grabbing';
  });
  window.addEventListener('mousemove',function(e){if(!mDragging)return;mOx=e.clientX-mDragStart.x;mOy=e.clientY-mDragStart.y;mApply();});
  window.addEventListener('mouseup',function(){mDragging=false;var v=document.getElementById('mapViewport');if(v)v.style.cursor='grab';});
  vp.addEventListener('wheel',function(e){e.preventDefault();mzoom(e.deltaY<0?0.1:-0.1);},{passive:false});
  var ld=0;
  vp.addEventListener('touchstart',function(e){
    if(e.touches.length===1){mDragging=true;mDragStart={x:e.touches[0].clientX-mOx,y:e.touches[0].clientY-mOy};}
    else if(e.touches.length===2){mDragging=false;ld=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);}
  });
  vp.addEventListener('touchmove',function(e){e.preventDefault();
    if(e.touches.length===1&&mDragging){mOx=e.touches[0].clientX-mDragStart.x;mOy=e.touches[0].clientY-mDragStart.y;mApply();}
    else if(e.touches.length===2){var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);mzoom((d-ld)*0.005);ld=d;}
  },{passive:false});
  vp.addEventListener('touchend',function(){mDragging=false;});
}

// ── Color helpers ─────────────────────────────────────────
// Kategori colors (for non-bookable or static)
var KATEGORI_COLORS={
  bebas:    {fill:'rgba(34,197,94,0.15)',   stroke:'#22c55e', text:'#86efac'},
  terbatas: {fill:'rgba(59,130,246,0.15)',  stroke:'#3b82f6', text:'#93c5fd'},
  khusus:   {fill:'rgba(100,100,110,0.2)',  stroke:'#6b7280', text:'#9ca3af'},
  umum:     {fill:'rgba(220,230,255,0.09)', stroke:'rgba(200,210,255,0.3)', text:'#c8d4f0'}
};

function getRoomColors(id){
  var room=DB.getRoom(id);
  if(!room) return KATEGORI_COLORS.umum;
  if(room.status_fisik==='maintenance') return {fill:'rgba(100,100,110,0.18)',stroke:'#4b5563',text:'#9ca3af'};
  // Use live booking status for color
  var st=DB.getRoomStatus(id);
  var sc=STATUS_CFG[st]||STATUS_CFG.unknown;
  return {fill:sc.color+'22',stroke:sc.color,text:'#e0e8ff',status:st,label:sc.label};
}

function renderCampusSVG(){
  var el=document.getElementById('mapSvgWrap');
  if(el)el.innerHTML=buildCampusSVG();
}

// ── SVG helpers ──────────────────────────────────────────
function R(x,y,w,h,fill,stroke,sw,rx){
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx===undefined?4:rx)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(sw||1)+'"/>';
}
function T(x,y,txt,fill,fs,fw,ff,rot){
  return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-size="'+(fs||10)+'" font-family="'+(ff||'DM Sans')+'"'+(fw?' font-weight="'+fw+'"':'')+' pointer-events="none"'+(rot?' transform="rotate('+rot+')"':'')+'>'+txt+'</text>';
}
function Door(cx,y,size){
  var s=size||10;
  return '<path d="M'+(cx-s)+' '+y+' Q'+cx+' '+(y-s*1.1)+' '+(cx+s)+' '+y+'" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>';
}

// Clickable area — color driven by booking status
function mkArea(id,label,x,y,w,h,vertical,extraClass){
  var c=getRoomColors(id);
  var mx=x+w/2,my=y+h/2;
  var fs=w<46?7.5:(w<64?8.5:9.5);
  var words=label.split(' ');
  var textOut;
  if(vertical){
    textOut=T(mx,my+4,label,c.text,fs,null,'DM Sans','-90,'+mx+','+my);
  } else if(words.length>=2&&w<88){
    textOut=T(mx,my-5,words.slice(0,Math.ceil(words.length/2)).join(' '),c.text,fs)
           +T(mx,my+7,words.slice(Math.ceil(words.length/2)).join(' '),c.text,fs);
  } else {
    textOut=T(mx,my+4,label,c.text,fs);
  }
  return '<g class="'+(extraClass||'mfacility')+'" onclick="handleAreaClick(\''+id+'\')" style="cursor:pointer;">'
    +R(x,y,w,h,c.fill,c.stroke,c.status?1.6:1)
    +textOut+'</g>';
}

// Passive non-clickable (pure parkiran strips)
function mkPassive(label,x,y,w,h,vertical){
  var fill='rgba(255,255,255,0.03)',stroke='#1e2c44',text='#334060';
  var mx=x+w/2,my=y+h/2;
  var textOut;
  if(vertical) textOut=T(mx,my+4,label,text,9,null,'DM Sans','-90,'+mx+','+my);
  else{
    var words=label.split(' ');
    if(words.length>2) textOut=T(mx,my-4,words.slice(0,2).join(' '),text,9)+T(mx,my+8,words.slice(2).join(' '),text,9);
    else textOut=T(mx,my+4,label,text,9);
  }
  return R(x,y,w,h,fill,stroke,1)+textOut;
}

// Blender-style grid background
function mkGrid(W,H){
  var out='<rect width="'+W+'" height="'+H+'" fill="#060810"/>';
  var MINOR=24,MAJOR=120;
  for(var x=0;x<=W;x+=MINOR){
    var major=(x%MAJOR===0);
    out+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+H+'" stroke="rgba(80,120,255,'+(major?'0.09':'0.03')+')" stroke-width="'+(major?'1':'0.5')+'"/>';
  }
  for(var y=0;y<=H;y+=MINOR){
    var major2=(y%MAJOR===0);
    out+='<line x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'" stroke="rgba(80,120,255,'+(major2?'0.09':'0.03')+')" stroke-width="'+(major2?'1':'0.5')+'"/>';
  }
  // Radial center glow
  out+='<defs><radialGradient id="rg" cx="50%" cy="45%" r="50%"><stop offset="0%" stop-color="rgba(79,130,247,0.06)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient></defs>';
  out+='<rect width="'+W+'" height="'+H+'" fill="url(#rg)"/>';
  return out;
}

// ── MAIN CAMPUS SVG ───────────────────────────────────────
function buildCampusSVG(){
  var W=880, PAD=16, IW=W-PAD*2, CX=W/2;

  // Kantin & outer strips
  var KW=50;
  var K1X=PAD;           // Kantin 1 left
  var K2X=W-PAD-KW;      // Kantin 2 left
  var IL=K1X+KW;         // Inner left  = 66
  var IR=K2X;            // Inner right = 814

  // Y layout
  var Y0=14, YAYH=54;    // Yayasan
  var Y1=Y0+YAYH+4;      // Sekre row top = 72
  var SKH=52;            // Sekre row height
  var SUBH=50;           // Sub-row height

  // Kantin spans ONLY row1 (sekre+sub)
  var KH=SKH+4+SUBH;     // = 106 — exactly matches row1 height

  var Y1B=Y1+SKH+4;      // Sub-row Y = 128
  var Y2=Y1B+SUBH+8;     // Lapangan row = 186
  var R2H=120;           // Lapangan row height

  var Y3=Y2+R2H+5;       // Gedung Utama = 311
  var GH=66;
  var Y4=Y3+GH+5;        // Parkiran Mahasiswa = 382
  var PH=42;
  var Y5=Y4+PH+8;        // Road = 432
  var SH=Y5+20;

  // ── Sekre X positions ──
  var HIMAW=84, BERSAW=96;
  var MPAW=76, SENBDW=80, TMW=82;
  var XHIMA=IL;
  var XBERSA=XHIMA+HIMAW+4;
  var XTMESIN=IR-TMW;
  var XSENBUD=XTMESIN-4-SENBDW;
  var XMPA=XSENBUD-4-MPAW;

  // ── Sub-row: SekBEM | ParkRektor | ParkTMesin ──
  // SekBEM: below SekHima+SekBersama
  var SBEMX=XHIMA, SBEMW=HIMAW+4+BERSAW;
  // ParkRektor: below SekMPA only
  var PRKX=XMPA, PRKW=MPAW;
  // ParkTMesin: below SekSenbud+SekTMesin (not all the way to K2)
  var PTMX=XSENBUD, PTMW=SENBDW+4+TMW;

  // ── Lapangan row ──
  // ParkDosen: SEJAJAR K1, starts right after K1
  var PDOSX=IL, PDOSW=52;
  // Masjid: SEJAJAR K2, ends at K2
  var MASJW=56, MASJX=IR-MASJW;
  // SekBEM in lapangan row (same as before but lapangan row)
  var LAP_BEMX=PDOSX+PDOSW+4, LAP_BEMW=84;
  var LAPX=LAP_BEMX+LAP_BEMW+4;
  var LAPW=MASJX-LAPX-4;

  var out='<svg width="'+W+'" height="'+SH+'" viewBox="0 0 '+W+' '+SH+'" xmlns="http://www.w3.org/2000/svg" style="display:block;" shape-rendering="crispEdges" text-rendering="optimizeLegibility">';
  out+=mkGrid(W,SH);

  // YAYASAN
  out+=mkArea('area-yayasan','Yayasan',IL,Y0,IR-IL,YAYH,false);

  // KANTIN 1 & 2 (only row1 height)
  out+=mkArea('area-kantin1','Kantin 1',K1X,Y1,KW,KH,true);
  out+=mkArea('area-kantin2','Kantin 2',K2X,Y1,KW,KH,true);

  // SEKRE ROW
  out+=mkArea('area-hima',   'Sekre Hima',   XHIMA, Y1,HIMAW, SKH,false);
  out+=mkArea('area-bersama','Sekre Bersama',XBERSA,Y1,BERSAW, SKH,false);
  out+=mkArea('area-mpa',    'Sekre MPA',    XMPA,  Y1,MPAW,  SKH,false);
  out+=mkArea('area-senbud', 'Sekre Senbud', XSENBUD,Y1,SENBDW,SKH,false);
  out+=mkArea('area-tmesin', 'Sekre T.Mesin',XTMESIN,Y1,TMW,  SKH,false);

  // SUB-ROW
  out+=mkArea('area-bem','Sekre BEM',SBEMX,Y1B,SBEMW,SUBH,false);
  out+=mkPassive('Parkiran Rektor',PRKX,Y1B,PRKW,SUBH,false);
  out+=mkPassive('Parkiran T. Mesin',PTMX,Y1B,PTMW,SUBH,false);

    // LAPANGAN ROW
  // Parkiran Dosen: SAME X and width as Kantin 1 (truly sejajar)
  var PDOSX=K1X, PDOSW=KW;
  // Masjid: SAME X and width as Kantin 2 (truly sejajar)
  var MASJX=K2X, MASJW=KW;
  // Lapangan fills FULL span between ParkDosen and Masjid
  var LAPX=PDOSX+PDOSW;
  var LAPW=MASJX-LAPX;

  out+=mkPassive('Parkiran Dosen',PDOSX,Y2,PDOSW,R2H,true);
  out+=mkArea('area-lapangan','',LAPX,Y2,LAPW,R2H,false);
  var lc=getRoomColors('area-lapangan');
  out+=T(LAPX+LAPW/2,Y2+R2H/2+8,'Lapangan',lc.text||'rgba(34,197,94,0.7)',20,800,'Outfit');
  out+=mkArea('area-masjid','Masjid',MASJX,Y2,MASJW,R2H,true);

  // GEDUNG UTAMA
  out+='<g class="mroom" onclick="openBuildingModal()" style="cursor:pointer;">'
    +R(PAD,Y3,IW,GH,'rgba(79,142,247,0.08)','#4f8ef7',1.8,8)
    +R(PAD,Y3,IW,GH,'none','#4f8ef7',4,8).replace('/>','opacity="0.1"/>')
    +T(CX,Y3+GH/2-4,'Gedung Utama Kampus','#ccdeff',17,800,'Outfit')
    +T(CX,Y3+GH/2+14,'\u25b6  Klik untuk lihat ruangan lantai 1\u20134','#4f8ef7',10.5)
    +'</g>';

  // PARKIRAN MAHASISWA (clickable + bookable)
  out+=mkArea('area-park-mhs','Parkiran Mahasiswa',PAD,Y4,IW,PH,false);

  // GERBANG — pojok kanan bawah Parkiran Mahasiswa
  out+=R(W-PAD-52,Y4+PH-22,52,22,'rgba(245,158,11,0.1)','rgba(245,158,11,0.35)',1,3);
  out+=T(W-PAD-26,Y4+PH-11,'Gerbang','rgba(245,158,11,0.65)',8.5);

  // ROAD
  out+='<line x1="'+PAD+'" y1="'+Y5+'" x2="'+(W-PAD)+'" y2="'+Y5+'" stroke="#1a2844" stroke-width="2" stroke-dasharray="12,6"/>';
  out+=T(CX,Y5+14,'JL. Letjen S. Parman','#1e3060',10);
  out+='</svg>';
  return out;
}

// ── handleAreaClick — ALL areas open room panel ──────────
function handleAreaClick(id){
  openRoomPanel(id);
}

// ── Building Modal ────────────────────────────────────────
function openBuildingModal(){
  var body=document.getElementById('buildingModalBody');
  body.innerHTML='';
  [4,3,2,1].forEach(function(n){
    var sec=document.createElement('div');
    sec.className='floor-section';
    sec.innerHTML='<div class="floor-label">Lantai '+n+'</div>'
      +'<div class="floor-svg-wrap">'+buildFloorSVG(n)+'</div>';
    body.appendChild(sec);
  });
  openOverlay('buildingOverlay');
}

function buildFloorSVG(lantai){
  var W=960;
  // Lantai 4: Auditorium (bookable)
  if(lantai===4){
    var H4=160;
    var ac=getRoomColors('room-audi');
    var st4=DB.getRoomStatus('room-audi');
    var stl4=(STATUS_CFG[st4]&&STATUS_CFG[st4].label)||'';
    return '<svg viewBox="0 0 '+W+' '+H4+'" style="height:'+H4+'px;" shape-rendering="crispEdges" text-rendering="optimizeLegibility">'
      +mkGrid(W,H4)
      +R(4,4,W-8,H4-8,'rgba(255,255,255,0.01)','#1e2a40',1.2,6)
      // Toilet placeholders
      +R(8,14,38,H4-28,'rgba(255,255,255,0.02)','#1a2438',.8,3)
      +T(27,H4/2+4,'Toilet','#1e2a40',8,null,'DM Sans','-90,27,'+(H4/2))
      +R(W-46,14,38,H4-28,'rgba(255,255,255,0.02)','#1a2438',.8,3)
      +T(W-27,H4/2+4,'Toilet','#1e2a40',8,null,'DM Sans','-90,'+(W-27)+','+(H4/2))
      // Auditorium — large bookable room
      +'<rect class="mroom" x="52" y="14" width="'+(W-104)+'" height="'+(H4-28)+'" rx="6"'
        +' fill="'+ac.fill+'" stroke="'+ac.stroke+'" stroke-width="1.8"'
        +" onclick=\"handleFloorRoomClick('room-audi')\"/>"
      // Semicircle stage shape inside
      +'<path d="M'+(W/2-140)+','+(H4-42)+' Q'+W/2+','+(H4-80)+' '+(W/2+140)+','+(H4-42)+' Z"'
        +' fill="'+ac.stroke+'18" stroke="'+ac.stroke+'55" stroke-width="1" pointer-events="none"/>'
      // Rows of seats (decorative)
      +'<ellipse cx="'+W/2+'" cy="'+(H4/2-10)+'" rx="180" ry="30" fill="none" stroke="'+ac.stroke+'22" stroke-width=".8" pointer-events="none"/>'
      +'<ellipse cx="'+W/2+'" cy="'+(H4/2-10)+'" rx="130" ry="20" fill="none" stroke="'+ac.stroke+'22" stroke-width=".8" pointer-events="none"/>'
      +'<ellipse cx="'+W/2+'" cy="'+(H4/2-10)+'" rx="80" ry="12" fill="none" stroke="'+ac.stroke+'22" stroke-width=".8" pointer-events="none"/>'
      +T(W/2,H4/2-24,'Auditorium H.B. Soesasi',ac.text,14,800,'Outfit')
      +T(W/2,H4/2-6,'Kapasitas 500 orang',ac.stroke,9.5)
      +T(W/2,H4/2+10,stl4,ac.stroke,9,600)
      +Door(W/2,H4-14,16)
      +'</svg>';
  }
  if(lantai===3) return buildLantai3SVG(W);
  if(lantai===2) return buildLantai2SVG(W);
  if(lantai===1) return buildLantai1SVG(W);
  return '';
}

// ── LANTAI 3 — with Perpustakaan complex (Lab2,Lab3,R.Baca inside) ──
function buildLantai3SVG(W){
  var H=200; // taller for perpus complex
  var rooms=DB.getRooms().filter(function(r){return r.lantai===3;});

  // Items left of perpus
  var leftItems=[
    {n:'Toilet',w:34,id:null},
    {n:'R.306B',w:70,id:'room-307'},
    {n:'R.306A',w:70,id:'room-306'},
    {n:'R.305', w:76,id:'room-305'},
    {n:'R.304', w:76,id:'room-304'}
  ];
  // Perpustakaan complex
  var PERPX, PERPW=260, PERPH=H-28;
  // Items right of perpus
  var rightItems=[
    {n:'R.303',  w:76,id:'room-303'},
    {n:'R.302B', w:70,id:'room-302b'},
    {n:'R.302A', w:70,id:'room-302a'},
    {n:'R.301',  w:76,id:'room-301'},
    {n:'Toilet', w:34,id:null}
  ];

  // Calculate total width
  var totalLeft=leftItems.reduce(function(s,it){return s+it.w+3;},0)-3;
  var totalRight=rightItems.reduce(function(s,it){return s+it.w+3;},0)-3;
  var startX=Math.max(8,Math.floor((W-totalLeft-3-PERPW-3-totalRight)/2));

  var out='<svg viewBox="0 0 '+W+' '+H+'" style="height:'+H+'px;min-width:760px;" shape-rendering="crispEdges" text-rendering="optimizeLegibility">'
    +mkGrid(W,H)
    +R(4,4,W-8,H-8,'rgba(255,255,255,0.01)','#1e2a40',1.2,6);

  // Left items
  var cx=startX;
  leftItems.forEach(function(it){
    out+=drawFloorRoom(it,cx,14,it.w,H-28,rooms);
    cx+=it.w+3;
  });

  // Perpustakaan complex
  PERPX=cx;
  var perpC=getRoomColors('room-perpus');
  // Outer perpustakaan box
  out+=R(PERPX,14,PERPW,PERPH,'rgba(59,130,246,0.04)','rgba(59,130,246,0.25)',1.2,4);
  out+=T(PERPX+PERPW/2,14+12,'Perpustakaan','#60a5fa',9,700);
  // Door into perpus
  out+=Door(PERPX+PERPW/2,14+PERPH,12);

  // Inside perpus: Lab.Kom 2 (top), Lab.Kom 3 (middle), R. Baca (right side)
  var innerPad=8;
  var labW=(PERPW-innerPad*3)/2, labH=(PERPH-innerPad*3-20)/2;
  var rbW=labW, rbH=PERPH-innerPad*2-20;

  // Lab.Kom 2 (top left inside perpus)
  var lk2x=PERPX+innerPad, lk2y=14+20+innerPad;
  out+=drawFloorRoom({n:'Lab.Kom 2',w:labW,id:'room-lab2'},lk2x,lk2y,labW,labH,rooms);
  out+=Door(lk2x+labW/2,lk2y,8);

  // Lab.Kom 3 (bottom left inside perpus)
  var lk3x=PERPX+innerPad, lk3y=lk2y+labH+innerPad;
  out+=drawFloorRoom({n:'Lab.Kom 3',w:labW,id:'room-lab3'},lk3x,lk3y,labW,labH,rooms);
  out+=Door(lk3x+labW/2,lk3y,8);

  // R. Baca (right side inside perpus)
  var rbx=PERPX+innerPad*2+labW, rby=14+20+innerPad;
  out+=drawFloorRoom({n:'R. Baca',w:rbW,id:'room-rbaca'},rbx,rby,rbW,rbH,rooms);
  out+=Door(rbx+rbW/2,rby,8);

  cx=PERPX+PERPW+3;

  // Right items
  rightItems.forEach(function(it){
    out+=drawFloorRoom(it,cx,14,it.w,H-28,rooms);
    cx+=it.w+3;
  });

  out+='</svg>';
  return out;
}

// ── LANTAI 2 ─────────────────────────────────────────────
function buildLantai2SVG(W){
  var H=160;
  var rooms=DB.getRooms().filter(function(r){return r.lantai===2;});
  var out='<svg viewBox="0 0 '+W+' '+H+'" style="height:'+H+'px;min-width:760px;" shape-rendering="crispEdges" text-rendering="optimizeLegibility">'
    +mkGrid(W,H)+R(4,4,W-8,H-8,'rgba(255,255,255,0.01)','#1e2a40',1.2,6);

  // Items: Toilet | UPT SI | R.LAB (Lab.Kom 1) | R.Biro | Rektorat | [FEB complex] | [FST complex] | Toilet
  // FEB complex = Fak.FEB (outer) with R.Dekan FEB inside
  // FST complex = Fak.FST (outer) with R.Dekan FST inside

  var simpleLeft=[
    {n:'Toilet',  w:34, id:null},
    {n:'UPT SI',  w:70, id:'room-uptsi'},
    {n:'Lab.Kom 1',w:88,id:'room-lab'},
    {n:'R. Biro', w:72, id:'room-biro'},
    {n:'Rektorat',w:120,id:'room-rektorat'}
  ];
  var FEB_W=120, FST_W=120;
  var simpleRight=[{n:'Toilet',w:34,id:null}];

  var totalSimple=simpleLeft.reduce(function(s,i){return s+i.w+3;},0)
    +FEB_W+3+FST_W+3
    +simpleRight.reduce(function(s,i){return s+i.w+3;},0)-3;
  var startX=Math.max(8,Math.floor((W-totalSimple)/2));
  var cx=startX;
  var y=14, rh=H-28;

  simpleLeft.forEach(function(it){
    out+=drawFloorRoom(it,cx,y,it.w,rh,rooms); cx+=it.w+3;
  });

  // FEB Complex
  var FEBX=cx;
  var dekanW=FEB_W-14, dekanH=Math.floor(rh*0.42);
  out+=R(FEBX,y,FEB_W,rh,'rgba(79,142,247,0.04)','rgba(79,142,247,0.2)',1.2,4);
  out+=T(FEBX+FEB_W/2,y+11,'Fak. FEB','#93c5fd',8.5,700);
  out+=drawFloorRoom({n:'R.Dekan FEB',w:dekanW,id:'room-dekan-feb'},FEBX+7,y+rh-dekanH-6,dekanW,dekanH,rooms);
  out+=Door(FEBX+7+dekanW/2,y+rh-dekanH-6,7);
  cx+=FEB_W+3;

  // FST Complex
  var FSTX=cx;
  var dekanW2=FST_W-14;
  out+=R(FSTX,y,FST_W,rh,'rgba(34,197,94,0.04)','rgba(34,197,94,0.2)',1.2,4);
  out+=T(FSTX+FST_W/2,y+11,'Fak. FST','#86efac',8.5,700);
  out+=drawFloorRoom({n:'R.Dekan FST',w:dekanW2,id:'room-dekan-fst'},FSTX+7,y+rh-dekanH-6,dekanW2,dekanH,rooms);
  out+=Door(FSTX+7+dekanW2/2,y+rh-dekanH-6,7);
  cx+=FST_W+3;

  simpleRight.forEach(function(it){
    out+=drawFloorRoom(it,cx,y,it.w,rh,rooms); cx+=it.w+3;
  });

  out+='</svg>';
  return out;
}

// ── LANTAI 1 ─────────────────────────────────────────────
function buildLantai1SVG(W){
  var H=165;
  var rooms=DB.getRooms().filter(function(r){return r.lantai===1;});
  var items=[
    {n:'Toilet',      w:34, id:null},
    {n:'Bank Mini',   w:60, id:'room-bank'},
    {n:'R. LKK',      w:58, id:'room-lkk'},
    {n:'R. Yayasan',  w:66, id:'room-yayasan-l1'},
    {n:'R. Seminar',  w:66, id:'room-seminar'},
    {n:'R.Dosen FEB', w:74, id:'room-dosen-feb'},
    {n:'R.102',       w:72, id:'room-102'},
    {n:'Lobi',        w:72, id:'room-lobi'},
    {n:'Gudang',      w:58, id:'room-gudang'},
    {n:'R. PMB',      w:58, id:'room-pmb'},
    {n:'R.Dosen T.M', w:68, id:'room-dosen-tm'},
    {n:'R.Dosen Agr', w:68, id:'room-dosen-agr'},
    {n:'R.Dosen Inf', w:68, id:'room-dosen-inf'},
    {n:'R.101',       w:72, id:'room-101'},
    {n:'Toilet',      w:34, id:null}
  ];
  var total=items.reduce(function(s,it){return s+it.w+3;},0)-3;
  var cx=Math.max(8,Math.floor((W-total)/2));
  var out='<svg viewBox="0 0 '+W+' '+H+'" style="height:'+H+'px;min-width:760px;" shape-rendering="crispEdges" text-rendering="optimizeLegibility">'
    +mkGrid(W,H)+R(4,4,W-8,H-8,'rgba(255,255,255,0.01)','#1e2a40',1.2,6);
  items.forEach(function(it){
    out+=drawFloorRoom(it,cx,14,it.w,H-28,rooms);
    cx+=it.w+3;
  });
  return out+'</svg>';
}

// ── Universal floor room drawer ───────────────────────────
function drawFloorRoom(it,x,y,w,h,rooms){
  var out='';
  if(!it.id){
    // Toilet or passive
    out+=R(x,y,w,h,'rgba(255,255,255,0.02)','#1e2a40',.8,3);
    out+=T(x+w/2,y+h/2+4,it.n,'#1e2a40',8,null,'DM Sans','-90,'+(x+w/2)+','+(y+h/2));
    return out;
  }
  // Bookable room
  var c=getRoomColors(it.id);
  out+='<rect class="mroom" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3"'
    +' fill="'+c.fill+'" stroke="'+c.stroke+'" stroke-width="1.5"'
    +' onclick="openRoomPanel(\''+it.id+'\'); closeOverlay(\'buildingOverlay\');"/>';
  var room=rooms.find(function(r){return r.id===it.id;});
  var stl=c.label||'';
  // Name
  var words=it.n.split(' ');
  if(words.length>=2&&w<72){
    out+=T(x+w/2,y+h/2-10,words[0],c.text,9,700);
    out+=T(x+w/2,y+h/2+2,words.slice(1).join(' '),c.text,8.5);
  } else {
    out+=T(x+w/2,y+h/2-8,it.n,c.text,9.5,700);
  }
  if(room&&room.kapasitas>0) out+=T(x+w/2,y+h/2+9,(room.kapasitas)+' org',c.stroke,8);
  if(stl) out+=T(x+w/2,y+h/2+20,stl,c.stroke,7.5);
  out+=Door(x+w/2,y+h);
  return out;
}

var FAC_INFO={
  'area-yayasan':   {nama:'Gedung Yayasan',      desc:'Kantor pusat yayasan UNPERBA.',           type:'Administrasi'},
  'area-kantin1':   {nama:'Kantin 1',             desc:'Kantin sebelah barat kampus.',            type:'Fasilitas Umum'},
  'area-kantin2':   {nama:'Kantin 2',             desc:'Kantin sebelah timur kampus.',            type:'Fasilitas Umum'},
  'area-masjid':    {nama:'Masjid Kampus',        desc:'Masjid untuk ibadah civitas akademika.',  type:'Fasilitas Ibadah'},
  'area-lapangan':  {nama:'Lapangan',              desc:'Lapangan multifungsi kampus.',            type:'Fasilitas Olahraga'},
  'area-park-mhs':  {nama:'Parkiran Mahasiswa',   desc:'Area parkir kendaraan mahasiswa.',        type:'Parkiran'},
  'area-bem':       {nama:'Sekretariat BEM',      desc:'Ruang sekretariat BEM.',                  type:'Organisasi'},
  'area-hima':      {nama:'Sekre Hima',           desc:'Ruang sekretariat Himpunan Mahasiswa.',   type:'Organisasi'},
  'area-bersama':   {nama:'Sekre Bersama',        desc:'Ruang sekretariat bersama.',              type:'Organisasi'},
  'area-mpa':       {nama:'Sekre MPA',            desc:'Ruang sekretariat MPA.',                  type:'Organisasi'},
  'area-senbud':    {nama:'Sekre Senbud',         desc:'Ruang sekretariat Seni & Budaya.',        type:'Organisasi'},
  'area-tmesin':    {nama:'Sekre T. Mesin',       desc:'Ruang sekretariat HMJ Teknik Mesin.',     type:'Organisasi'}
};
function showFacilityInfo(id,label){
  var info=FAC_INFO[id]||{nama:label,desc:'Fasilitas kampus UNPERBA.',type:'Fasilitas'};
  openRoomPanel(id);
}
