'use strict';

const canvas = document.getElementById('gc');
const ctx = canvas.getContext('2d');
canvas.width = 900;
canvas.height = 600;

// ─── TILE CONSTANTS ─────────────────────────────────────────────────────────
const TS=40, COLS=36, ROWS=24;
const FLOOR=0, WALL=1, GAS=2, ELEC=3, WATER=4, RADIO=5;

// ─── MAP ─────────────────────────────────────────────────────────────────────
// 0=floor 1=wall 2=gas 3=electric 4=water 5=radio terminal
const MAP=[
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// ─── UTILITIES ───────────────────────────────────────────────────────────────
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const rnd=(lo,hi)=>lo+Math.random()*(hi-lo);
const randInt=(lo,hi)=>Math.floor(rnd(lo,hi+1));

function tileAt(wx,wy){
  const c=Math.floor(wx/TS), r=Math.floor(wy/TS);
  if(r<0||r>=ROWS||c<0||c>=COLS) return WALL;
  return MAP[r][c];
}
function solid(wx,wy){ return tileAt(wx,wy)===WALL; }

function moveEntity(e,dx,dy){
  const r=e.radius;
  // X axis
  const nx=e.x+dx;
  const xBlocked=
    solid(nx+(dx>0?r:-r), e.y-r+2)||
    solid(nx+(dx>0?r:-r), e.y)||
    solid(nx+(dx>0?r:-r), e.y+r-2);
  if(!xBlocked) e.x=nx;
  // Y axis
  const ny=e.y+dy;
  const yBlocked=
    solid(e.x-r+2, ny+(dy>0?r:-r))||
    solid(e.x,     ny+(dy>0?r:-r))||
    solid(e.x+r-2, ny+(dy>0?r:-r));
  if(!yBlocked) e.y=ny;
}

// ─── INPUT ───────────────────────────────────────────────────────────────────
const keys={};
const mouse={x:0,y:0,down:false,clicked:false};
let titleTab=0, titleTabPrev=0, titleTabAnimT=1, titleTabDir=1;
function switchTab(i){ if(i===titleTab) return; titleTabPrev=titleTab; titleTabDir=i>titleTab?1:-1; titleTab=i; titleTabAnimT=0; pendingPlace=null; shopScrollY=0; }
let shopCoins=parseInt(localStorage.getItem('dzCoins')||'0');
// Version guard — clear old incompatible slot data
if(localStorage.getItem('dzShopVer')!=='2'){
  localStorage.removeItem('dzPurchased');
  localStorage.removeItem('dzSlots');
  localStorage.setItem('dzShopVer','2');
}
const shopPurchased=JSON.parse(localStorage.getItem('dzPurchased')||'{}');
const shopSlotWeapons=JSON.parse(localStorage.getItem('dzSlots')||'null')||[null,null,null,null,null];
let pendingPlace=null; // weapon item waiting to be placed into a slot
let shopScrollY=0;

function saveShop(){
  localStorage.setItem('dzCoins', shopCoins);
  localStorage.setItem('dzPurchased', JSON.stringify(shopPurchased));
  localStorage.setItem('dzSlots', JSON.stringify(shopSlotWeapons));
  apiSave();
}

// ─── AUTH ────────────────────────────────────────────────────────────────────
let currentUser = null;
let authToken = localStorage.getItem('dzToken') || null;

let _saveTimer = null;
async function apiSave() {
  if (!authToken) return;
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(async () => {
    try {
      await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + authToken },
        body: JSON.stringify({ coins: shopCoins, purchased: shopPurchased, slots: shopSlotWeapons })
      });
    } catch(e) {}
  }, 500);
}

function applyUserData(data) {
  shopCoins = data.coins || 0;
  Object.keys(shopPurchased).forEach(k => delete shopPurchased[k]);
  Object.assign(shopPurchased, data.purchased || {});
  const slots = data.slots || [null, null, null, null, null];
  for (let i = 0; i < 5; i++) shopSlotWeapons[i] = slots[i] !== undefined ? slots[i] : null;
}

function hideAuthOverlay() {
  const el = document.getElementById('auth-overlay');
  if (el.style.display === 'none') return;
  el.classList.remove('anim-in');
  el.classList.add('anim-out');
  setTimeout(() => { el.style.display = 'none'; el.classList.remove('anim-out'); }, 260);
}

function showAuthOverlay() {
  const el = document.getElementById('auth-overlay');
  el.style.display = 'flex';
  el.classList.remove('anim-out');
  el.classList.add('anim-in');
  setTimeout(() => el.classList.remove('anim-in'), 360);
}

function showUserBar(username) {
  hideAuthOverlay();
  document.getElementById('user-bar').style.display = 'flex';
  document.getElementById('user-name').textContent = '\u{1F464} ' + username;
}

window.addEventListener('keydown', e => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyR') {
    e.preventDefault();
    if (authToken) {
      fetch('/api/logout', { method: 'POST', headers: { 'Authorization': 'Bearer ' + authToken } }).catch(()=>{});
      authToken = null; currentUser = null;
      localStorage.removeItem('dzToken');
    }
    document.getElementById('user-bar').style.display = 'none';
    document.getElementById('auth-username').value = '';
    document.getElementById('auth-password').value = '';
    document.getElementById('auth-error').textContent = '';
    showAuthOverlay();
    if (game.state === 'playing' || game.state === 'paused') { game.state = 'title'; stopMusic(); }
  }
});

async function initAuth() {
  let authMode = 'login';

  document.querySelectorAll('.auth-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      authMode = btn.dataset.mode;
      document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('auth-submit').textContent = authMode === 'login' ? 'LOG IN' : 'SIGN UP';
      document.getElementById('auth-error').textContent = '';
    });
  });

  document.getElementById('auth-submit').addEventListener('click', async () => {
    const username = document.getElementById('auth-username').value.trim();
    const password = document.getElementById('auth-password').value;
    const errEl = document.getElementById('auth-error');
    if (!username || !password) { errEl.textContent = 'Enter username and password.'; return; }
    try {
      const r = await fetch('/api/' + authMode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const json = await r.json();
      if (!r.ok) { errEl.textContent = json.error || 'Error'; return; }
      authToken = json.token;
      currentUser = json.username;
      localStorage.setItem('dzToken', authToken);
      applyUserData(json.data);
      showUserBar(json.username);
    } catch(e) {
      document.getElementById('auth-error').textContent = 'Server error. Is the server running?';
    }
  });

  ['auth-username', 'auth-password'].forEach(id => {
    document.getElementById(id).addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('auth-submit').click();
    });
  });

  document.getElementById('guest-btn').addEventListener('click', () => {
    hideAuthOverlay();
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    if (authToken) {
      try { await fetch('/api/logout', { method: 'POST', headers: { 'Authorization': 'Bearer ' + authToken } }); } catch(e) {}
    }
    authToken = null; currentUser = null;
    localStorage.removeItem('dzToken');
    document.getElementById('user-bar').style.display = 'none';
    document.getElementById('auth-username').value = '';
    document.getElementById('auth-password').value = '';
    document.getElementById('auth-error').textContent = '';
    showAuthOverlay();
    if (game.state === 'playing' || game.state === 'paused') { game.state = 'title'; stopMusic(); }
  });

  // Restore existing session
  if (authToken) {
    document.getElementById('auth-overlay').style.display = 'none';
    try {
      const r = await fetch('/api/me', { headers: { 'Authorization': 'Bearer ' + authToken } });
      if (r.ok) {
        const json = await r.json();
        currentUser = json.username;
        applyUserData(json.data);
        showUserBar(json.username);
        return;
      }
    } catch(e) {}
    authToken = null;
    localStorage.removeItem('dzToken');
  }
  showAuthOverlay();
}

const DEFAULT_WEAPONS=[
  {name:'PIPE WRENCH', type:'melee', ammo:Infinity,maxAmmo:Infinity,damage:50,range:60, rate:0.45,timer:0,color:'#aaa'},
  {name:'FLARE GUN',   type:'proj',  ammo:8, maxAmmo:12,damage:20,speed:320,rate:0.8, timer:0,color:'#ff4400',reloadTimer:0,reloading:false},
  {name:'SHOTGUN',     type:'spread',ammo:20,maxAmmo:24,damage:16,speed:480,rate:0.65,timer:0,color:'#cc8800',reloadTimer:0,reloading:false},
  {name:'MOLOTOV',     type:'thrown',ammo:5, maxAmmo:5, damage:0, speed:220,rate:1.2, timer:0,color:'#ff8800'},
  {name:'DRILL LAUNCH',type:'proj',  ammo:0, maxAmmo:30,damage:40,speed:520,rate:0.12,timer:0,color:'#00ccff'},
];

const SHOP_ITEMS=[
  {id:'combat_axe',   name:'COMBAT AXE',        cost:60,  color:'#ff8800',desc:'85 dmg  •  faster swing  •  longer reach',
   def:{name:'COMBAT AXE',        type:'melee', ammo:Infinity,maxAmmo:Infinity,damage:85,range:72, rate:0.28,timer:0,color:'#ff8800'}},
  {id:'inc_pistol',   name:'INCENDIARY PISTOL',  cost:80,  color:'#ff6600',desc:'38 dmg  •  14 shots  •  faster fire',
   def:{name:'INCENDIARY PISTOL', type:'proj',  ammo:14,maxAmmo:20,damage:38,speed:560,rate:0.45,timer:0,color:'#ff6600',reloadTimer:0,reloading:false}},
  {id:'auto_shotgun', name:'AUTO-SHOTGUN',        cost:120, color:'#ffaa00',desc:'22 dmg/pellet  •  30 shells  •  rapid pump',
   def:{name:'AUTO-SHOTGUN',      type:'spread',ammo:30,maxAmmo:40,damage:22,speed:530,rate:0.38,timer:0,color:'#ffaa00',reloadTimer:0,reloading:false}},
  {id:'napalm_flask', name:'NAPALM FLASK',        cost:90,  color:'#ff2200',desc:'8 throws  •  huge fire radius  •  longer burn',
   def:{name:'NAPALM FLASK',      type:'thrown',ammo:8, maxAmmo:8, damage:0, speed:260,rate:0.85,timer:0,color:'#ff2200',napalm:true}},
  {id:'plasma_drill', name:'PLASMA DRILL',        cost:150, color:'#cc44ff',desc:'70 dmg  •  starts loaded  •  faster fire',
   def:{name:'PLASMA DRILL',      type:'proj',  ammo:15,maxAmmo:45,damage:70,speed:620,rate:0.09,timer:0,color:'#cc44ff'}},
  {id:'minigun',      name:'MINIGUN',             cost:220, color:'#ff3333',desc:'18 dmg  •  200 rounds  •  extreme fire rate',
   def:{name:'MINIGUN',           type:'proj',  ammo:200,maxAmmo:200,damage:18,speed:580,rate:0.06,timer:0,color:'#ff3333',reloadTimer:0,reloading:false}},
  {id:'frostbite',     name:'FROSTBITE',            cost:190, color:'#88eeff',desc:'25 dmg  •  freezes 6 sec  •  20 shots',
   def:{name:'FROSTBITE',          type:'proj',  ammo:20, maxAmmo:20, damage:25,speed:480,rate:0.5, timer:0,color:'#88eeff',frost:true,reloadTimer:0,reloading:false}},
  {id:'flamethrower',  name:'FLAMETHROWER',         cost:300, color:'#ff4400',desc:'15 dmg/pellet  •  short range  •  find fuel canisters',
   def:{name:'FLAMETHROWER',       type:'flame', ammo:0,  maxAmmo:300,damage:15,speed:200,rate:0.05,timer:0,color:'#ff4400'}},
];
window.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
  // weapon switch
  if(e.code==='Digit1') player.weaponIdx=0;
  if(e.code==='Digit2') player.weaponIdx=1;
  if(e.code==='Digit3') player.weaponIdx=2;
  if(e.code==='Digit4') player.weaponIdx=3;
  if(e.code==='Digit5') player.weaponIdx=4;
  if((e.code==='Space'||e.code==='Enter')&&(game.state==='title'||game.state==='dead'||game.state==='win')) startGame();
  if(e.code==='KeyM'){
    musicMuted=!musicMuted;
    if(musicMaster){
      musicMaster.gain.cancelScheduledValues(AC.currentTime);
      musicMaster.gain.setValueAtTime(musicMaster.gain.value,AC.currentTime);
      musicMaster.gain.linearRampToValueAtTime(musicMuted?0:0.25,AC.currentTime+0.3);
    }
  }
  if(e.code==='Escape'){
    if(pendingPlace!==null){ pendingPlace=null; }
    else if(game.state==='playing'){ game.state='paused'; setMusicVol(0.05); }
    else if(game.state==='paused'){ game.state='playing'; setMusicVol(0.25); }
  }
  if(e.code==='Tab'&&(game.state==='title'||game.state==='dead'||game.state==='win')){
    e.preventDefault(); switchTab((titleTab+1)%2);
  }
});
window.addEventListener('keyup',e=>{ keys[e.code]=false; });
canvas.addEventListener('mousemove',e=>{
  const r=canvas.getBoundingClientRect();
  mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top;
});
canvas.addEventListener('mousedown',e=>{
  if(e.button===0){
    mouse.down=true; mouse.clicked=true;
    if(game.state==='powerup'&&powerupSlide>=1){
      const r=canvas.getBoundingClientRect();
      const mx=e.clientX-r.left, my=e.clientY-r.top;
      powerupChoices.forEach((p,i)=>{
        const bx=60+i*280, by=160, bw=255, bh=280;
        if(mx>=bx&&mx<=bx+bw&&my>=by&&my<=by+bh){
          p.apply(); game.state='playing';
        }
      });
    }
    if(game.state==='paused'){
      const r=canvas.getBoundingClientRect();
      const mx=e.clientX-r.left, my=e.clientY-r.top;
      if(mx>=300&&mx<=600){
        if(my>=246&&my<=294) game.state='playing';           // Resume
        if(my>=316&&my<=364){ game.state='title'; titleTab=0; } // Main Menu
      }
    }
    if(game.state==='title'||game.state==='dead'||game.state==='win'){
      const r=canvas.getBoundingClientRect();
      const mx=e.clientX-r.left, my=e.clientY-r.top;
      // 6 tabs: bx=134+i*96, bw=88
      if(my>=135&&my<=159){
        for(let i=0;i<6;i++){
          if(mx>=134+i*96&&mx<=222+i*96){ switchTab(i); break; }
        }
      }
      // Shop clicks
      // Slot picker overlay — shared by shop & inventory tabs
      if(pendingPlace!==null){
        let slotClicked=false;
        for(let i=0;i<5;i++){
          const bx=175+i*110, by=300, bw=100, bh=80;
          if(mx>=bx&&mx<=bx+bw&&my>=by&&my<=by+bh){
            shopSlotWeapons[i]=pendingPlace.id;
            pendingPlace=null; saveShop(); slotClicked=true; break;
          }
        }
        if(!slotClicked) pendingPlace=null; // click anywhere else to cancel
      } else if(titleTab===4){
        SHOP_ITEMS.forEach((item,i)=>{
          const col=i%3,row=Math.floor(i/3);
          const bx=50+col*275,by=220+row*170-shopScrollY,bw=255,bh=150;
          if(mx>=bx&&mx<=bx+bw&&my>=by&&my<=by+bh&&my>160){
            const owned=shopPurchased[item.id];
            if(!owned&&shopCoins>=item.cost){
              shopCoins-=item.cost;
              shopPurchased[item.id]=true;
              pendingPlace=item; saveShop();
            } else if(owned){
              pendingPlace=item;
            }
          }
        });
      } else if(titleTab===5){
        // Inventory: click weapon card to open slot picker
        const ownedItems=SHOP_ITEMS.filter(s=>shopPurchased[s.id]);
        ownedItems.forEach((item,i)=>{
          const col=i%2, row=Math.floor(i/2);
          const bx=80+col*370, by=315+row*130-shopScrollY, bw=340, bh=115;
          if(mx>=bx&&mx<=bx+bw&&my>=by&&my<=by+bh&&my>160) pendingPlace=item;
        });
      }
      // Gamemode clicks
      if(titleTab===3){
        const modes=['easy','normal','hard','unlimited'];
        modes.forEach((id,i)=>{
          if(mx>=150&&mx<=750&&my>=220+i*82&&my<=286+i*82) game.mode=id;
        });
      }
      // Level select clicks
      if(titleTab===2){
        const cols=5,btnW=140,btnH=44,padX=18,padY=10;
        const startX=(900-(cols*btnW+(cols-1)*padX))/2;
        const startY=220;
        for(let i=0;i<15;i++){
          const col=i%cols,row=Math.floor(i/cols);
          const bx=startX+col*(btnW+padX),by=startY+row*(btnH+padY);
          if(mx>=bx&&mx<=bx+btnW&&my>=by&&my<=by+btnH){ startGame(i); break; }
        }
      }
    }
  }
});
canvas.addEventListener('mouseup',e=>{ if(e.button===0) mouse.down=false; });
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{
  if((titleTab===4||titleTab===5)&&(game.state==='title'||game.state==='dead'||game.state==='win')){
    shopScrollY=Math.max(0,shopScrollY+e.deltaY*0.6);
    e.preventDefault();
  }
},{passive:false});

