// Acvariul meu / My Aquarium — logica jocului / game logic.
// Autor / Author: Hunys with Claude AI. Licență / License: MIT
'use strict';
const $ = id => document.getElementById(id);
const KEY = 'acvariu-v1', HOUR = 3600e3;

/* ---------- texte / strings ---------- */
const T = {
ro: {app:'Acvariul meu', day:'Ziua', fish:'pești', feed:'Hrănește', care:'Îngrijire', shop:'Magazin', fishes:'Peștii', temp:'Temp.', ph:'pH', no3:'Nitrați', filter:'Filtru', water:'Apă',
 good:'Bun', weak:'Slab', close:'Închide', buy:'Cumpără', sell:'Vinde', save:'Salvează', med:'Medicament', owned:'Pus în acvariu', remove:'Scoate', put:'Pune',
 wc:'Schimbă 25% din apă', wcd:'Scade nitrații și mizeria', glass:'Curăță geamul', glassd:'Șterge algele cu degetul', glassOn:'Freacă algele cu degetul', done:'Gata',
 fc:'Spală filtrul', fcd:'Filtrul curat ține apa limpede', heat:'Încălzitor', heatd:'Ideal: 24–26 °C', light:'Lumina', on:'aprinsă', off:'stinsă', lightd:'Stinsă: peștii dorm, algele cresc mai încet',
 hunger:'Sătul', health:'Sănătate', happy:'Fericire', sick:'bolnav', age:'Vârsta', days:'zile', size:'Mărime', coins:'monede', nomoney:'Nu ai destule monede', full:'Acvariul e plin',
 tasks:'Sarcinile de azi', t1:'Hrănește un pește flămând', t2:'Schimbă apa sau curăță geamul', t3:'Mângâie un pește (atinge-l)', allDone:'Toate sarcinile de azi sunt gata', bonus:'Sarcini gata! +30 monede',
 journal:'Jurnal', hHungry:'Peștii sunt flămânzi', hSick:'Un pește e bolnav: dă-i medicament', hDirty:'Apa e murdară: schimbă 25%', hAlgae:'Sunt alge pe geam', hFilter:'Filtrul trebuie spălat', hCold:'Apa e prea rece', hHot:'Apa e prea caldă', hOk:'Toți sunt bine',
 jBuy:'a venit în acvariu', jSell:'a plecat la alt acvariu', jWc:'Ai schimbat apa', jGlass:'Geamul e curat', jFilter:'Ai spălat filtrul', jMed:'a primit medicament', fed:'Nu le e foame. Mâncarea în plus murdărește apa.', healthy:'E sănătos', wait:'Apa a fost schimbată de curând', clean:'Filtrul e deja curat',
 decor:'Decor', newfish:'Pești', confirm:'Apasă din nou ca să vinzi', last:'Nu poți vinde ultimul pește', soundless:'',
 sp:{gold:'Caras auriu',neon:'Neon',angel:'Scalar',betta:'Betta',guppy:'Guppy',harl:'Rasbora'},
 dc:{plant_green:'Plantă verde',plant_red:'Plantă roșie',plant_tall:'Iarbă înaltă',rocks:'Pietre',castle:'Castel',chest:'Cufăr',air:'Pompă de aer'}},
en: {app:'My Aquarium', day:'Day', fish:'fish', feed:'Feed', care:'Care', shop:'Shop', fishes:'Fish', temp:'Temp.', ph:'pH', no3:'Nitrates', filter:'Filter', water:'Water',
 good:'Good', weak:'Low', close:'Close', buy:'Buy', sell:'Sell', save:'Save', med:'Medicine', owned:'In the tank', remove:'Remove', put:'Add',
 wc:'Change 25% of the water', wcd:'Lowers nitrates and dirt', glass:'Clean the glass', glassd:'Wipe the algae with your finger', glassOn:'Scrub the algae with your finger', done:'Done',
 fc:'Rinse the filter', fcd:'A clean filter keeps water clear', heat:'Heater', heatd:'Ideal: 24–26 °C', light:'Light', on:'on', off:'off', lightd:'Off: fish sleep, algae grow slower',
 hunger:'Fed', health:'Health', happy:'Happiness', sick:'sick', age:'Age', days:'days', size:'Size', coins:'coins', nomoney:'Not enough coins', full:'The tank is full',
 tasks:"Today's tasks", t1:'Feed a hungry fish', t2:'Change water or clean the glass', t3:'Pet a fish (tap it)', allDone:"All of today's tasks are done", bonus:'Tasks done! +30 coins',
 journal:'Journal', hHungry:'The fish are hungry', hSick:'A fish is sick: give it medicine', hDirty:'Dirty water: change 25%', hAlgae:'There are algae on the glass', hFilter:'The filter needs rinsing', hCold:'The water is too cold', hHot:'The water is too warm', hOk:'Everyone is fine',
 jBuy:'joined the tank', jSell:'moved to another tank', jWc:'You changed the water', jGlass:'The glass is clean', jFilter:'You rinsed the filter', jMed:'got medicine', fed:"They're not hungry. Extra food dirties the water.", healthy:'Already healthy', wait:'The water was changed recently', clean:'The filter is already clean',
 decor:'Decor', newfish:'Fish', confirm:'Tap again to sell', last:"You can't sell your last fish", soundless:'',
 sp:{gold:'Goldfish',neon:'Neon tetra',angel:'Angelfish',betta:'Betta',guppy:'Guppy',harl:'Rasbora'},
 dc:{plant_green:'Green plant',plant_red:'Red plant',plant_tall:'Tall grass',rocks:'Rocks',castle:'Castle',chest:'Chest',air:'Air pump'}}
};
const SPECIES = {gold:{price:40,w:142,speed:22}, neon:{price:15,w:76,speed:34}, angel:{price:80,w:150,speed:18}, betta:{price:70,w:140,speed:16}, guppy:{price:30,w:100,speed:28}, harl:{price:20,w:82,speed:32}};
const DECOR = {plant_green:{price:30,x:.1,w:92}, plant_red:{price:35,x:.84,w:92}, plant_tall:{price:30,x:.94,w:80}, rocks:{price:25,x:.34,w:130}, castle:{price:120,x:.68,w:124}, chest:{price:90,x:.47,w:66}, air:{price:60,x:.22,w:0}};
const NAMES = ['Bubu','Pufi','Nemo','Coco','Fifi','Tudi','Mimi','Zuzu','Rico','Lulu','Pepe','Kiki','Bibi','Toto','Nina','Aris','Momo','Sisi','Dodo','Fulger'];
const MAXFISH = 14;

/* ---------- stare / state ---------- */
const rnd = (a,b) => a + Math.random()*(b-a);
const clamp = (v,a=0,b=100) => Math.max(a, Math.min(b, v));
function newFish(sp, name) { return {id:Date.now()+Math.random(), sp, name:name||NAMES[Math.floor(rnd(0,NAMES.length))], hunger:45, health:100, born:Date.now(), grow:0}; }
function fresh() {
  return {v:1, lang:(navigator.language||'ro').startsWith('ro')?'ro':'en', coins:100, born:Date.now(), last:Date.now(), dirt:12, no3:10, temp:25, target:25, filter:90, light:true, wcAt:0,
    algae:[], owned:['rocks','plant_green'], placed:['rocks','plant_green'], journal:[], task:{d:'',a:false,b:false,c:false,paid:false},
    fish:[newFish('gold','Bubu'), newFish('neon','Pufi'), newFish('neon','Coco'), newFish('neon','Mimi')]};
}
let S;
try { const o = JSON.parse(localStorage.getItem(KEY)); S = o && o.v === 1 && Array.isArray(o.fish) ? o : fresh(); } catch (e) { S = fresh(); }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const L = () => T[S.lang];
function log(who, key) { S.journal.unshift({t:Date.now(), who, key}); S.journal.length = Math.min(S.journal.length, 30); }
const happy = f => Math.round(clamp(f.health*.45 + (100-f.hunger)*.3 + (100-S.dirt)*.25 - (S.temp<23||S.temp>27?20:0) - S.algae.length*.3 + Math.min(S.placed.length,5)*2));