// ─── AUDIO (Web Audio API) ───────────────────────────────────────────────────
const AC=new (window.AudioContext||window.webkitAudioContext)();
function playTone(freq,dur,vol=0.15,type='sawtooth'){
  try{
    const o=AC.createOscillator(), g=AC.createGain();
    o.connect(g); g.connect(AC.destination);
    o.type=type; o.frequency.setValueAtTime(freq,AC.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq*0.3,AC.currentTime+dur);
    g.gain.setValueAtTime(vol,AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+dur);
    o.start(); o.stop(AC.currentTime+dur);
  }catch(e){}
}
function sfxShoot(){ playTone(120,0.12,0.1,'square'); }
function sfxHit(){ playTone(80,0.08,0.12,'sawtooth'); }
function sfxDeath(){ playTone(60,0.4,0.2,'sawtooth'); }
function sfxPickup(){ playTone(440,0.15,0.1,'sine'); }
function sfxWave(){ playTone(200,0.6,0.2,'square'); }
function sfxWin(){ playTone(880,0.8,0.2,'sine'); setTimeout(()=>playTone(1100,0.8,0.2,'sine'),300); }
function sfxAlert(){ playTone(350,0.3,0.15,'square'); setTimeout(()=>playTone(350,0.3,0.15,'square'),350); }
function sfxFlame(){ playTone(55+Math.random()*25,0.07,0.04,'sawtooth'); }

// ─── MUSIC ───────────────────────────────────────────────────────────────────
let musicMaster=null, musicInterval=null, musicDrones=[];

// A minor melody shifted up an octave — audible on all speakers
const MUSIC_MELODY=[220,0,261.63,0,220,0,196,0, 261.63,0,220,0,164.81,0,0,0,
                    293.66,0,261.63,0,220,0,196,0, 220,0,196,0,164.81,0,0,0];
const MUSIC_BEAT=60/72*0.5;

function startMusic(){
  if(musicInterval) return;
  AC.resume().then(()=>{
    musicMaster=AC.createGain();
    musicMaster.gain.setValueAtTime(0.001,AC.currentTime);
    musicMaster.gain.linearRampToValueAtTime(musicMuted?0:0.25,AC.currentTime+2);
    musicMaster.connect(AC.destination);

    // Drone at 110Hz + 220Hz (audible on laptop speakers)
    [[110,0.5],[110.6,0.4],[220,0.3]].forEach(([freq,vol])=>{
      const o=AC.createOscillator(), g=AC.createGain();
      o.type='sine'; o.frequency.value=freq; g.gain.value=vol;
      o.connect(g); g.connect(musicMaster); o.start();
      musicDrones.push(o);
    });

    // Melody scheduler
    let idx=0, nextTime=AC.currentTime+0.1;
    musicInterval=setInterval(()=>{
      while(nextTime<AC.currentTime+0.3){
        const freq=MUSIC_MELODY[idx%MUSIC_MELODY.length];
        if(freq>0){
          const o=AC.createOscillator(), g=AC.createGain();
          o.type='triangle'; o.frequency.value=freq;
          g.gain.setValueAtTime(0.001,nextTime);
          g.gain.linearRampToValueAtTime(0.6,nextTime+0.03);
          g.gain.exponentialRampToValueAtTime(0.001,nextTime+MUSIC_BEAT*0.85);
          o.connect(g); g.connect(musicMaster);
          o.start(nextTime); o.stop(nextTime+MUSIC_BEAT);
        }
        nextTime+=MUSIC_BEAT; idx++;
      }
    },50);
  });
}

function stopMusic(){
  if(musicInterval){ clearInterval(musicInterval); musicInterval=null; }
  if(musicMaster){ try{ musicMaster.gain.linearRampToValueAtTime(0.001,AC.currentTime+1); }catch(e){} musicMaster=null; }
  musicDrones.forEach(o=>{ try{ o.stop(AC.currentTime+1); }catch(e){} });
  musicDrones=[];
}

let musicMuted=false;
function setMusicVol(v){
  if(!musicMuted && musicMaster) musicMaster.gain.linearRampToValueAtTime(v,AC.currentTime+0.5);
}
function sfxShotgunReload(){
  // pump-action: two short mechanical clunks using noise bursts
  function clunk(when){
    try{
      const buf=AC.createBuffer(1,AC.sampleRate*0.06,AC.sampleRate);
      const d=buf.getChannelData(0);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
      const src=AC.createBufferSource(), g=AC.createGain(), f=AC.createBiquadFilter();
      f.type='bandpass'; f.frequency.value=300; f.Q.value=0.8;
      src.buffer=buf; src.connect(f); f.connect(g); g.connect(AC.destination);
      g.gain.setValueAtTime(0.35,when);
      g.gain.exponentialRampToValueAtTime(0.001,when+0.06);
      src.start(when); src.stop(when+0.07);
    }catch(e){}
  }
  const t=AC.currentTime+0.15;
  clunk(t); clunk(t+0.18);
}