// timpul trece și când aplicația e închisă (maximum 48 h) / time also passes while the app is closed (48 h at most)
function simulate(hours) {
  let left = Math.min(hours, 48);
  while (left > 0) {
    const h = Math.min(left, .25); left -= h;
    const n = S.fish.length;
    S.temp += (S.target - S.temp) * Math.min(1, h*1.5);
    S.filter = clamp(S.filter - h*.7);
    S.dirt = clamp(S.dirt + h*n*.11*(S.filter > 35 ? .6 : 1.8));
    S.no3 = clamp(S.no3 + h*n*.09);
    if (Math.random() < h*(S.light ? .9 : .25) && S.algae.length < 60) S.algae.push({x:rnd(.02,.98), y:rnd(.1,.8), r:rnd(10,26)});
    for (const f of S.fish) {
      f.hunger = clamp(f.hunger + h*5.5);
      let d = 0;
      if (f.hunger > 85) d += 2;
      if (S.dirt > 65) d += 2;
      if (S.no3 > 60) d += 1;
      if (S.temp < 22 || S.temp > 28) d += 2.5;
      // peștii nu mor, doar slăbesc / fish never die, they only get weak
      f.health = clamp(d ? f.health - d*h : f.health + h*1.5, 5, 100);
      if (!d && f.hunger < 70) { f.grow = Math.min(1, f.grow + h/72); S.coins += h*.25; }
    }
  }
}
function tick() {
  const now = Date.now();
  if (now > S.last) simulate((now - S.last)/HOUR);
  S.last = now;
  const d = new Date().toDateString();
  if (S.task.d !== d) S.task = {d, a:false, b:false, c:false, paid:false};
}
function task(k) {
  S.task[k] = true;
  if (S.task.a && S.task.b && S.task.c && !S.task.paid) { S.task.paid = true; S.coins += 30; toast(L().bonus); }
}

/* ---------- desen / drawing ---------- */
const cv = $('c'), g = cv.getContext('2d');
let W = 390, H = 780, K = 1;
function resize() {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = innerWidth*d; cv.height = innerHeight*d;
  W = 390; K = cv.width/W; H = cv.height/K;
}
addEventListener('resize', resize); resize();
const IMG = {};
for (const n of [...Object.keys(SPECIES), ...Object.keys(DECOR).filter(k => k !== 'air'), 'gravel']) { IMG[n] = new Image(); IMG[n].src = n + '.png'; }
const ready = n => IMG[n] && IMG[n].complete && IMG[n].naturalWidth;
const floor = () => H - 225;           // nisipul, deasupra butoanelor / gravel, above the buttons
const swim = () => ({x0:30, x1:W-30, y0:100, y1:floor() - 10});
const live = new Map();                // poziții / positions
let food = [], bubbles = [], hearts = [], scrub = false, clock = 0;

function body(f) {
  let b = live.get(f.id);
  if (!b) { const s = swim(); b = {x:rnd(s.x0,s.x1), y:rnd(s.y0,s.y1), tx:rnd(s.x0,s.x1), ty:rnd(s.y0,s.y1), vx:0, vy:0, dir:Math.random()<.5?1:-1, ph:rnd(0,6), dash:0}; live.set(f.id, b); }
  return b;
}
const fishWidth = f => SPECIES[f.sp].w * (.72 + .28*f.grow);

function update(dt) {
  clock += dt;
  const s = swim();
  for (const f of S.fish) {
    const b = body(f);
    let speed = SPECIES[f.sp].speed * (S.light ? 1 : .35) * (f.health < 50 ? .5 : 1);
    let target = null;
    if (f.hunger > 8) {
      let best = 1e9;
      for (const p of food) { const d = Math.hypot(p.x-b.x, p.y-b.y); if (d < best) { best = d; target = p; } }
    }
    if (target) { b.tx = target.x; b.ty = target.y; speed *= 3; }
    else if (Math.hypot(b.tx-b.x, b.ty-b.y) < 14 || Math.random() < dt*.08) { b.tx = rnd(s.x0,s.x1); b.ty = rnd(f.sp==='harl'||f.sp==='neon'?s.y0+60:s.y0, s.y1); }
    if (b.dash > 0) { b.dash -= dt; speed *= 4; }
    const dx = b.tx-b.x, dy = b.ty-b.y, d = Math.hypot(dx,dy) || 1;
    b.vx += (dx/d*speed - b.vx)*Math.min(1, dt*2);
    b.vy += (dy/d*speed*.6 - b.vy)*Math.min(1, dt*2);
    b.x = clamp(b.x + b.vx*dt, s.x0, s.x1); b.y = clamp(b.y + b.vy*dt, s.y0, s.y1);
    if (Math.abs(b.vx) > 4) b.dir = b.vx > 0 ? -1 : 1;   // imaginile privesc spre stânga / sprites face left
    b.ph += dt*(3 + speed*.08);
    if (target && Math.hypot(target.x-(b.x - b.dir*fishWidth(f)*.45), target.y-b.y) < 18) {
      food.splice(food.indexOf(target), 1);
      if (f.hunger > 35) { S.coins += 2; task('a'); }
      f.hunger = clamp(f.hunger - 16);
    }
  }
  for (let i = food.length-1; i >= 0; i--) {
    const p = food[i];
    p.age += dt;
    if (p.y < floor()+14) { p.y += 24*dt; p.x += Math.sin(p.age*3 + p.o)*10*dt; }
    if (p.age > 24) { food.splice(i,1); S.dirt = clamp(S.dirt + 1.2); }
  }
  if (S.placed.includes('air') && Math.random() < dt*9) bubbles.push({x:W*DECOR.air.x + rnd(-6,6), y:floor()+20, r:rnd(1.5,5)});
  if (Math.random() < dt*1.2) bubbles.push({x:W*.93 + rnd(-6,6), y:floor(), r:rnd(1,3.5)});
  bubbles = bubbles.filter(b => (b.y -= (30+b.r*8)*dt) > 70);
  hearts = hearts.filter(h => (h.t += dt) < 1.2);
}

function decor(k) {
  if (!ready(k)) return;
  const d = DECOR[k], im = IMG[k], w = d.w, h = w*im.naturalHeight/im.naturalWidth, x = W*d.x, base = floor() + (k.startsWith('plant') ? 24 : 34);
  if (k.startsWith('plant')) {                       // plantele se leagănă / plants sway
    g.save(); g.translate(x, base); g.transform(1, 0, Math.sin(clock*1.1 + d.x*9)*.05, 1, 0, 0); g.drawImage(im, -w/2, -h, w, h); g.restore();
  } else g.drawImage(im, x-w/2, base-h, w, h);
}

function drawFish(f) {
  if (!ready(f.sp)) return;
  const b = body(f), im = IMG[f.sp], w = fishWidth(f), h = w*im.naturalHeight/im.naturalWidth, N = 14;
  g.save();
  g.translate(b.x, b.y);
  g.scale(b.dir, 1);
  g.rotate(clamp(-b.vy*b.dir*b.dir/160, -.25, .25));
  if (f.health < 50) g.globalAlpha = .82;
  for (let i = 0; i < N; i++) {                      // coada unduiește / the tail waves
    const u = i/N, off = Math.sin(b.ph - u*3.2) * u*u * h*.07;
    g.drawImage(im, u*im.naturalWidth, 0, im.naturalWidth/N, im.naturalHeight, -w/2 + u*w, -h/2 + off, w/N + .6, h);
  }
  if (f.health < 50) { g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(-w*.22 + (i*37%50)/100*w, -h*.1 + (i*23%20)/100*h, 1.6, 0, 7); g.fill(); } }
  g.restore();
}