// ─── PARTICLE SYSTEM ─────────────────────────────────────────────────────────
const particles=[];
function spawnParticles(x,y,count,color,speed=80,life=0.5,size=4){
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2;
    const s=speed*(0.5+Math.random());
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life,maxLife:life,color,size:size*(0.5+Math.random()),dead:false});
  }
}
function updateParticles(dt){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    p.vx*=0.92; p.vy*=0.92;
    p.life-=dt;
    if(p.life<=0){ particles.splice(i,1); }
  }
}
function drawParticles(cam){
  for(const p of particles){
    const a=p.life/p.maxLife;
    ctx.globalAlpha=a*0.9;
    ctx.fillStyle=p.color;
    const sx=p.x-cam.x, sy=p.y-cam.y;
    ctx.beginPath();
    ctx.arc(sx,sy,p.size*a,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha=1;
}

// ─── FIRE ZONES ──────────────────────────────────────────────────────────────
const fires=[];
function spawnFire(x,y,radius=45,duration=5){
  fires.push({x,y,radius,life:duration,maxLife:duration,dead:false});
  spawnParticles(x,y,8,'#ff6600',60,0.8,6);
}
function updateFires(dt){
  for(let i=fires.length-1;i>=0;i--){
    const f=fires[i];
    f.life-=dt;
    if(f.life<=0){ fires.splice(i,1); continue; }
    // Damage zombies in fire
    for(const z of zombies){
      if(!z.dead && dist(z,f)<f.radius){
        z.hp-=35*dt;
        if(Math.random()<0.05) spawnParticles(z.x,z.y,1,'#ff4400',30,0.3,3);
      }
    }
    // Damage player
    if(dist(player,f)<f.radius && player.hp>0){
      player.hp-=5*dt*(1-player.armorPct);
    }
    // Ignite gas tiles
    if(Math.random()<0.05*dt*60){
      const cx=Math.floor(f.x/TS), cy=Math.floor(f.y/TS);
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){
        const r2=cy+dr, c2=cx+dc;
        if(r2>=0&&r2<ROWS&&c2>=0&&c2<COLS&&MAP[r2][c2]===GAS){
          MAP[r2][c2]=FLOOR;
          spawnFire(c2*TS+TS/2, r2*TS+TS/2, 55, 4);
        }
      }
    }
  }
}
function drawFires(cam){
  for(const f of fires){
    const a=(f.life/f.maxLife)*0.6;
    const sx=f.x-cam.x, sy=f.y-cam.y;
    const grad=ctx.createRadialGradient(sx,sy,2,sx,sy,f.radius);
    grad.addColorStop(0,`rgba(255,200,50,${a})`);
    grad.addColorStop(0.5,`rgba(255,80,0,${a*0.7})`);
    grad.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grad;
    ctx.beginPath();
    ctx.arc(sx,sy,f.radius,0,Math.PI*2);
    ctx.fill();
  }
}

// ─── BULLETS ─────────────────────────────────────────────────────────────────
const bullets=[];
function spawnBullet(x,y,angle,speed,damage,type='normal'){
  const b={x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,damage,type,dead:false,life:type==='flame'?0.35:1.5};
  if(type==='shotgun'){b.ox=x;b.oy=y;}
  if(type==='flame'){b.hitSet=new Set();}
  bullets.push(b);
}
function updateBullets(dt){
  for(let i=bullets.length-1;i>=0;i--){
    const b=bullets[i];
    if(b.dead){ bullets.splice(i,1); continue; }
    const px=b.x, py=b.y;
    b.x+=b.vx*dt; b.y+=b.vy*dt;
    b.life-=dt;
    if(b.life<=0||solid(b.x,b.y)){
      if(b.type==='flare') spawnFire(b.x,b.y,50,4);
      if(b.type==='molotov') spawnFire(b.x,b.y,70,6);
      if(b.type==='napalm') spawnFire(b.x,b.y,120,9);
      bullets.splice(i,1);
      continue;
    }
    // Molotov/napalm passes through zombies — only explodes on walls/expiry
    if(b.type==='molotov'||b.type==='napalm') continue;
    // Flame passes through all zombies, hits each only once per pellet
    if(b.type==='flame'){
      for(const z of zombies){
        if(!z.dead&&!b.hitSet.has(z)&&dist(b,z)<z.radius+5){
          b.hitSet.add(z);
          z.hp-=b.damage;
          spawnParticles(b.x,b.y,2,'#ff6600',55,0.18,3);
        }
      }
      continue;
    }
    // Hit zombies
    for(const z of zombies){
      // swept check: closest point on bullet path to zombie center
      let hit=false;
      if(b.type==='shotgun'){
        const dx=b.x-px,dy=b.y-py,len2=dx*dx+dy*dy;
        const t=len2>0?Math.max(0,Math.min(1,((z.x-px)*dx+(z.y-py)*dy)/len2)):0;
        const cx=px+t*dx,cy=py+t*dy;
        hit=Math.hypot(cx-z.x,cy-z.y)<z.radius+4;
      } else {
        hit=dist(b,z)<z.radius;
      }
      if(!z.dead && hit){
        let dmg=b.damage;
        if(b.type==='shotgun'){
          const traveled=Math.hypot(b.x-b.ox,b.y-b.oy);
          const falloff=Math.max(0.2,1-(traveled-120)/350);
          dmg=Math.round(dmg*falloff);
        }
        z.hp-=dmg;
        z.vx+=(b.vx/Math.abs(b.vx||1))*60;
        z.vy+=(b.vy/Math.abs(b.vy||1))*60;
        sfxHit();
        spawnParticles(b.x,b.y,4,'#cc0000',80,0.3,3);
        if(b.type==='flare') spawnFire(b.x,b.y,60,4);
        if(b.type==='frost'){ z.frozenTimer=6; spawnParticles(b.x,b.y,8,'#88eeff',60,0.5,4); }
        b.dead=true;
        break;
      }
    }
  }
}
function drawBullets(cam){
  for(const b of bullets){
    ctx.fillStyle= b.type==='flare'?'#ff4400':b.type==='molotov'?'#ff8800':b.type==='frost'?'#88eeff':b.type==='flame'?`hsl(${20+Math.random()*30},100%,60%)`:'#ffe066';
    ctx.beginPath();
    ctx.arc(b.x-cam.x, b.y-cam.y, b.type==='molotov'?5:b.type==='flame'?4:3, 0, Math.PI*2);
    ctx.fill();
    // Trail
    ctx.globalAlpha=0.3;
    ctx.fillStyle= b.type==='flare'?'#ff6600':b.type==='frost'?'#aaeeff':'#ffff00';
    ctx.beginPath();
    ctx.arc(b.x-b.vx*0.05-cam.x, b.y-b.vy*0.05-cam.y, 2, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha=1;
  }
}

// ─── PICKUPS ─────────────────────────────────────────────────────────────────
const pickups=[];
const PICKUP_DEFS=[
  {type:'medkit',    color:'#ff4466',label:'+HP',   amount:35,weapon:-1},
  {type:'ammo',      color:'#ffaa00',label:'AMMO',  amount:15,weapon:2},
  {type:'ammo_flare',color:'#ff6600',label:'FLARES',amount:6, weapon:1},
  {type:'ammo_drill',color:'#00ccff',label:'DRILL', amount:20,weapon:4},
  {type:'fuel',      color:'#ff5500',label:'FUEL',  amount:80},
];

function spawnPickupsForWave(wave){
  const floorTiles=[];
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) if(MAP[r][c]===FLOOR) floorTiles.push({r,c});
  const places=[];
  while(places.length<4+wave){
    const t=floorTiles[randInt(0,floorTiles.length-1)];
    const wx=t.c*TS+TS/2, wy=t.r*TS+TS/2;
    if(dist({x:wx,y:wy},player)>200) places.push({wx,wy});
  }
  const def=PICKUP_DEFS[wave%PICKUP_DEFS.length];
  for(const p of places.slice(0,2)){
    pickups.push({x:p.wx,y:p.wy,...def,dead:false,bob:Math.random()*Math.PI*2});
  }
  // Randomly spawn 1-2 medkits, respecting max of 2 on the map
  const existingMedkits=pickups.filter(p=>!p.dead&&p.type==='medkit').length;
  const toSpawn=Math.min(2-existingMedkits, randInt(1,2));
  for(let i=0;i<toSpawn;i++){
    const mp=places[2+i]||places[i];
    if(mp) pickups.push({x:mp.wx,y:mp.wy,...PICKUP_DEFS[0],dead:false,bob:Math.random()*Math.PI*2});
  }
  // Always spawn 2 fuel canisters per wave
  const fuelDef=PICKUP_DEFS.find(d=>d.type==='fuel');
  for(let i=0;i<2;i++){
    const fp=places[4+i]||places[i];
    if(fp) pickups.push({x:fp.wx,y:fp.wy,...fuelDef,dead:false,bob:Math.random()*Math.PI*2});
  }
}

function updatePickups(dt){
  for(let i=pickups.length-1;i>=0;i--){
    const p=pickups[i];
    if(p.dead){ pickups.splice(i,1); continue; }
    p.bob+=dt*2;
    if(dist(p,player)<22){
      sfxPickup();
      if(p.type==='medkit'){
        player.hp=Math.min(player.maxHp,player.hp+p.amount);
      } else if(p.type==='fuel'){
        const ft=player.weapons.find(w=>w.type==='flame');
        if(ft) ft.ammo=Math.min(ft.maxAmmo,ft.ammo+p.amount);
      } else {
        player.weapons[p.weapon].ammo=Math.min(player.weapons[p.weapon].maxAmmo, player.weapons[p.weapon].ammo+p.amount);
      }
      spawnParticles(p.x,p.y,8,p.color,60,0.4,4);
      p.dead=true;
    }
  }
}

function drawPickups(cam){
  for(const p of pickups){
    const sx=p.x-cam.x, sy=p.y-cam.y+Math.sin(p.bob)*4;
    ctx.save();
    ctx.shadowColor=p.color; ctx.shadowBlur=12;
    ctx.fillStyle=p.color;
    ctx.beginPath();
    ctx.arc(sx,sy,10,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle='#fff';
    ctx.font='bold 7px Courier New';
    ctx.textAlign='center';
    ctx.fillText(p.label,sx,sy+3);
    ctx.textAlign='left';
  }
}

// ─── ZOMBIES ─────────────────────────────────────────────────────────────────
const zombies=[];

function createZombie(type, x, y, wave=1){
  const base={x,y,vx:0,vy:0,dead:false,radius:14,angle:0,stunTime:0,attackTimer:0,seed:Math.random()*1000};
  // Scale per difficulty
  const diffScale={easy:0.5, normal:1.0, hard:1.6, unlimited:1.0}[game.mode]||1.0;
  const hpMult  = 1 + (wave-1)*0.08*diffScale;
  const spMult  = 1 + (wave-1)*0.04*diffScale;
  const dmgMult = 1 + (wave-1)*0.05*diffScale;
  function s(z){
    const hp=Math.round(z.hp*hpMult);
    return {...z, hp, maxHp:hp, speed:Math.round(z.speed*spMult), damage:Math.round(z.damage*dmgMult)};
  }
  switch(type){
    case 'crawler': return s({...base,type,hp:30,maxHp:30,speed:95,damage:6,color:'#cc5500',radius:10,xpVal:10});
    case 'bloater':  return s({...base,type,hp:90,maxHp:90,speed:45,damage:12,color:'#6b0000',radius:18,xpVal:20});
    case 'rusher':   return s({...base,type,hp:25,maxHp:25,speed:195,damage:8,color:'#dd0022',radius:12,xpVal:15,rushing:false,rushCooldown:0});
    case 'alpha':    return s({...base,type,hp:500,maxHp:500,speed:70,damage:20,color:'#8800aa',radius:22,xpVal:100,spawnTimer:5});
    case 'brute':    return s({...base,type,hp:280,maxHp:280,speed:52,damage:28,color:'#1a0044',radius:20,xpVal:60});
    case 'horde':    return s({...base,type,hp:14,maxHp:14,speed:165,damage:5,color:'#556600',radius:9,xpVal:7});
    case 'sprinter': return s({...base,type,hp:18,maxHp:18,speed:260,damage:3,color:'#00aacc',radius:9,xpVal:12});
    case 'boss': {
      const bossHp={easy:1500,normal:2500,hard:4000,unlimited:2500}[game.mode]||2500;
      return {...base,type,hp:bossHp,maxHp:bossHp,speed:50,damage:40,color:'#4a0000',radius:36,xpVal:500,
              bossName:'PATIENT ZERO',spawnTimer:7,chargeCooldown:0,chargeTimer:0,charging:false,
              chargeAngle:0,slamCooldown:8,phaseFlashed:false};
    }
    default: return base;
  }
}

function getSpawnPositions(count){
  const positions=[];
  const spawnZones=[
    {r:[1,7], c:[1,35]},
    {r:[9,14], c:[1,13]},
    {r:[9,14], c:[23,35]},
    {r:[16,22], c:[1,12]},
    {r:[16,22], c:[23,35]},
  ];
  let attempts=0;
  while(positions.length<count && attempts<500){
    attempts++;
    const zone=spawnZones[randInt(0,spawnZones.length-1)];
    const r=randInt(zone.r[0],zone.r[1]);
    const c=randInt(zone.c[0],zone.c[1]);
    if(MAP[r][c]!==FLOOR) continue;
    const wx=c*TS+TS/2, wy=r*TS+TS/2;
    if(dist({x:wx,y:wy},player)>280) positions.push({x:wx,y:wy});
  }
  return positions;
}

function updateZombies(dt){
  for(const z of zombies){
    if(z.dead) continue;
    z.stunTime=Math.max(0,z.stunTime-dt);
    z.attackTimer=Math.max(0,z.attackTimer-dt);
    if(z.frozenTimer>0 && z.type!=='boss'){ z.frozenTimer-=dt; z.vx=0; z.vy=0; continue; }
    if(z.stunTime>0 && z.type!=='boss'){ z.vx*=0.8; z.vy*=0.8; continue; }

    const d=dist(z,player);
    const a=ang(z,player);

    if(z.type==='rusher'){
      z.rushCooldown=Math.max(0,z.rushCooldown-dt);
      if(!z.rushing && d<200 && z.rushCooldown<=0){ z.rushing=true; z.rushAngle=a; }
      if(z.rushing){
        z.vx=Math.cos(z.rushAngle)*z.speed;
        z.vy=Math.sin(z.rushAngle)*z.speed;
        if(d>350||d<z.radius+player.radius+6||solid(z.x+z.vx*0.05,z.y+z.vy*0.05)){ z.rushing=false; z.rushCooldown=3; }
      } else {
        z.vx=lerp(z.vx,Math.cos(a)*z.speed,0.05);
        z.vy=lerp(z.vy,Math.sin(a)*z.speed,0.05);
      }
    } else if(z.type==='alpha'){
      z.vx=lerp(z.vx,Math.cos(a)*z.speed,0.03);
      z.vy=lerp(z.vy,Math.sin(a)*z.speed,0.03);
      z.spawnTimer-=dt;
      if(z.spawnTimer<=0 && zombies.filter(x=>!x.dead).length<30){
        z.spawnTimer=8;
        const pos=getSpawnPositions(2);
        for(const p of pos) zombies.push(createZombie('crawler',p.x,p.y,game.wave));
      }
    } else if(z.type==='boss'){
      const phase2=z.hp<z.maxHp*0.5, rage=z.hp<z.maxHp*0.25;
      const spd=z.speed*(phase2?1.35:1.0)*(rage?1.2:1.0);
      z.chargeCooldown=Math.max(0,z.chargeCooldown-dt);
      z.chargeTimer=Math.max(0,z.chargeTimer-dt);
      z.spawnTimer-=dt;
      z.slamCooldown=Math.max(0,z.slamCooldown-dt);
      // Phase 2 transition flash
      if(phase2&&!z.phaseFlashed){
        z.phaseFlashed=true;
        spawnParticles(z.x,z.y,40,'#ff4400',180,1.0,9);
        sfxAlert(); sfxAlert();
      }
      // Charge attack
      if(z.charging){
        z.vx=Math.cos(z.chargeAngle)*z.speed*4.5;
        z.vy=Math.sin(z.chargeAngle)*z.speed*4.5;
        if(z.chargeTimer<=0||solid(z.x+z.vx*0.05,z.y+z.vy*0.05)){
          z.charging=false; z.chargeCooldown=rage?3:5;
          spawnParticles(z.x,z.y,18,'#ff4400',130,0.6,7); sfxAlert();
        }
      } else if(d<380&&z.chargeCooldown<=0){
        z.charging=true; z.chargeAngle=a; z.chargeTimer=0.7;
        spawnParticles(z.x,z.y,10,'#ff6600',55,0.3,5);
      } else {
        z.vx=lerp(z.vx,Math.cos(a)*spd,0.03);
        z.vy=lerp(z.vy,Math.sin(a)*spd,0.03);
      }
      // Minion spawning
      if(z.spawnTimer<=0){
        z.spawnTimer=rage?3:phase2?5:8;
        const spos=getSpawnPositions(phase2?3:2);
        const stypes=phase2?['sprinter','rusher','crawler']:['crawler'];
        for(const p of spos){
          const m=createZombie(stypes[randInt(0,stypes.length-1)],p.x,p.y,game.wave);
          m.bossMinion=true;
          zombies.push(m);
        }
      }
      // Ground slam (phase 2+)
      if(phase2&&z.slamCooldown<=0&&d<280){
        z.slamCooldown=rage?5:9;
        spawnFire(z.x,z.y,rage?140:110,rage?4:3);
        spawnParticles(z.x,z.y,25,'#ff2200',160,0.9,8); sfxAlert();
      }
    } else {
      z.vx=lerp(z.vx,Math.cos(a)*z.speed,0.12);
      z.vy=lerp(z.vy,Math.sin(a)*z.speed,0.12);
    }
    // Separation: push away from overlapping zombies
    for(const other of zombies){
      if(other===z||other.dead) continue;
      const sd=dist(z,other);
      const minD=z.radius+other.radius;
      if(sd<minD&&sd>0){
        const push=(minD-sd)/minD*120;
        z.vx+=(z.x-other.x)/sd*push;
        z.vy+=(z.y-other.y)/sd*push;
      }
    }

    moveEntity(z,z.vx*dt,z.vy*dt);
    z.angle=ang(z,player);

    // Check electric tile zap
    const tile=tileAt(z.x,z.y);
    if(tile===ELEC && Math.random()<0.02){
      z.hp-=15; z.stunTime=0.5;
      spawnParticles(z.x,z.y,3,'#00ccff',60,0.3,3);
    }
    // Check water (slow)
    if(tile===WATER){ z.vx*=0.85; z.vy*=0.85; }

    // Attack player
    if(d<z.radius+player.radius+4 && z.attackTimer<=0 && player.hp>0){
      player.hp-=z.damage*(1-player.armorPct);
      player.invTime=0.5;
      z.attackTimer=0.8;
      sfxHit();
      spawnParticles(player.x,player.y,5,'#ff0000',100,0.3,4);
    }

    // Death
    if(z.hp<=0){
      z.dead=true;
      game.score+=z.xpVal;
      const coinMap={crawler:2,horde:1,sprinter:2,rusher:3,bloater:4,brute:6,alpha:10,boss:100};
      shopCoins+=(coinMap[z.type]||2); saveShop();
      if(!z.bossMinion) game.zombiesLeft=Math.max(0,game.zombiesLeft-1);
      if(z.type==='boss'){
        sfxWin(); sfxWin();
        spawnParticles(z.x,z.y,60,'#ff4400',220,1.5,10);
        for(let _i=0;_i<6;_i++) spawnFire(z.x+rnd(-90,90),z.y+rnd(-90,90),80+rnd(20,50),5);
      } else {
        sfxDeath();
        spawnParticles(z.x,z.y,12,'#cc0000',90,0.6,5);
      }
      if(z.type==='bloater'){
        spawnFire(z.x,z.y,90,3);
        for(const other of zombies){
          if(!other.dead && dist(z,other)<90){ other.hp-=40; }
        }
        if(dist(z,player)<90) player.hp-=25;
      }
    }
  }
  // Clean dead zombies
  for(let i=zombies.length-1;i>=0;i--){ if(zombies[i].dead) zombies.splice(i,1); }
}

function drawZombies(cam){
  for(const z of zombies){
    if(z.dead) continue;
    if(z.type==='boss'){ drawBoss(z,cam); continue; }
    const sx=z.x-cam.x, sy=z.y-cam.y;
    // Shadow
    ctx.fillStyle='rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(sx,sy+z.radius-3,z.radius*0.8,5,0,0,Math.PI*2); ctx.fill();

    ctx.save();
    ctx.translate(sx,sy);
    ctx.rotate(z.angle);

    // Body
    const hpPct=z.hp/z.maxHp;
    const frozen=z.frozenTimer>0;
    const col=frozen?'#aaddff':z.type==='alpha'?`hsl(280,80%,${30+hpPct*20}%)`:z.color;
    ctx.fillStyle=col;
    ctx.beginPath();
    ctx.arc(0,0,z.radius,0,Math.PI*2);
    ctx.fill();
    if(frozen){
      ctx.strokeStyle=`rgba(136,220,255,${0.5+0.5*Math.sin(Date.now()*0.01)})`;
      ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,z.radius+3,0,Math.PI*2); ctx.stroke();
    }

    // Crawler = oval
    if(z.type==='crawler'){
      ctx.fillStyle='#aa3300';
      ctx.beginPath(); ctx.ellipse(0,0,z.radius,z.radius*0.6,0,0,Math.PI*2); ctx.fill();
    }
    // Bloater = big + pulsing
    if(z.type==='bloater'){
      const pulse=1+Math.sin(Date.now()*0.003)*0.1;
      ctx.fillStyle='rgba(139,0,0,0.5)';
      ctx.beginPath(); ctx.arc(0,0,z.radius*pulse,0,Math.PI*2); ctx.fill();
    }
    // Alpha = glowing crown
    if(z.type==='alpha'){
      ctx.strokeStyle='#dd00ff'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(0,0,z.radius+4,0,Math.PI*2); ctx.stroke();
    }

    // Eyes
    ctx.fillStyle='#ff0000';
    ctx.beginPath(); ctx.arc(z.radius*0.4, -z.radius*0.3, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(z.radius*0.4, z.radius*0.3, 3, 0, Math.PI*2); ctx.fill();

    ctx.restore();

    // HP bar (only if damaged)
    if(z.hp<z.maxHp && z.type!=='boss'){
      const bw=z.radius*2, bh=4;
      const bx=sx-z.radius, by=sy-z.radius-8;
      ctx.fillStyle='#400';
      ctx.fillRect(bx,by,bw,bh);
      ctx.fillStyle= hpPct>0.5?'#0f0':hpPct>0.25?'#fa0':'#f00';
      ctx.fillRect(bx,by,bw*(z.hp/z.maxHp),bh);
    }
  }
}

// ─── BOSS DRAWING ────────────────────────────────────────────────────────────
function drawBoss(z,cam){
  const sx=z.x-cam.x, sy=z.y-cam.y;
  const phase2=z.hp<z.maxHp*0.5, rage=z.hp<z.maxHp*0.25;
  const t=Date.now();
  // Shadow
  ctx.fillStyle='rgba(0,0,0,0.65)';
  ctx.beginPath(); ctx.ellipse(sx,sy+z.radius-4,z.radius*1.1,9,0,0,Math.PI*2); ctx.fill();
  // Outer pulsing glow ring
  const rp=1+0.1*Math.sin(t*0.004+z.seed);
  ctx.save();
  ctx.shadowColor=rage?'#ff2200':phase2?'#ff6600':'#880000';
  ctx.shadowBlur=22*rp;
  ctx.strokeStyle=rage?'rgba(255,60,0,0.9)':phase2?'rgba(255,120,0,0.7)':'rgba(160,0,0,0.55)';
  ctx.lineWidth=4;
  ctx.beginPath(); ctx.arc(sx,sy,(z.radius+11)*rp,0,Math.PI*2); ctx.stroke();
  ctx.restore();
  // Slow rotating dashed ring
  ctx.save();
  ctx.translate(sx,sy); ctx.rotate(t*0.001);
  ctx.strokeStyle=`rgba(100,0,0,${0.3+0.2*Math.sin(t*0.003)})`;
  ctx.lineWidth=2; ctx.setLineDash([8,6]);
  ctx.beginPath(); ctx.arc(0,0,z.radius+5,0,Math.PI*2); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
  // Main body
  ctx.save();
  ctx.translate(sx,sy); ctx.rotate(z.angle);
  ctx.fillStyle=rage?'#7a0000':phase2?'#5a0000':'#4a0000';
  ctx.beginPath(); ctx.arc(0,0,z.radius,0,Math.PI*2); ctx.fill();
  // Inner glow layers
  ctx.fillStyle=`rgba(200,0,0,${0.35+0.15*Math.sin(t*0.006+z.seed)})`;
  ctx.beginPath(); ctx.arc(0,0,z.radius*0.72,0,Math.PI*2); ctx.fill();
  if(phase2){
    ctx.fillStyle=`rgba(255,80,0,${0.25+0.15*Math.sin(t*0.01+z.seed)})`;
    ctx.beginPath(); ctx.arc(0,0,z.radius*0.48,0,Math.PI*2); ctx.fill();
  }
  if(rage){
    ctx.fillStyle=`rgba(255,200,50,${0.3+0.2*Math.sin(t*0.015)})`;
    ctx.beginPath(); ctx.arc(0,0,z.radius*0.3,0,Math.PI*2); ctx.fill();
  }
  // Body outline
  ctx.strokeStyle=rage?'#ff3300':phase2?'#aa2200':'#660000';
  ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,z.radius,0,Math.PI*2); ctx.stroke();
  // Large glowing eyes
  ctx.save();
  ctx.shadowColor='#ff0000'; ctx.shadowBlur=10;
  const eg=0.8+0.2*Math.sin(t*0.01+z.seed);
  ctx.fillStyle=`rgba(255,0,0,${eg})`;
  ctx.beginPath(); ctx.arc(z.radius*0.45,-z.radius*0.28,5,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(z.radius*0.45, z.radius*0.28,5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.arc(z.radius*0.49,-z.radius*0.28,2,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(z.radius*0.49, z.radius*0.28,2,0,Math.PI*2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawBossHealthBar(){
  const boss=zombies.find(z=>z.type==='boss'&&!z.dead);
  if(!boss) return;
  const phase2=boss.hp<boss.maxHp*0.5, rage=boss.hp<boss.maxHp*0.25;
  const hpPct=Math.max(0,boss.hp/boss.maxHp);
  const t=Date.now();
  const barW=500,barH=20,barX=200,barY=60;
  // Panel background
  ctx.fillStyle='rgba(0,0,0,0.92)';
  ctx.fillRect(barX-10,barY-22,barW+20,barH+30);
  // HP bar background
  ctx.fillStyle='#1a0000';
  ctx.fillRect(barX,barY,barW,barH);
  // HP fill
  ctx.fillStyle=rage?'#ff1100':phase2?'#cc3300':'#aa0000';
  ctx.fillRect(barX,barY,Math.round(barW*hpPct),barH);
  // Animated shimmer
  if(hpPct>0.01){
    ctx.fillStyle=`rgba(255,80,30,${0.18+0.12*Math.sin(t*0.008)})`;
    ctx.fillRect(barX,barY,Math.round(barW*hpPct),barH);
  }
  // Phase markers (50% and 25%)
  ctx.fillStyle='rgba(255,120,0,0.6)'; ctx.fillRect(barX+barW*0.5-1,barY,2,barH);
  ctx.fillStyle='rgba(255,200,0,0.6)'; ctx.fillRect(barX+barW*0.25-1,barY,2,barH);
  // Glowing border
  ctx.save();
  ctx.shadowColor=rage?'#ff2200':phase2?'#ff6600':'#880000'; ctx.shadowBlur=14;
  ctx.strokeStyle=rage?'#ff2200':phase2?'#aa4400':'#660000';
  ctx.lineWidth=2; ctx.strokeRect(barX,barY,barW,barH);
  ctx.restore();
  // Boss name label
  ctx.save();
  ctx.shadowColor=rage?'#ff3300':'#cc0000'; ctx.shadowBlur=12*(0.9+0.1*Math.sin(t*0.005));
  ctx.fillStyle=rage?'#ff5555':phase2?'#ff7744':'#cc3333';
  ctx.font='bold 11px Courier New'; ctx.textAlign='center';
  const pLabel=rage?' [ ENRAGED ]':phase2?' [ PHASE II ]':'';
  ctx.fillText(`\u2620  PATIENT ZERO${pLabel}  \u2620`,450,barY-5);
  ctx.restore();
  // HP numbers
  ctx.fillStyle='rgba(255,255,255,0.55)';
  ctx.font='9px Courier New'; ctx.textAlign='center';
  ctx.fillText(`${Math.ceil(boss.hp)} / ${boss.maxHp}`,450,barY+barH-3);
  ctx.textAlign='left';
}

// ─── PLAYER ──────────────────────────────────────────────────────────────────
const player={
  x: 18*TS+TS/2, y: 22*TS+TS/2,
  vx:0, vy:0,
  speed:175,
  hp:100, maxHp:100,
  damageMult:1.0, armorPct:0,
  radius:14,
  angle:0,
  invTime:0,
  weaponIdx:0,
  meleeCooldown:0,
  dead:false,
  weapons:[
    {name:'PIPE WRENCH', type:'melee',  ammo:Infinity, maxAmmo:Infinity, damage:50, range:60,  rate:0.45, timer:0, color:'#aaa'},
    {name:'FLARE GUN',   type:'proj',   ammo:8,  maxAmmo:12, damage:20, speed:320, rate:0.8,  timer:0, color:'#ff4400', reloadTimer:0, reloading:false},
    {name:'SHOTGUN',     type:'spread', ammo:20, maxAmmo:24, damage:16, speed:480, rate:0.65, timer:0, color:'#cc8800', reloadTimer:0, reloading:false},
    {name:'MOLOTOV',     type:'thrown', ammo:5,  maxAmmo:5,  damage:0,  speed:220, rate:1.2,  timer:0, color:'#ff8800'},
    {name:'DRILL LAUNCH',type:'proj',   ammo:0,  maxAmmo:30, damage:40, speed:520, rate:0.12, timer:0, color:'#00ccff'},
  ]
};

function updatePlayer(dt){
  if(player.dead||player.hp<=0){ player.dead=true; return; }
  player.invTime=Math.max(0,player.invTime-dt);

  // Movement
  let dx=0,dy=0;
  if(keys['KeyW']||keys['ArrowUp'])    dy-=1;
  if(keys['KeyS']||keys['ArrowDown'])  dy+=1;
  if(keys['KeyA']||keys['ArrowLeft'])  dx-=1;
  if(keys['KeyD']||keys['ArrowRight']) dx+=1;
  const len=Math.hypot(dx,dy)||1;
  if(dx||dy){
    dx=dx/len*player.speed*dt;
    dy=dy/len*player.speed*dt;
    moveEntity(player,dx,dy);
  }

  // Aim
  const cam=game.camera;
  const wx=mouse.x+cam.x, wy=mouse.y+cam.y;
  player.angle=Math.atan2(wy-player.y, wx-player.x);

  // Weapon timer
  const w=player.weapons[player.weaponIdx];
  if(w.timer>0) w.timer-=dt;

  // Auto-reload for shotgun and flare gun
  if(w.type==='spread'||w===player.weapons[1]){
    if(w.reloading){
      w.reloadTimer-=dt;
      if(w.reloadTimer<=0){ w.ammo=w.maxAmmo; w.reloading=false; }
    } else if(w.ammo<=0){
      w.reloading=true;
      w.reloadTimer=w.type==='spread'?2.0:2.5;
      sfxShotgunReload();
    }
  }

  // Shoot
  const wantFire=mouse.down||(w.type==='melee'&&mouse.clicked);
  if(wantFire && w.timer<=0 && !(w.type==='spread' && w.reloading)){
    fire(w);
    w.timer=w.rate;
  }
  mouse.clicked=false;

  // Check radio terminal
  const tile=tileAt(player.x,player.y);
  if(tile===RADIO && game.wave>=game.maxWaves && game.zombiesLeft===0){
    game.state='win'; sfxWin();
  }

  // Water slows
  if(tile===WATER){ player.vx*=0.5; player.vy*=0.5; }
}

function fire(w){
  if(w.type==='melee'){
    sfxShoot();
    // Swing arc
    for(const z of zombies){
      if(!z.dead && dist(player,z)<w.range+z.radius){
        const da=Math.abs(((ang(player,z)-player.angle)+Math.PI*3)%(Math.PI*2)-Math.PI);
        if(da<Math.PI*0.45){
          z.hp-=w.damage*player.damageMult;
          spawnParticles(z.x,z.y,6,'#cc0000',100,0.3,4);
          sfxHit();
        }
      }
    }
    player.meleeAnim=0.25;
    return;
  }
  if(w.ammo<=0){ sfxAlert(); return; }
  w.ammo--;
  sfxShoot();

  if(w.type==='proj'||w.type==='thrown'){
    const btype=w.type==='thrown'?(w.napalm?'napalm':'molotov'):w.name==='FLARE GUN'?'flare':w.frost?'frost':'normal';
    spawnBullet(player.x,player.y,player.angle,w.speed,w.damage*player.damageMult,btype);
    spawnParticles(player.x+Math.cos(player.angle)*16, player.y+Math.sin(player.angle)*16, 3,'#ffff88',50,0.1,2);
  }
  if(w.type==='flame'){
    sfxFlame();
    for(let i=0;i<3;i++){
      const a=player.angle+(Math.random()-0.5)*0.45;
      const spd=w.speed*(0.7+Math.random()*0.6);
      spawnBullet(player.x,player.y,a,spd,w.damage*player.damageMult,'flame');
    }
    spawnParticles(player.x+Math.cos(player.angle)*18,player.y+Math.sin(player.angle)*18,2,'#ff4400',70,0.1,5);
  }
  if(w.type==='spread'){
    for(let i=-3;i<=3;i+=1.5){
      spawnBullet(player.x,player.y,player.angle+(i*0.06),w.speed,w.damage*player.damageMult,'shotgun');
    }
    spawnParticles(player.x+Math.cos(player.angle)*16, player.y+Math.sin(player.angle)*16, 6,'#ffcc44',70,0.15,3);
    sfxShotgunReload();
  }
}

function drawPlayer(cam){
  const sx=player.x-cam.x, sy=player.y-cam.y;
  ctx.save();
  ctx.translate(sx,sy);
  ctx.rotate(player.angle);

  // Invincibility flash
  if(player.invTime>0 && Math.floor(player.invTime*12)%2===0){
    ctx.globalAlpha=0.4;
  }

  // Body
  ctx.fillStyle='#00dd88';
  ctx.beginPath(); ctx.arc(0,0,player.radius,0,Math.PI*2); ctx.fill();

  // Helmet
  ctx.fillStyle='#009966';
  ctx.beginPath(); ctx.arc(-2,-4,8,Math.PI,0); ctx.fill();

  // Arm / weapon
  const w=player.weapons[player.weaponIdx];
  ctx.fillStyle=w.color;
  ctx.fillRect(player.radius-2,-3,14,5);

  ctx.globalAlpha=1;
  ctx.restore();

  // Melee swing arc indicator
  if(player.meleeAnim>0){
    player.meleeAnim-=0.02;
    ctx.save();
    ctx.translate(sx,sy);
    ctx.rotate(player.angle);
    ctx.strokeStyle='rgba(200,200,200,0.5)';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.arc(0,0,player.weapons[0].range,-Math.PI*0.45,Math.PI*0.45);
    ctx.stroke();
    ctx.restore();
  }
}

// ─── WAVE MANAGER ────────────────────────────────────────────────────────────
function startWave(n){
  game.wave=n;
  game.waveActive=true;
  game.interWaveTimer=0;
  sfxWave();

  // Clear old zombies
  zombies.length=0;

  let counts={crawler:0,bloater:0,rusher:0,alpha:0,brute:0,horde:0,sprinter:0};
  if(n<=2){ counts.crawler=5+n*3; }
  else if(n<=4){ counts.crawler=6+n*2; counts.rusher=n; counts.sprinter=n*2; }
  else if(n===5){ counts.crawler=8; counts.rusher=4; counts.bloater=3; counts.sprinter=5; counts.alpha=1; }
  else if(n<=7){ counts.crawler=6+n; counts.rusher=4; counts.bloater=3; counts.sprinter=5+n; }
  else if(n<=9){ counts.crawler=8; counts.rusher=5; counts.bloater=4; counts.sprinter=8; counts.alpha=1; }
  else if(n===10){ counts.crawler=10; counts.rusher=6; counts.bloater=5; counts.sprinter=8; counts.alpha=2; }
  else if(n===11){ counts.crawler=10; counts.rusher=6; counts.bloater=4; counts.sprinter=8; counts.brute=2; counts.alpha=1; }
  else if(n===12){ counts.horde=14; counts.rusher=6; counts.bloater=5; counts.sprinter=10; counts.brute=3; counts.alpha=1; }
  else if(n===13){ counts.crawler=8; counts.horde=12; counts.rusher=8; counts.bloater=5; counts.sprinter=10; counts.brute=4; counts.alpha=2; }
  else if(n===14){ counts.horde=16; counts.rusher=8; counts.bloater=6; counts.sprinter=12; counts.brute=5; counts.alpha=2; }
  else if(n===15){ counts.crawler=4; counts.rusher=3; counts.sprinter=6; counts.boss=1; }
  else { counts.horde=20; counts.rusher=10; counts.bloater=8; counts.sprinter=14; counts.brute=6; counts.alpha=3; }

  let total=0;
  for(const [type,count] of Object.entries(counts)){
    if(count===0) continue;
    const pos=getSpawnPositions(count);
    for(const p of pos){ zombies.push(createZombie(type,p.x,p.y,n)); total++; }
  }
  game.zombiesLeft=total;
  game.zombiesTotal=total;
  spawnPickupsForWave(n);
  // Refill all weapons to max ammo each wave
  player.weapons.forEach(w=>{ if(w.ammo!==Infinity) w.ammo=w.maxAmmo; w.reloading=false; w.reloadTimer=0; });
}

// ─── RAIN EFFECT ─────────────────────────────────────────────────────────────
const rainDrops=[];
for(let i=0;i<120;i++){
  rainDrops.push({x:Math.random()*900,y:Math.random()*600,speed:300+Math.random()*200,len:8+Math.random()*12});
}
function updateRain(dt){
  for(const r of rainDrops){
    r.y+=r.speed*dt; r.x+=50*dt;
    if(r.y>620||r.x>910){ r.y=-10; r.x=Math.random()*900; }
  }
}
function drawRain(){
  ctx.strokeStyle='rgba(150,200,255,0.15)'; ctx.lineWidth=1;
  for(const r of rainDrops){
    ctx.beginPath();
    ctx.moveTo(r.x,r.y);
    ctx.lineTo(r.x+r.len*0.16, r.y+r.len);
    ctx.stroke();
  }
}

// ─── CAMERA ──────────────────────────────────────────────────────────────────
function updateCamera(){
  const cam=game.camera;
  const tx=clamp(player.x-450, 0, COLS*TS-900);
  const ty=clamp(player.y-300, 0, ROWS*TS-600);
  cam.x=lerp(cam.x,tx,0.1);
  cam.y=lerp(cam.y,ty,0.1);
}

// ─── MAP RENDERER ────────────────────────────────────────────────────────────
function drawMap(cam){
  const c0=Math.max(0,Math.floor(cam.x/TS));
  const r0=Math.max(0,Math.floor(cam.y/TS));
  const c1=Math.min(COLS-1, c0+Math.ceil(900/TS)+1);
  const r1=Math.min(ROWS-1, r0+Math.ceil(600/TS)+1);

  for(let r=r0;r<=r1;r++){
    for(let c=c0;c<=c1;c++){
      const t=MAP[r][c];
      const sx=c*TS-cam.x, sy=r*TS-cam.y;
      switch(t){
        case FLOOR:
          // Zone-based shading
          if(r<8) ctx.fillStyle='#2e3d2e';       // Level 3 (top)
          else if(r<16) ctx.fillStyle='#2e2e3d'; // Level 2 (engine)
          else ctx.fillStyle='#3d2e2e';           // Level 1 (deck)
          ctx.fillRect(sx,sy,TS,TS);
          // Grid lines
          ctx.strokeStyle='rgba(255,255,255,0.07)'; ctx.lineWidth=1;
          ctx.strokeRect(sx,sy,TS,TS);
          break;
        case WALL:
          ctx.fillStyle='#484848';
          ctx.fillRect(sx,sy,TS,TS);
          ctx.fillStyle='#585858';
          ctx.fillRect(sx,sy,TS,4);
          // Pipe detail
          if((c+r)%4===0){
            ctx.fillStyle='#606060';
            ctx.fillRect(sx+6,sy+6,TS-12,TS-12);
          }
          break;
        case GAS:
          ctx.fillStyle='#263020';
          ctx.fillRect(sx,sy,TS,TS);
          ctx.fillStyle=`rgba(100,255,80,${0.25+0.1*Math.sin(Date.now()*0.002+c+r)})`;
          ctx.fillRect(sx,sy,TS,TS);
          // Gas symbol
          ctx.fillStyle='rgba(180,255,120,0.8)';
          ctx.font='bold 18px Courier New'; ctx.textAlign='center';
          ctx.fillText('⚠',sx+TS/2,sy+TS/2+6);
          ctx.textAlign='left';
          break;
        case ELEC:
          ctx.fillStyle='#1a1a30';
          ctx.fillRect(sx,sy,TS,TS);
          ctx.fillStyle=`rgba(0,180,255,${0.25+0.1*Math.sin(Date.now()*0.005+c)})`;
          ctx.fillRect(sx,sy,TS,TS);
          ctx.fillStyle='rgba(80,220,255,0.9)';
          ctx.font='bold 18px Courier New'; ctx.textAlign='center';
          ctx.fillText('⚡',sx+TS/2,sy+TS/2+6);
          ctx.textAlign='left';
          break;
        case WATER:
          ctx.fillStyle='#0e1c38';
          ctx.fillRect(sx,sy,TS,TS);
          ctx.fillStyle=`rgba(30,90,180,${0.5+0.1*Math.sin(Date.now()*0.001+c*0.3)})`;
          ctx.fillRect(sx,sy,TS,TS);
          break;
        case RADIO:
          ctx.fillStyle='#1a2e1a';
          ctx.fillRect(sx,sy,TS,TS);
          const rpulse=0.4+0.3*Math.sin(Date.now()*0.004);
          ctx.fillStyle=`rgba(0,255,100,${rpulse})`;
          ctx.fillRect(sx,sy,TS,TS);
          ctx.fillStyle='rgba(0,255,80,0.9)';
          ctx.font='bold 16px Courier New'; ctx.textAlign='center';
          ctx.fillText('📡',sx+TS/2,sy+TS/2+6);
          ctx.textAlign='left';
          // Glow
          ctx.save();
          ctx.shadowColor='#00ff66'; ctx.shadowBlur=20;
          ctx.strokeStyle='#00ff66'; ctx.lineWidth=2;
          ctx.strokeRect(sx+2,sy+2,TS-4,TS-4);
          ctx.restore();
          break;
      }
    }
  }
}

// ─── LIGHTING ────────────────────────────────────────────────────────────────
let flickerVal=1;
function updateFlicker(dt){
  if(Math.random()<0.005) flickerVal=0.6+Math.random()*0.3;
  flickerVal=lerp(flickerVal,1,dt*8);
}
function drawLighting(cam){
  // Darken entire screen
  ctx.fillStyle='rgba(0,0,0,0.68)';
  ctx.fillRect(0,0,900,600);

  // Light around player
  const px=player.x-cam.x, py=player.y-cam.y;
  const rad=180*flickerVal;
  const grad=ctx.createRadialGradient(px,py,10,px,py,rad);
  grad.addColorStop(0,'rgba(0,0,0,0)');
  grad.addColorStop(0.5,'rgba(0,0,0,0.4)');
  grad.addColorStop(1,'rgba(0,0,0,0.0)');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,900,600);

  // Emergency lights — small red glow spots on walls
  const lightPositions=[{r:1,c:8},{r:1,c:28},{r:9,c:5},{r:9,c:31},{r:16,c:5},{r:16,c:31},{r:5,c:17},{r:12,c:17}];
  for(const lp of lightPositions){
    const lx=lp.c*TS+TS/2-cam.x, ly=lp.r*TS+TS/2-cam.y;
    if(lx<-100||lx>1000||ly<-100||ly>700) continue;
    const lg=ctx.createRadialGradient(lx,ly,0,lx,ly,80);
    const fl=0.7+0.3*Math.sin(Date.now()*0.002+lp.c);
    lg.addColorStop(0,`rgba(255,60,20,${0.15*fl})`);
    lg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=lg;
    ctx.beginPath(); ctx.arc(lx,ly,80,0,Math.PI*2); ctx.fill();
  }
}

// ─── HUD ─────────────────────────────────────────────────────────────────────
function drawHUD(){
  // Top bar background
  ctx.fillStyle='rgba(0,0,0,0.85)';
  ctx.fillRect(0,0,900,56);
  ctx.strokeStyle='#333'; ctx.lineWidth=1;
  ctx.strokeRect(0,56,900,0);

  // HP Bar
  ctx.fillStyle='#222';
  ctx.fillRect(12,14,160,18);
  const hpPct=Math.max(0,player.hp/player.maxHp);
  const hpCol= hpPct>0.5?'#00cc44':hpPct>0.25?'#ff9900':'#ff2200';
  ctx.fillStyle=hpCol;
  ctx.fillRect(12,14,160*hpPct,18);
  ctx.strokeStyle='#555'; ctx.lineWidth=1;
  ctx.strokeRect(12,14,160,18);
  ctx.fillStyle='#fff'; ctx.font='bold 11px Courier New';
  ctx.fillText(`HP ${Math.ceil(player.hp)}/${player.maxHp}`,16,27);

  // Weapon
  const w=player.weapons[player.weaponIdx];
  ctx.fillStyle='#00ff88'; ctx.font='bold 12px Courier New';
  ctx.fillText(`[${player.weaponIdx+1}] ${w.name}`,190,24);
  ctx.fillStyle='#aaa'; ctx.font='10px Courier New';
  const ammoTxt=w.reloading?'RELOADING...':(w.ammo===Infinity?'∞':w.ammo+'/'+w.maxAmmo);
  ctx.fillStyle=w.reloading?'#ffaa00':'#aaa';
  ctx.fillText(`AMMO: ${ammoTxt}`,190,40);

  // Wave counter
  ctx.fillStyle='#ff4400'; ctx.font='bold 15px Courier New';
  ctx.textAlign='center';
  ctx.fillText(`WAVE ${game.wave}/${game.maxWaves}`,450,22);
  ctx.fillStyle='#ff6600'; ctx.font='10px Courier New';
  ctx.fillText(`ZOMBIES: ${game.zombiesLeft}`,450,38);
  ctx.textAlign='left';

  // Score
  ctx.fillStyle='#ffcc00'; ctx.font='bold 13px Courier New';
  ctx.textAlign='right';
  ctx.fillText(`SCORE: ${game.score}`,888,22);
  ctx.fillStyle='#ffdd44'; ctx.font='bold 12px Courier New';
  ctx.fillText(`🪙 ${shopCoins}`,888,40);

  // Weapon slots
  ctx.textAlign='left';
  for(let i=0;i<5;i++){
    const ww=player.weapons[i];
    const wx=520+i*74, wy=8;
    ctx.fillStyle= i===player.weaponIdx?'rgba(0,255,100,0.2)':'rgba(0,0,0,0)';
    ctx.fillRect(wx,wy,68,38);
    ctx.strokeStyle= i===player.weaponIdx?'#00ff88':'#444';
    ctx.lineWidth=1; ctx.strokeRect(wx,wy,68,38);
    ctx.fillStyle= i===player.weaponIdx?'#00ff88':'#666';
    ctx.font='8px Courier New';
    ctx.fillText(`[${i+1}]${ww.name.slice(0,8)}`,wx+3,wy+14);
    ctx.fillStyle=ww.ammo===0?'#f00':'#aaa';
    ctx.fillText(ww.ammo===Infinity?'MELEE':ww.ammo+'/'+ww.maxAmmo,wx+3,wy+28);
  }
  ctx.textAlign='left';

  // Mute indicator
  if(musicMuted){
    ctx.fillStyle='rgba(0,0,0,0.7)'; ctx.fillRect(4,58,72,16);
    ctx.fillStyle='#ff4444'; ctx.font='bold 9px Courier New'; ctx.textAlign='center';
    ctx.fillText('♪ MUTED  [M]',40,69);
    ctx.textAlign='left';
  }

  // Between waves prompt
  if(!game.waveActive && game.wave<game.maxWaves){
    ctx.fillStyle='rgba(0,0,0,0.7)';
    ctx.fillRect(300,240,300,80);
    ctx.strokeStyle='#00ff88'; ctx.lineWidth=2;
    ctx.strokeRect(300,240,300,80);
    ctx.fillStyle='#00ff88'; ctx.font='bold 16px Courier New'; ctx.textAlign='center';
    ctx.fillText('WAVE CLEARED!',450,268);
    ctx.fillStyle='#aaa'; ctx.font='12px Courier New';
    const next=game.interWaveTimer>0?`NEXT WAVE IN ${Math.ceil(game.interWaveTimer)}s`:'PRESS SPACE';
    ctx.fillText(next,450,295);
    ctx.textAlign='left';
  }

  // After wave 10 — go to radio
  if(game.wave>=game.maxWaves && game.zombiesLeft===0 && game.state==='playing'){
    ctx.fillStyle='rgba(0,50,20,0.8)';
    ctx.fillRect(250,240,400,80);
    ctx.strokeStyle='#00ff66'; ctx.lineWidth=2;
    ctx.strokeRect(250,240,400,80);
    ctx.fillStyle='#00ff88'; ctx.font='bold 15px Courier New'; ctx.textAlign='center';
    ctx.fillText('ALL WAVES SURVIVED!',450,268);
    ctx.fillStyle='#aaffcc'; ctx.font='12px Courier New';
    ctx.fillText('Reach the RADIO TERMINAL (Level 3) to WIN!',450,295);
    ctx.textAlign='left';
  }

  // Minimap
  drawMinimap();
  // Boss health bar
  drawBossHealthBar();
}

function drawMinimap(){
  const mw=120,mh=80,mx=770,my=520;
  ctx.fillStyle='rgba(0,0,0,0.75)';
  ctx.fillRect(mx,my,mw,mh);
  ctx.strokeStyle='#444'; ctx.lineWidth=1;
  ctx.strokeRect(mx,my,mw,mh);
  const sx=mw/COLS, sy=mh/ROWS;
  for(let r=0;r<ROWS;r++){
    for(let c=0;c<COLS;c++){
      const t=MAP[r][c];
      if(t===WALL){ ctx.fillStyle='#444'; ctx.fillRect(mx+c*sx,my+r*sy,sx,sy); }
      else if(t===RADIO){ ctx.fillStyle='#00ff88'; ctx.fillRect(mx+c*sx,my+r*sy,sx,sy); }
      else if(t===GAS){ ctx.fillStyle='rgba(100,255,50,0.5)'; ctx.fillRect(mx+c*sx,my+r*sy,sx,sy); }
    }
  }
  // Zombies
  for(const z of zombies){
    ctx.fillStyle='#ff2200';
    ctx.fillRect(mx+z.x/TS*sx-1,my+z.y/TS*sy-1,3,3);
  }
  // Player
  ctx.fillStyle='#00ff88';
  ctx.fillRect(mx+player.x/TS*sx-2,my+player.y/TS*sy-2,4,4);
  // Label
  ctx.fillStyle='#666'; ctx.font='7px Courier New'; ctx.textAlign='center';
  ctx.fillText('TITAN-6',mx+mw/2,my-2);
  ctx.textAlign='left';
}

// ─── POWER-UPS ───────────────────────────────────────────────────────────────
const POWERUP_POOL=[
  {id:'dmg',    label:'DAMAGE UP',      color:'#ff4444', icon:'⚔',  desc:'+20% weapon damage',        apply:()=>{ player.damageMult+=0.20; }},
  {id:'speed',  label:'SPEED BOOST',    color:'#44ccff', icon:'👟', desc:'+25 movement speed',         apply:()=>{ player.speed+=25; }},
  {id:'armor',  label:'ARMOR PLATING',  color:'#aaaaaa', icon:'🛡',  desc:'-15% incoming damage',       apply:()=>{ player.armorPct=Math.min(0.6,player.armorPct+0.15); }},
  {id:'maxhp',  label:'MAX HEALTH +30', color:'#ff6688', icon:'❤',  desc:'+30 max HP, heals 30',       apply:()=>{ player.maxHp+=30; player.hp=Math.min(player.hp+30,player.maxHp); }},
  {id:'heal',   label:'FIELD MEDKIT',   color:'#00ff88', icon:'➕',  desc:'Restore 50 HP',              apply:()=>{ player.hp=Math.min(player.maxHp,player.hp+50); }},
  {id:'rate',   label:'RAPID FIRE',     color:'#ffcc00', icon:'🔥',  desc:'-20% weapon cooldown',       apply:()=>{ player.weapons.forEach(w=>{ if(w.type!=='melee') w.rate=Math.max(0.05,w.rate*0.8); }); }},
  {id:'ammo',   label:'AMMO CRATE',     color:'#ff8800', icon:'📦',  desc:'+8 max ammo all weapons',    apply:()=>{ player.weapons.forEach(w=>{ if(w.maxAmmo!==Infinity){ w.maxAmmo+=8; w.ammo=Math.min(w.ammo+8,w.maxAmmo); } }); }},
  {id:'dmg2',   label:'CRITICAL HIT',   color:'#ff0044', icon:'💥',  desc:'+30% weapon damage',        apply:()=>{ player.damageMult+=0.30; }},
  {id:'fullhp', label:'ADRENALINE',     color:'#ff44aa', icon:'💉',  desc:'Full HP restore',            apply:()=>{ player.hp=player.maxHp; }},
  {id:'speed2', label:'SPRINT MODS',    color:'#00ffcc', icon:'⚡',  desc:'+40 movement speed',         apply:()=>{ player.speed+=40; }},
];

let powerupChoices=[];
let powerupSlide=0; // 0→1 animation progress

function rollPowerups(){
  const pool=[...POWERUP_POOL];
  powerupChoices=[];
  for(let i=0;i<3;i++){
    const idx=randInt(0,pool.length-1);
    powerupChoices.push(pool.splice(idx,1)[0]);
  }
}

function easeOut(t){ return 1-(1-t)*(1-t); }

function drawPowerup(){
  ctx.fillStyle='rgba(0,0,0,0.88)'; ctx.fillRect(0,0,900,600);

  // Title slides down from top
  const titleEase=easeOut(Math.min(1,powerupSlide*1.5));
  const titleOff=(1-titleEase)*-80;
  ctx.globalAlpha=titleEase;
  ctx.save();
  ctx.shadowColor='#ffcc00'; ctx.shadowBlur=30;
  ctx.fillStyle='#ffcc00'; ctx.font='bold 32px Courier New'; ctx.textAlign='center';
  ctx.fillText('WAVE COMPLETE — CHOOSE A POWER-UP',450,80+titleOff);
  ctx.restore();
  ctx.fillStyle='#446644'; ctx.font='12px Courier New'; ctx.textAlign='center';
  ctx.fillText('Click to select',450,112+titleOff);
  ctx.globalAlpha=1;

  powerupChoices.forEach((p,i)=>{
    // Each card staggers: card 0 starts at t=0, card 1 at t=0.15, card 2 at t=0.3
    const cardT=Math.max(0,(powerupSlide-i*0.15)/0.7);
    const ease=easeOut(Math.min(1,cardT));
    const slideOff=(1-ease)*300; // slides up from below

    const bx=60+i*280, by=160+slideOff, bw=255, bh=280;
    const hov=ease>=1&&mouse.x>=bx&&mouse.x<=bx+bw&&mouse.y>=by&&mouse.y<=by+bh;
    ctx.globalAlpha=ease;
    ctx.fillStyle=hov?'#1a1a00':'#0d0d00';
    ctx.fillRect(bx,by,bw,bh);
    ctx.strokeStyle=hov?p.color:'#333300'; ctx.lineWidth=hov?3:1;
    ctx.strokeRect(bx,by,bw,bh);
    // Icon
    ctx.font='64px serif'; ctx.textAlign='center';
    ctx.fillText(p.icon,bx+bw/2,by+90);
    // Label
    ctx.save();
    ctx.shadowColor=p.color; ctx.shadowBlur=12;
    ctx.fillStyle=p.color; ctx.font='bold 16px Courier New';
    ctx.fillText(p.label,bx+bw/2,by+145);
    ctx.restore();
    // Desc
    ctx.fillStyle='#aaa'; ctx.font='12px Courier New';
    ctx.fillText(p.desc,bx+bw/2,by+175);
    // Current value hint
    ctx.fillStyle='#555'; ctx.font='10px Courier New';
    if(p.id==='dmg'||p.id==='dmg2') ctx.fillText(`Current: ×${player.damageMult.toFixed(2)}`,bx+bw/2,by+200);
    if(p.id==='armor') ctx.fillText(`Current: ${Math.round(player.armorPct*100)}% reduction`,bx+bw/2,by+200);
    if(p.id==='speed'||p.id==='speed2') ctx.fillText(`Current: ${player.speed}`,bx+bw/2,by+200);
    if(p.id==='maxhp'||p.id==='heal'||p.id==='fullhp') ctx.fillText(`HP: ${Math.round(player.hp)}/${player.maxHp}`,bx+bw/2,by+200);
    ctx.globalAlpha=1;
  });
}

// ─── SCREENS ─────────────────────────────────────────────────────────────────
function drawPause(){
  ctx.fillStyle='rgba(0,0,0,0.75)'; ctx.fillRect(0,0,900,600);
  ctx.save();
  ctx.shadowColor='#00ff88'; ctx.shadowBlur=30;
  ctx.fillStyle='#00ff88'; ctx.font='bold 48px Courier New'; ctx.textAlign='center';
  ctx.fillText('PAUSED',450,180);
  ctx.restore();

  const btns=[
    {label:'RESUME',  y:270, color:'#00ff88', hover:'#004422', base:'#001a0e'},
    {label:'MAIN MENU', y:340, color:'#ff4444', hover:'#440000', base:'#1a0000'},
  ];
  btns.forEach(b=>{
    const hov=mouse.x>=300&&mouse.x<=600&&mouse.y>=b.y-24&&mouse.y<=b.y+24;
    ctx.fillStyle=hov?b.hover:b.base;
    ctx.fillRect(300,b.y-24,300,48);
    ctx.strokeStyle=b.color; ctx.lineWidth=2;
    ctx.strokeRect(300,b.y-24,300,48);
    ctx.fillStyle=b.color; ctx.font='bold 18px Courier New'; ctx.textAlign='center';
    ctx.fillText(b.label,450,b.y+7);
  });

  ctx.fillStyle='#333'; ctx.font='11px Courier New'; ctx.textAlign='center';
  ctx.fillText('ESC — resume',450,430);
  ctx.textAlign='left';
}

function drawTitleContent(tab){
  ctx.textAlign='center';
  if(tab===0){
    ctx.fillStyle='#446655'; ctx.font='12px Courier New';
    ctx.fillText('Offshore Drilling Platform "TITAN-6" — Gulf of Mexico',450,185);
    ctx.fillStyle='#2a3d2a'; ctx.font='11px Courier New';
    ctx.fillText('98% of humanity infected. Rescue helicopter inbound: 72 hours.',450,204);
    const lines=[
      'WASD — Move          MOUSE — Aim & Shoot',
      '1-5 — Switch Weapon  SPACE — Skip wave timer',
      '',
      'Survive all 15 waves. Reach the RADIO TOWER to win.',
      '',
      'CRAWLER  — Fast & fragile       BLOATER  — Explodes on death',
      'RUSHER   — Charge attack        ALPHA    — Boss, spawns minions',
      'BRUTE    — Massive tank         HORDE    — Swarms of weak infected',
      'SPRINTER — Extremely fast, low HP',
      '',
      'Ignite GAS leaks  |  Lure enemies to ELECTRIC panels',
    ];
    ctx.font='12px Courier New'; ctx.fillStyle='#3a6650';
    lines.forEach((l,i)=>ctx.fillText(l,450,240+i*22));
    ctx.save();
    ctx.shadowColor='#00ff88'; ctx.shadowBlur=15;
    ctx.fillStyle='#00ff88'; ctx.font='bold 13px Courier New';
    ctx.fillText('— PRESS SPACE OR ENTER TO DEPLOY —',450,490);
    ctx.restore();
    ctx.fillStyle='#1a2e1a'; ctx.font='10px Courier New';
    ctx.fillText('TAB — switch page',450,515);
  } else if(tab===1){
    ctx.fillStyle='#00cc66'; ctx.font='bold 13px Courier New';
    ctx.fillText('=== CONTROLS ===',450,178);
    const ctrl=[
      'W / A / S / D     —  Move up / left / down / right',
      'MOUSE MOVE        —  Aim your weapon',
      'LEFT CLICK / HOLD —  Shoot or swing melee',
      '1                 —  Pipe Wrench  (melee, infinite)',
      '2                 —  Flare Gun    (8 shots, slow)',
      '3                 —  Shotgun      (20 shells, auto-reloads)',
      '4                 —  Molotov      (5 throws, ignites area)',
      '5                 —  Drill Launch (ammo pickups only)',
      'SPACE             —  Skip inter-wave countdown',
      'TAB               —  Toggle this help screen',
    ];
    ctx.font='11px Courier New'; ctx.fillStyle='#3a6650'; ctx.textAlign='left';
    ctrl.forEach((l,i)=>ctx.fillText(l,120,200+i*20));
    ctx.textAlign='center';
    ctx.fillStyle='#00cc66'; ctx.font='bold 13px Courier New';
    ctx.fillText('=== TIPS ===',450,415);
    const tips=[
      'Shotgun does MAX damage up close — get in their face.',
      'Bloaters explode: back off when they die or take splash damage.',
      'Brutes soak bullets — use the Drill or Molotov on them.',
      'Horde waves: use Molotov to clear clusters quickly.',
      'Alpha bosses spawn crawlers — kill the alpha first.',
      'Collect glowing pickups to restock ammo and health.',
    ];
    ctx.font='11px Courier New'; ctx.fillStyle='#3a6650';
    tips.forEach((l,i)=>ctx.fillText(l,450,433+i*18));
    ctx.save();
    ctx.shadowColor='#00ff88'; ctx.shadowBlur=15;
    ctx.fillStyle='#00ff88'; ctx.font='bold 13px Courier New';
    ctx.fillText('— PRESS SPACE OR ENTER TO DEPLOY —',450,543);
    ctx.restore();
  } else if(tab===2){
    ctx.fillStyle='#00cc66'; ctx.font='bold 13px Courier New'; ctx.textAlign='center';
    ctx.fillText('SELECT STARTING WAVE',450,185);
    ctx.fillStyle='#3a6650'; ctx.font='10px Courier New';
    ctx.fillText('Click a wave to start from it',450,202);
    const waveLabels=['','','','','BOSS','','','BOSS','','BOSS','BOSS','HORDE','HORDE+','ELITE','FINAL BOSS'];
    const cols=5,btnW=140,btnH=44,padX=18,padY=10;
    const startX=(900-(cols*btnW+(cols-1)*padX))/2, startY=220;
    for(let i=0;i<15;i++){
      const col=i%cols,row=Math.floor(i/cols);
      const bx=startX+col*(btnW+padX), by=startY+row*(btnH+padY);
      const isBoss=waveLabels[i]==='BOSS'||waveLabels[i].includes('BOSS')||waveLabels[i]==='FINAL'||waveLabels[i]==='ELITE';
      const hover=mouse.x>=bx&&mouse.x<=bx+btnW&&mouse.y>=by&&mouse.y<=by+btnH;
      ctx.fillStyle=hover?(isBoss?'#660022':'#005533'):(isBoss?'#3a0011':'#112211');
      ctx.fillRect(bx,by,btnW,btnH);
      ctx.strokeStyle=isBoss?'#ff2244':'#00aa66'; ctx.lineWidth=hover?2:1;
      ctx.strokeRect(bx,by,btnW,btnH);
      ctx.fillStyle=isBoss?'#ff4466':'#00ff88'; ctx.font='bold 15px Courier New'; ctx.textAlign='center';
      ctx.fillText(`WAVE ${i+1}`,bx+btnW/2,by+18);
      ctx.fillStyle='#668866'; ctx.font='9px Courier New';
      ctx.fillText(waveLabels[i],bx+btnW/2,by+33);
    }
  } else if(tab===4){
    ctx.fillStyle='#ffdd44'; ctx.font='bold 14px Courier New'; ctx.textAlign='center';
    ctx.fillText('WEAPON SHOP',450,182);
    ctx.fillStyle='#886600'; ctx.font='12px Courier New';
    ctx.fillText(`🪙 COINS: ${shopCoins}`,450,202);
    ctx.save(); ctx.beginPath(); ctx.rect(0,163,900,435); ctx.clip();
    SHOP_ITEMS.forEach((item,i)=>{
      const col=i%3,row=Math.floor(i/3);
      const bx=50+col*275,by=220+row*170-shopScrollY,bw=255,bh=150;
      if(by+bh<165||by>598) return;
      const owned=shopPurchased[item.id],slotIdx=shopSlotWeapons.indexOf(item.id),canAfford=shopCoins>=item.cost;
      const hov=mouse.x>=bx&&mouse.x<=bx+bw&&mouse.y>=by&&mouse.y<=by+bh;
      ctx.fillStyle=owned?'#0a1a0a':hov&&canAfford?'#1a1200':'#0d0d00'; ctx.fillRect(bx,by,bw,bh);
      ctx.strokeStyle=owned?'#00ff88':hov&&canAfford?item.color:'#333300'; ctx.lineWidth=owned||(hov&&canAfford)?2:1; ctx.strokeRect(bx,by,bw,bh);
      ctx.fillStyle=owned?'#00ff88':item.color; ctx.font='bold 14px Courier New'; ctx.textAlign='center';
      ctx.fillText(item.name,bx+bw/2,by+24);
      ctx.fillStyle='#aaa'; ctx.font='10px Courier New'; ctx.fillText(item.desc,bx+bw/2,by+48);
      if(owned){
        ctx.fillStyle='#00ff88'; ctx.font='bold 12px Courier New';
        ctx.fillText(slotIdx>=0?`✓ SLOT ${slotIdx+1}`:'✓ OWNED  (unplaced)',bx+bw/2,by+80);
        ctx.fillStyle=hov?'#ffcc44':'#886600'; ctx.font='10px Courier New'; ctx.fillText('Click to move slot',bx+bw/2,by+100);
      } else {
        ctx.fillStyle=canAfford?'#ffdd44':'#555'; ctx.font='bold 13px Courier New';
        ctx.fillText(`🪙 ${item.cost} coins`,bx+bw/2,by+80);
        ctx.fillStyle=canAfford?'#ffaa00':'#333'; ctx.font='10px Courier New';
        ctx.fillText(canAfford?'Click to buy':'Not enough coins',bx+bw/2,by+100);
      }
    });
    ctx.restore();
    ctx.fillStyle='#333'; ctx.font='10px Courier New'; ctx.textAlign='center';
    ctx.fillText('Scroll to see more  •  Weapons persist between games',450,595);
  } else if(tab===5){
    ctx.fillStyle='#44ccff'; ctx.font='bold 14px Courier New'; ctx.textAlign='center';
    ctx.fillText('INVENTORY',450,182);
    ctx.save(); ctx.beginPath(); ctx.rect(0,163,900,435); ctx.clip();
    ctx.fillStyle='#336688'; ctx.font='11px Courier New'; ctx.fillText(`🪙 ${shopCoins} coins`,450,200);
    ctx.fillStyle='#112233'; ctx.fillRect(30,210,840,66);
    ctx.strokeStyle='#224455'; ctx.lineWidth=1; ctx.strokeRect(30,210,840,66);
    ctx.fillStyle='#334455'; ctx.font='9px Courier New'; ctx.textAlign='left'; ctx.fillText('LOADOUT:',40,225);
    for(let i=0;i<5;i++){
      const bx=100+i*148,by=213,bw=138,bh=58;
      const curId=shopSlotWeapons[i],curItem=curId?SHOP_ITEMS.find(s=>s.id===curId):null,curDef=curItem?curItem.def:DEFAULT_WEAPONS[i];
      ctx.fillStyle='#0d1a22'; ctx.fillRect(bx,by,bw,bh);
      ctx.strokeStyle=curItem?curItem.color:'#334455'; ctx.lineWidth=1; ctx.strokeRect(bx,by,bw,bh);
      ctx.fillStyle='#556677'; ctx.font='8px Courier New'; ctx.textAlign='center'; ctx.fillText(`[${i+1}]`,bx+bw/2,by+12);
      ctx.fillStyle=curItem?curItem.color:'#aaa'; ctx.font='bold 9px Courier New'; ctx.fillText(curDef.name,bx+bw/2,by+26);
      ctx.fillStyle='#445566'; ctx.font='8px Courier New'; ctx.fillText(curItem?'shop weapon':'default',bx+bw/2,by+40);
    }
    const ownedItems=SHOP_ITEMS.filter(s=>shopPurchased[s.id]);
    if(ownedItems.length===0){
      ctx.fillStyle='#446655'; ctx.font='12px Courier New'; ctx.textAlign='center';
      ctx.fillText('No weapons purchased yet.',450,370);
      ctx.fillStyle='#334444'; ctx.font='10px Courier New';
      ctx.fillText('Visit the [ SHOP ] tab to buy weapons with coins earned in-game.',450,392);
    } else {
      ctx.fillStyle='#334455'; ctx.font='10px Courier New'; ctx.textAlign='left';
      ctx.fillText('YOUR WEAPONS — click to assign to a slot:',40,300);
      ownedItems.forEach((item,i)=>{
        const col=i%2,row=Math.floor(i/2);
        const bx=80+col*370,by=315+row*130-shopScrollY,bw=340,bh=115;
        if(by+bh<165||by>598) return;
        const slotIdx=shopSlotWeapons.indexOf(item.id);
        const hov=mouse.x>=bx&&mouse.x<=bx+bw&&mouse.y>=by&&mouse.y<=by+bh;
        ctx.fillStyle=hov?'#112233':'#0d1a22'; ctx.fillRect(bx,by,bw,bh);
        ctx.strokeStyle=hov?item.color:'#224455'; ctx.lineWidth=hov?2:1; ctx.strokeRect(bx,by,bw,bh);
        ctx.fillStyle=item.color; ctx.font='bold 13px Courier New'; ctx.textAlign='center'; ctx.fillText(item.name,bx+bw/2,by+22);
        ctx.fillStyle='#aaa'; ctx.font='9px Courier New'; ctx.fillText(item.desc,bx+bw/2,by+40);
        ctx.fillStyle=slotIdx>=0?'#00ff88':'#888'; ctx.font='bold 10px Courier New';
        ctx.fillText(slotIdx>=0?`Equipped in SLOT ${slotIdx+1}`:'Not equipped',bx+bw/2,by+62);
        ctx.fillStyle=hov?'#ffdd44':'#556600'; ctx.font='10px Courier New';
        ctx.fillText(slotIdx>=0?'Click to move to a different slot':'Click to equip in a slot',bx+bw/2,by+82);
        const ebx=bx+bw/2-50,eby=by+90,ebw=100,ebh=18;
        ctx.fillStyle=hov?'#223300':'#111a00'; ctx.fillRect(ebx,eby,ebw,ebh);
        ctx.strokeStyle=hov?'#88cc00':'#445500'; ctx.lineWidth=1; ctx.strokeRect(ebx,eby,ebw,ebh);
        ctx.fillStyle=hov?'#ccff44':'#778800'; ctx.font='bold 9px Courier New';
        ctx.fillText(slotIdx>=0?'MOVE SLOT':'EQUIP',bx+bw/2,eby+13);
      });
    }
    ctx.restore();
  } else if(tab===3){
    ctx.fillStyle='#00cc66'; ctx.font='bold 13px Courier New'; ctx.textAlign='center';
    ctx.fillText('SELECT GAMEMODE',450,185);
    const modes=[
      {id:'easy',     label:'EASY',          color:'#44ff88', desc:'150 HP  •  Enemies scale slower  •  More forgiving'},
      {id:'normal',   label:'NORMAL',         color:'#ffcc00', desc:'100 HP  •  Standard scaling  •  Recommended'},
      {id:'hard',     label:'HARD',           color:'#ff6600', desc:'70 HP  •  Enemies scale 60% faster  •  Brutal'},
      {id:'unlimited',label:'UNLIMITED WAVES',color:'#cc44ff', desc:'100 HP  •  Waves never end  •  How far can you go?'},
    ];
    modes.forEach((m,i)=>{
      const bx=150,by=220+i*82,bw=600,bh=66;
      const selected=game.mode===m.id,hov=mouse.x>=bx&&mouse.x<=bx+bw&&mouse.y>=by&&mouse.y<=by+bh;
      ctx.fillStyle=selected?`${m.color}22`:hov?'#1a2a1a':'#0d150d'; ctx.fillRect(bx,by,bw,bh);
      ctx.strokeStyle=selected?m.color:hov?'#336633':'#1a2a1a'; ctx.lineWidth=selected?2:1; ctx.strokeRect(bx,by,bw,bh);
      if(selected){ ctx.fillStyle=m.color; ctx.font='bold 10px Courier New'; ctx.textAlign='right'; ctx.fillText('SELECTED',bx+bw-10,by+16); }
      ctx.fillStyle=m.color; ctx.font='bold 17px Courier New'; ctx.textAlign='left'; ctx.fillText(m.label,bx+16,by+24);
      ctx.fillStyle='#668866'; ctx.font='11px Courier New'; ctx.fillText(m.desc,bx+16,by+46);
    });
    ctx.save();
    ctx.shadowColor='#00ff88'; ctx.shadowBlur=15; ctx.fillStyle='#00ff88';
    ctx.font='bold 13px Courier New'; ctx.textAlign='center';
    ctx.fillText('— PRESS SPACE OR ENTER TO DEPLOY —',450,570);
    ctx.restore();
  }
}

function drawTitle(){
  ctx.fillStyle='#000';
  ctx.fillRect(0,0,900,600);
  drawRain();
  for(let y=0;y<600;y+=4){ ctx.fillStyle='rgba(0,0,0,0.15)'; ctx.fillRect(0,y,900,2); }

  // Title
  ctx.save();
  ctx.shadowColor='#00ff44'; ctx.shadowBlur=40;
  ctx.fillStyle='#00ff44'; ctx.font='bold 52px Courier New'; ctx.textAlign='center';
  ctx.fillText('DEAD ZONE',450,80);
  ctx.shadowColor='#ff4400'; ctx.shadowBlur=20;
  ctx.fillStyle='#ff4400'; ctx.font='bold 28px Courier New';
  ctx.fillText('LAST SIGNAL',450,118);
  ctx.restore();

  // Tabs (6 tabs, 88px wide, 8px gap, stride=96, start=134)
  const tabColors=['#00ff88','#00ff88','#00ff88','#00ff88','#ffdd44','#44ccff'];
  const tabDimColors=['#00aa66','#00aa66','#00aa66','#00aa66','#ccaa00','#2299aa'];
  const tabs=['[ MAIN ]','[ TUTO ]','[ LEVELS ]','[ MODE ]','[ SHOP ]','[ INV ]'];
  tabs.forEach((t,i)=>{
    const active=titleTab===i;
    ctx.fillStyle=active?tabColors[i]:'#1a2a2a';
    ctx.fillRect(134+i*96,135,88,24);
    ctx.strokeStyle=active?tabColors[i]:'#224433'; ctx.lineWidth=1;
    ctx.strokeRect(134+i*96,135,88,24);
    ctx.fillStyle=active?'#000':tabDimColors[i];
    ctx.font='bold 9px Courier New'; ctx.textAlign='center';
    ctx.fillText(t,178+i*96,151);
  });
  ctx.fillStyle='#113322'; ctx.fillRect(0,159,900,1);

  // Animated tab content
  const _te=easeOut(Math.min(1,titleTabAnimT));
  ctx.save();
  ctx.beginPath(); ctx.rect(0,162,900,436); ctx.clip();
  if(titleTabAnimT<1){
    ctx.save();
    ctx.globalAlpha=1-_te;
    ctx.translate(-titleTabDir*70*_te,0);
    drawTitleContent(titleTabPrev);
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha=titleTabAnimT<1?_te:1;
  ctx.translate(titleTabDir*70*(1-_te),0);
  drawTitleContent(titleTab);
  ctx.restore();
  ctx.restore();



  // Slot picker overlay — renders on top of any tab when active
  if(pendingPlace!==null){
    ctx.fillStyle='rgba(0,0,0,0.92)';
    ctx.fillRect(0,160,900,440);
    ctx.fillStyle='#ffdd44'; ctx.font='bold 16px Courier New'; ctx.textAlign='center';
    ctx.fillText(`ASSIGN  "${pendingPlace.name}"  TO SLOT`,450,225);
    ctx.fillStyle='#556655'; ctx.font='11px Courier New';
    ctx.fillText('Click a slot below  •  Click anywhere else to cancel',450,248);
    for(let i=0;i<5;i++){
      const bx=175+i*110, by=270, bw=100, bh=90;
      const curId=shopSlotWeapons[i];
      const curItem=curId?SHOP_ITEMS.find(s=>s.id===curId):null;
      const curDef=curItem?curItem.def:DEFAULT_WEAPONS[i];
      const hov=mouse.x>=bx&&mouse.x<=bx+bw&&mouse.y>=by&&mouse.y<=by+bh;
      ctx.fillStyle=hov?'#1a2200':'#0d1100';
      ctx.fillRect(bx,by,bw,bh);
      ctx.strokeStyle=hov?'#ffdd44':'#334400';
      ctx.lineWidth=hov?2:1; ctx.strokeRect(bx,by,bw,bh);
      ctx.fillStyle='#556677'; ctx.font='9px Courier New'; ctx.textAlign='center';
      ctx.fillText(`SLOT ${i+1}`,bx+bw/2,by+14);
      ctx.fillStyle=curItem?curItem.color:'#999';
      ctx.font='bold 9px Courier New';
      const words=curDef.name.split(' ');
      let ln=['']; words.forEach(w=>{
        const tt=(ln[ln.length-1]+' '+w).trim();
        if(tt.length<=12) ln[ln.length-1]=tt; else ln.push(w);
      });
      ln.forEach((l,li)=>ctx.fillText(l,bx+bw/2,by+30+li*13));
      if(hov){
        ctx.fillStyle='#ffdd44'; ctx.font='bold 9px Courier New';
        ctx.fillText('▼ PLACE HERE',bx+bw/2,by+78);
      }
    }
  }

  ctx.textAlign='left';
}

let deadSlide=0;

function drawDead(){
  ctx.fillStyle='rgba(0,0,0,0.85)'; ctx.fillRect(0,0,900,600);
  drawRain();

  // "YOU DIED" slides down from top
  const t1=easeOut(Math.min(1,deadSlide*2));
  const titleY=220-(1-t1)*160;
  ctx.globalAlpha=t1;
  ctx.save();
  ctx.shadowColor='#ff0000'; ctx.shadowBlur=50;
  ctx.fillStyle='#ff2200'; ctx.font='bold 72px Courier New'; ctx.textAlign='center';
  ctx.fillText('YOU DIED',450,titleY);
  ctx.restore();

  // Subtitle slides up from below
  const t2=easeOut(Math.min(1,Math.max(0,(deadSlide-0.2)*2)));
  ctx.globalAlpha=t2;
  const subY=270+(1-t2)*80;
  ctx.fillStyle='#aa0000'; ctx.font='bold 20px Courier New'; ctx.textAlign='center';
  ctx.fillText('THE DEAD ZONE CLAIMS ANOTHER SOUL',450,subY);

  // Stats slide up
  const t3=easeOut(Math.min(1,Math.max(0,(deadSlide-0.4)*2)));
  ctx.globalAlpha=t3;
  const statsY=320+(1-t3)*80;
  ctx.fillStyle='#666'; ctx.font='14px Courier New';
  const waveStr=game.mode==='unlimited'?`WAVE ${game.wave} (UNLIMITED)`:`WAVE ${game.wave} / ${game.maxWaves}`;
  ctx.fillText(`${waveStr}   |   SCORE: ${game.score}`,450,statsY);

  // Prompt fades in last
  const t4=easeOut(Math.min(1,Math.max(0,(deadSlide-0.7)*2)));
  ctx.globalAlpha=t4;
  ctx.fillStyle='#444'; ctx.font='12px Courier New';
  ctx.fillText('PRESS SPACE TO TRY AGAIN',450,380);

  ctx.globalAlpha=1;
  ctx.textAlign='left';
}

function drawWin(){
  ctx.fillStyle='rgba(0,20,10,0.9)'; ctx.fillRect(0,0,900,600);
  ctx.save();
  ctx.shadowColor='#00ff88'; ctx.shadowBlur=60;
  ctx.fillStyle='#00ff88'; ctx.font='bold 60px Courier New'; ctx.textAlign='center';
  ctx.fillText('SIGNAL SENT',450,200);
  ctx.restore();
  ctx.fillStyle='#00cc66'; ctx.font='bold 22px Courier New'; ctx.textAlign='center';
  ctx.fillText('RESCUE INCOMING — ETA: 72 HOURS',450,255);
  ctx.fillStyle='#006633'; ctx.font='14px Courier New';
  ctx.fillText('REX-7 survived the outbreak on Titan-6.',450,310);
  ctx.fillText(`FINAL SCORE: ${game.score}   |   ALL 15 WAVES DEFEATED`,450,340);
  ctx.fillStyle='#333'; ctx.font='12px Courier New';
  ctx.fillText('PRESS SPACE TO PLAY AGAIN',450,410);
  ctx.textAlign='left';
}

// ─── GAME STATE ───────────────────────────────────────────────────────────────
const game={
  state:'title',
  wave:0, maxWaves:15, mode:'normal',
  zombiesLeft:0, zombiesTotal:0,
  waveActive:false,
  interWaveTimer:0,
  score:0,
  camera:{x:0,y:0},
};

let gameEnterT=1;

function startGame(fromWave=0){
  gameEnterT=0;
  const savedMode=game.mode;
  // Reset
  game.state='playing';
  game.mode=savedMode;
  game.wave=fromWave; game.score=0;
  game.waveActive=false;
  game.interWaveTimer=fromWave>0?0:3;
  zombies.length=0; bullets.length=0; particles.length=0; fires.length=0; pickups.length=0;
  player.x=18*TS+TS/2; player.y=22*TS+TS/2;
  player.maxHp={easy:150,normal:100,hard:70,unlimited:100}[game.mode]||100;
  game.maxWaves=game.mode==='unlimited'?9999:15;
  player.hp=player.maxHp; player.dead=false; player.invTime=0;
  player.weaponIdx=0;
  // Build weapons from slot assignments (shop items override defaults)
  for(let i=0;i<5;i++){
    const slotId=shopSlotWeapons[i];
    const shopItem=slotId?SHOP_ITEMS.find(s=>s.id===slotId):null;
    const def=shopItem?shopItem.def:DEFAULT_WEAPONS[i];
    Object.assign(player.weapons[i], def);
    player.weapons[i].timer=0;
    if(player.weapons[i].reloading!==undefined) player.weapons[i].reloading=false;
    if(player.weapons[i].reloadTimer!==undefined) player.weapons[i].reloadTimer=0;
  }
  player.meleeAnim=0;
  player.damageMult=1.0; player.armorPct=0; player.speed=175;
  stopMusic(); startMusic();
  // Reset gas tiles
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
    if(MAP[r][c]===FLOOR && ((r===11&&(c===8||c===10||c===24))||(r===12&&(c===8||c===10||c===24)))){
      MAP[r][c]=GAS;
    }
  }
  game.camera.x=clamp(player.x-450,0,COLS*TS-900);
  game.camera.y=clamp(player.y-300,0,ROWS*TS-600);
  // Scatter fuel canisters around the map at start
  const fuelDef=PICKUP_DEFS.find(d=>d.type==='fuel');
  const fuelSpots=[[4,4],[4,31],[19,4],[19,31],[10,18],[15,8]];
  fuelSpots.forEach(([r,c])=>{
    if(MAP[r]&&MAP[r][c]===FLOOR)
      pickups.push({x:c*TS+TS/2,y:r*TS+TS/2,...fuelDef,dead:false,bob:Math.random()*Math.PI*2});
  });
}

// ─── MAIN LOOP ────────────────────────────────────────────────────────────────
let lastTime=0;
function loop(ts){
  const dt=Math.min((ts-lastTime)/1000,0.05);
  lastTime=ts;

  // Clear
  ctx.fillStyle='#000'; ctx.fillRect(0,0,900,600);

  if(game.state==='title'){
    updateRain(dt);
    if(titleTabAnimT<1) titleTabAnimT=Math.min(1,titleTabAnimT+dt*7);
    drawTitle();
  } else if(game.state==='powerup'){
    powerupSlide=Math.min(1,powerupSlide+dt*3);
    drawPowerup();
  } else if(game.state==='paused'){
    drawPause();
  } else if(game.state==='dead'){
    updateRain(dt);
    deadSlide=Math.min(1,deadSlide+dt*1.8);
    drawDead();
    if(deadSlide>=1&&(keys['Space']||keys['Enter'])) startGame();
  } else if(game.state==='win'){
    updateRain(dt);
    drawWin();
    if(keys['Space']||keys['Enter']) startGame();
  } else {
    // PLAYING
    if(gameEnterT<1) gameEnterT=Math.min(1,gameEnterT+dt*2.5);
    updateRain(dt);
    updateFlicker(dt);

    // Wave progression
    if(!game.waveActive){
      game.interWaveTimer-=dt;
      if(game.interWaveTimer<=0){
        if(game.wave<game.maxWaves){
          startWave(game.wave+1);
        }
      }
      if(keys['Space'] && game.wave<game.maxWaves && game.interWaveTimer>0){
        game.interWaveTimer=0;
      }
    } else {
      if(game.zombiesLeft===0 && zombies.length===0){
        game.waveActive=false;
        game.interWaveTimer=5;
        if(game.wave>=game.maxWaves) game.interWaveTimer=999;
        if(game.wave>0){ rollPowerups(); game.state='powerup'; powerupSlide=0; }
      }
    }

    // Updates
    updatePlayer(dt);
    updateZombies(dt);
    updateBullets(dt);
    updateFires(dt);
    updatePickups(dt);
    updateParticles(dt);
    updateCamera();

    const cam=game.camera;
    const _ge=easeOut(gameEnterT);
    ctx.save();
    ctx.translate(0, (1-_ge)*40);

    // Draw world
    drawMap(cam);
    drawFires(cam);
    drawPickups(cam);
    drawParticles(cam);
    drawBullets(cam);
    drawZombies(cam);
    if(!player.dead) drawPlayer(cam);

    // Lighting overlay
    drawLighting(cam);

    // Rain on top
    drawRain();

    // HUD
    drawHUD();

    ctx.restore();

    // Fade-in overlay
    if(gameEnterT<1){
      ctx.fillStyle=`rgba(0,0,0,${1-_ge})`;
      ctx.fillRect(0,0,900,600);
    }

    // Check game over
    if(player.dead || player.hp<=0){
      player.dead=true;
      game.state='dead'; deadSlide=0; stopMusic();
    }

    // Scanlines
    for(let y=0;y<600;y+=3){
      ctx.fillStyle='rgba(0,0,0,0.05)'; ctx.fillRect(0,y,900,1);
    }
  }

  requestAnimationFrame(loop);
}

initAuth();
requestAnimationFrame(loop);