function draw() {
  g.setTransform(K,0,0,K,0,0);
  let gr = g.createLinearGradient(0,0,0,H);
  if (S.light) { gr.addColorStop(0,'#8cd7d7'); gr.addColorStop(.45,'#388c96'); gr.addColorStop(1,'#124648'); }
  else { gr.addColorStop(0,'#16324f'); gr.addColorStop(.5,'#0c2238'); gr.addColorStop(1,'#061420'); }
  g.fillStyle = gr; g.fillRect(0,0,W,H);
  if (S.light) {
    for (const [x,w,p] of [[50,26,0],[150,14,2],[250,38,4],[350,20,1]]) {
      const s = Math.sin(clock*.4+p)*14;
      gr = g.createLinearGradient(0,0,0,H*.8); gr.addColorStop(0,'rgba(230,255,225,.22)'); gr.addColorStop(1,'rgba(230,255,225,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x+s,0); g.lineTo(x+w+s,0); g.lineTo(x+w-90+s*2,H*.8); g.lineTo(x-110+s*2,H*.8); g.fill();
    }
  }
  if (ready('gravel')) g.drawImage(IMG.gravel, 0, floor()-6, W, Math.max(H-floor()+6, W*IMG.gravel.naturalHeight/IMG.gravel.naturalWidth));
  for (const k of ['plant_tall','castle','plant_red','rocks','chest']) if (S.placed.includes(k)) decor(k);
  for (const f of S.fish) drawFish(f);
  if (S.placed.includes('plant_green')) decor('plant_green');
  if (S.placed.includes('air')) { g.fillStyle = '#26343c'; g.beginPath(); g.ellipse(W*DECOR.air.x, floor()+26, 18, 7, 0, 0, 7); g.fill(); }
  for (const p of food) { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, 4, 2.6, p.o, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(230,250,255,.65)'; g.lineWidth = 1;
  for (const b of bubbles) { g.beginPath(); g.arc(b.x + Math.sin(b.y/20)*3, b.y, b.r, 0, 7); g.stroke(); }
  g.fillStyle = `rgba(120,95,30,${S.dirt/230})`; g.fillRect(0,0,W,H);
  for (let i = 0; i < S.dirt/2; i++) { g.fillStyle = 'rgba(190,170,110,.6)'; g.fillRect((i*97 + clock*3)%W, (i*173 + Math.sin(clock+i)*8 + 90)%floor(), 2, 2); }
  for (const a of S.algae) {
    gr = g.createRadialGradient(a.x*W, a.y*H, 1, a.x*W, a.y*H, a.r);
    gr.addColorStop(0,'rgba(74,120,28,.75)'); gr.addColorStop(1,'rgba(74,120,28,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(a.x*W, a.y*H, a.r, 0, 7); g.fill();
  }
  g.fillStyle = '#ff6f8b'; g.font = '22px system-ui';
  for (const h of hearts) { g.globalAlpha = 1-h.t/1.2; g.fillText('♥', h.x-7, h.y - h.t*40); }
  g.globalAlpha = 1;
}

/* ---------- interfață / interface ---------- */
let sheet = null, selected = null, sellArm = 0, toastTimer;
function toast(m) { const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.style.display = 'none', 2400); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bar = v => `<div class="bar"><i style="width:${Math.round(v)}%;background:${v<35?'#ff8a70':v<65?'#ffc14d':'#6fe0a0'}"></i></div>`;
const ph = () => (7.4 - S.no3/90).toFixed(1).replace('.', S.lang === 'ro' ? ',' : '.');

function hint() {
  const l = L();
  if (S.fish.some(f => f.health < 50)) return l.hSick;
  if (S.temp < 22.5) return l.hCold;
  if (S.temp > 27.5) return l.hHot;
  if (S.fish.some(f => f.hunger > 65)) return l.hHungry;
  if (S.dirt > 50 || S.no3 > 45) return l.hDirty;
  if (S.filter < 35) return l.hFilter;
  if (S.algae.length > 15) return l.hAlgae;
  return l.hOk;
}
function hud() {
  const l = L(), days = Math.floor((Date.now()-S.born)/864e5)+1;
  document.documentElement.lang = S.lang;
  $('title').innerHTML = `<b>${l.app}</b><span>${l.day} ${days} · ${S.fish.length} ${l.fish}</span>`;
  $('coins').textContent = '● ' + Math.floor(S.coins);
  $('lang').textContent = S.lang === 'ro' ? 'RO | en' : 'ro | EN';
  const st = (n,v,bad) => `<div class="glass${bad?' bad':''}">${n}<b>${v}</b></div>`;
  $('stats').innerHTML = st(l.temp, Math.round(S.temp)+' °C', S.temp<22.5||S.temp>27.5) + st(l.ph, ph(), false) + st(l.no3, Math.round(S.no3), S.no3>45)
    + st(l.water, Math.round(100-S.dirt)+'%', S.dirt>50) + st(l.filter, S.filter>35?l.good:l.weak, S.filter<=35);
  const t = S.task, n = [t.a,t.b,t.c].filter(Boolean).length;
  $('hint').innerHTML = scrub ? `<span>${l.glassOn}</span><strong id="stop">${l.done} ✓</strong>` : `<span>${hint()}</span><strong>${n}/3 ✓</strong>`;
  $('feed').textContent = l.feed; $('care').textContent = l.care; $('shop').textContent = l.shop; $('fishb').textContent = l.fishes;
}
function row(title, desc, btn, act, extra) { return `<div class="row">${extra||''}<div class="t"><b>${title}</b>${desc}</div>${btn?`<button data-a="${act}">${btn}</button>`:''}</div>`; }
function render() {
  const el = $('sheet');
  hud();
  if (!sheet) { el.style.display = 'none'; return; }
  const l = L(), top = el.scrollTop;
  const head = t => `<h2>${t}<button data-a="close">${l.close}</button></h2>`;
  let h = '';
  if (sheet === 'care') {
    h = head(l.care) + row(l.wc, l.wcd, '💧', 'wc') + row(l.glass, l.glassd, '🧽', 'glass') + row(l.fc, l.fcd + bar(S.filter), '🔧', 'filter')
      + `<div class="row"><div class="t"><b>${l.heat}: ${S.target} °C</b>${l.heatd}</div><button data-a="cold">−</button><button data-a="warm">+</button></div>`
      + row(`${l.light}: ${S.light?l.on:l.off}`, l.lightd, S.light?'🌙':'☀️', 'light');
  } else if (sheet === 'shop') {
    h = head(l.shop) + `<h3>${l.newfish}</h3>` + Object.entries(SPECIES).map(([k,s]) => row(l.sp[k], `● ${s.price} ${l.coins}`, l.buy, 'buy:'+k, `<img src="${k}.png" alt="">`)).join('')
      + `<h3>${l.decor}</h3>` + Object.entries(DECOR).map(([k,d]) => {
        const own = S.owned.includes(k), on = S.placed.includes(k);
        return row(l.dc[k], own ? (on?l.owned:'') : `● ${d.price} ${l.coins}`, own ? (on?l.remove:l.put) : l.buy, 'decor:'+k, k==='air' ? '<img alt="">' : `<img src="${k}.png" alt="">`);
      }).join('');
  } else if (sheet === 'fish') {
    const t = S.task;
    h = head(l.fishes) + S.fish.map((f,i) => row(esc(f.name), `${l.sp[f.sp]}${f.health<50?' · '+l.sick:''}${bar(happy(f))}`, '›', 'open:'+i, `<img src="${f.sp}.png" alt="">`)).join('')
      + `<h3>${l.tasks}</h3>` + [['a',l.t1],['b',l.t2],['c',l.t3]].map(([k,n]) => `<div class="row"><div class="t">${t[k]?'✅':'⬜'} ${n}</div></div>`).join('')
      + `<h3>${l.journal}</h3>` + S.journal.map(j => `<div class="row"><div class="t">${new Date(j.t).toLocaleDateString(S.lang)} · ${j.who?esc(j.who)+' ':''}${l[j.key]}</div></div>`).join('');
  } else if (sheet === 'one') {
    const f = S.fish.find(x => x.id === selected);
    if (!f) { sheet = null; return render(); }
    h = head(esc(f.name)) + `<div class="row"><img src="${f.sp}.png" alt=""><div class="t"><b>${l.sp[f.sp]}</b>${l.age}: ${Math.floor((Date.now()-f.born)/864e5)} ${l.days} · ${l.size}: ${Math.round(72+28*f.grow)}%</div></div>`
      + `<div class="row"><div class="t">${l.hunger}${bar(100-f.hunger)}${l.health}${bar(f.health)}${l.happy}${bar(happy(f))}</div></div>`
      + `<div class="row"><input id="nm" maxlength="14" value="${esc(f.name)}"><button data-a="name">${l.save}</button></div>`
      + `<div class="row"><button data-a="med">${l.med} · ● 15</button><button data-a="sell">${l.sell} · ● ${Math.round(SPECIES[f.sp].price/2)}</button></div>`;
  }
  el.innerHTML = h; el.style.display = 'block'; el.scrollTop = top;
}
function open_(s) { sheet = s; sellArm = 0; scrub = false; $('sheet').scrollTop = 0; render(); }
function spend(n) { if (S.coins < n) { toast(L().nomoney); return false; } S.coins -= n; return true; }

function act(a) {
  const l = L(), [k,arg] = a.split(':'), f = S.fish.find(x => x.id === selected);
  if (k === 'close') sheet = null;
  else if (k === 'wc') {
    if (Date.now() - S.wcAt < 2*HOUR && S.dirt < 30) toast(l.wait);
    else { if (S.dirt > 30 || S.no3 > 25) S.coins += 8; S.wcAt = Date.now(); S.dirt = clamp(S.dirt*.45); S.no3 = clamp(S.no3*.75); task('b'); log('', 'jWc'); sheet = null; }
  } else if (k === 'glass') { scrub = true; sheet = null; }
  else if (k === 'filter') { if (S.filter > 80) toast(l.clean); else { S.coins += 8; S.filter = 100; log('', 'jFilter'); } }
  else if (k === 'cold') S.target = Math.max(20, S.target-1);
  else if (k === 'warm') S.target = Math.min(30, S.target+1);
  else if (k === 'light') S.light = !S.light;
  else if (k === 'buy') {
    if (S.fish.length >= MAXFISH) toast(l.full);
    else if (spend(SPECIES[arg].price)) { const n = newFish(arg); S.fish.push(n); log(n.name, 'jBuy'); sheet = null; }
  } else if (k === 'decor') {
    if (!S.owned.includes(arg)) { if (spend(DECOR[arg].price)) { S.owned.push(arg); S.placed.push(arg); } }
    else if (S.placed.includes(arg)) S.placed = S.placed.filter(x => x !== arg);
    else S.placed.push(arg);
  } else if (k === 'open') { selected = S.fish[+arg].id; return open_('one'); }
  else if (k === 'name' && f) { const v = $('nm').value.trim(); if (v) f.name = v.slice(0,14); $('nm').blur(); }
  else if (k === 'med' && f) { if (f.health > 80) toast(l.healthy); else if (spend(15)) { f.health = clamp(f.health+50); log(f.name, 'jMed'); } }
  else if (k === 'sell' && f) {
    if (S.fish.length < 2) toast(l.last);
    else if (Date.now() - sellArm > 3000) { sellArm = Date.now(); toast(l.confirm); }
    else { S.coins += Math.round(SPECIES[f.sp].price/2); S.fish = S.fish.filter(x => x !== f); live.delete(f.id); log(f.name, 'jSell'); sheet = null; }
  }
  persist(); render();
}
$('sheet').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) act(b.dataset.a); });
$('lang').onclick = () => { S.lang = S.lang === 'ro' ? 'en' : 'ro'; persist(); render(); };
$('care').onclick = () => open_('care'); $('shop').onclick = () => open_('shop'); $('fishb').onclick = () => open_('fish');
$('hint').onclick = () => { if (scrub) { scrub = false; hud(); } };
$('feed').onclick = () => {
  sheet = null; scrub = false;
  if (S.fish.every(f => f.hunger < 12)) toast(L().fed);
  const x = rnd(70, W-70);
  if (food.length < 40) for (let i = 0; i < 6; i++) food.push({x:x+rnd(-40,40), y:rnd(84,104), o:rnd(0,6), age:0, c:['#d9822b','#b5452a','#caa23a','#6f8f34'][i%4]});
  render();
};

function wipe(x, y) {
  const before = S.algae.length;
  S.algae = S.algae.filter(a => Math.hypot(a.x*W-x, a.y*H-y) > a.r + 22);
  if (before && !S.algae.length) { scrub = false; S.coins += 8; task('b'); log('', 'jGlass'); toast(L().jGlass); persist(); hud(); }
  else if (before > S.algae.length) task('b');
}
const pos = e => ({x:e.clientX*(W/innerWidth), y:e.clientY*(H/innerHeight)});
cv.addEventListener('pointerdown', e => {
  const p = pos(e);
  if (scrub) return wipe(p.x, p.y);
  if (sheet) { sheet = null; return render(); }
  for (let i = S.fish.length-1; i >= 0; i--) {
    const f = S.fish[i], b = body(f);
    if (Math.hypot(b.x-p.x, b.y-p.y) < Math.max(28, fishWidth(f)*.45)) {
      hearts.push({x:b.x, y:b.y-24, t:0}); task('c'); selected = f.id; persist(); return open_('one');
    }
  }
  // ciocănit în geam: peștii se sperie puțin / tapping the glass: nearby fish dart away
  for (const f of S.fish) { const b = body(f); if (Math.hypot(b.x-p.x, b.y-p.y) < 110) { b.tx = clamp(b.x + (b.x-p.x)*2, 30, W-30); b.ty = clamp(b.y + (b.y-p.y)*2, 100, floor()); b.dash = .6; } }
});
cv.addEventListener('pointermove', e => { if (scrub && e.buttons) { const p = pos(e); wipe(p.x, p.y); } });

// butonul „înapoi” din Android / Android back button
window.back = () => { if (sheet === 'one') { open_('fish'); return true; } if (sheet || scrub) { sheet = null; scrub = false; render(); return true; } return false; };
document.addEventListener('visibilitychange', () => { tick(); persist(); if (!document.hidden) render(); });

tick(); render(); persist();
let prev = performance.now();
(function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now-prev)/1000)); prev = now;
  update(dt); draw(); requestAnimationFrame(loop);
})(prev);
setInterval(() => { tick(); persist(); hud(); }, 1500);
window.game = {get S() { return S; }, render, simulate, body};
