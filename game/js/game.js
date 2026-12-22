/* LÕI GAME: chỉ số, chiến đấu, AI, rơi đồ, nhiệm vụ, lưu trữ. */
let P = null;          // dữ liệu lưu của nhân vật
let P1 = null;         // trạng thái đang chơi
let foes = [], shots = [], drops = [], timers = [], texts = [], pet = null, epoch = 0;
let tower = null, roamT = 120, slowT = 0;
const keys = {}, stick = { x: 0, y: 0 };

/* ---------- Lưu ---------- */
const SKEY = 'thattinh.save.';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { } } };
function newSave(race, name, slot) {
  return { v: 1, slot, race, name, sm: 0, tn: 0, gold: 200, gem: 5, st: { hp: 0, ki: 0, dmg: 0 }, sk: [1, 0, 0, 0, 0], eq: {}, bag: [], it: { hat: 5, da: 0, no: 0, tri: 0 }, stars: [0, 0, 0, 0, 0, 0, 0], q: 0, qp: 0, pet: null, skin: null, skins: [], map: RACES[race].home + '0', buff: { no: 0, tri: 0 }, tower: 0, hatT: Date.now(), kills: 0, bosses: 0, wishes: 0, side: null, sides: 0, uid: 1, auto: false, time: 0, mount: null, mounts: [], ach: {}, day: '', dayN: 0, champ: 0, dodges: 0, xday: '', re: 0, elites: 0 };
}
function fixSave(s) { if (!s || !RACES[s.race]) return null; const d = newSave(s.race, s.name, s.slot); for (const k in d) if (s[k] === undefined) s[k] = d[k]; if (!MAPS[s.map]?.planet) s.map = RACES[s.race].home + '0';
  const N = (v, a = 0, b = 1e15) => clamp(Math.floor(+v || 0), a, b), okG = g => g && SLOTS[g.slot] ? { id: N(g.id), slot: g.slot, tier: N(g.tier, 0, 11), rar: N(g.rar, 0, 3), plus: N(g.plus, 0, PLUS_MAX), op: Object.fromEntries(Object.keys(OPTS).filter(k => g.op?.[k]).map(k => [k, N(g.op[k], 0, 90)])) } : null;
  s.name = String(s.name).slice(0, 14); for (const k of ['sm', 'tn', 'gold', 'gem', 'kills', 'bosses', 'wishes', 'sides', 'uid', 'tower', 'qp', 'champ', 'dodges', 'dayN', 're', 'elites']) s[k] = N(s[k]); s.q = N(s.q, 0, QUESTS.length); s.slot = N(s.slot, 0, 2);
  for (const k in d.st) s.st[k] = N(s.st[k], 0, 400); for (const k in d.it) s.it[k] = N(s.it[k]); s.sk = d.sk.map((_, i) => N(s.sk[i], 0, SKILL_MAX)); s.sk[0] = s.sk[0] || 1; s.stars = d.stars.map((_, i) => N(s.stars[i])); s.bag = (Array.isArray(s.bag) ? s.bag : []).map(okG).filter(Boolean).slice(0, 60);
  for (const k of Object.keys(s.eq)) { const g = okG(s.eq[k]); if (g && g.slot === k) s.eq[k] = g; else delete s.eq[k]; } s.skins = s.skins.filter(k => SKINS[k]); s.mounts = (Array.isArray(s.mounts) ? s.mounts : []).filter(k => MOUNTS[k]); if (!s.mounts.includes(s.mount)) s.mount = null; if (!s.ach || typeof s.ach !== 'object') s.ach = {}; if (!SKINS[s.skin]) s.skin = null; if (s.pet) s.pet = RACES[s.pet.race] ? { race: s.pet.race, name: String(s.pet.name).slice(0, 14), sm: N(s.pet.sm), mode: ['danh', 'theo', 'nha'].includes(s.pet.mode) ? s.pet.mode : 'danh' } : null; if (s.side) s.side = MAPS[s.side.map]?.mobs ? { map: s.side.map, c: N(s.side.c, 1, 99), p: N(s.side.p) } : null; return s; }
function loadSlot(i) { try { return fixSave(JSON.parse(store.get(SKEY + i))); } catch { return null; } }
function save() { if (P) store.set(SKEY + P.slot, JSON.stringify(P)); }
const saveCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(P))));
const readCode = c => { try { return fixSave(JSON.parse(decodeURIComponent(escape(atob(c.trim()))))); } catch { return null; } };

/* ---------- Chỉ số ---------- */
const gearMain = g => F.gear[g.slot](g.tier) * RARE[g.rar][2] * (1 + g.plus * (g.slot === 'bua' ? .08 : .14));
function calc() {
  const r = RACES[P.race].mul, o = { hp: F.stat.hp(P.st.hp) * r.hp, ki: F.stat.ki(P.st.ki) * r.ki, dmg: F.stat.dmg(P.st.dmg) * r.dmg, def: 0, crit: 5 }, pc = { hp: 0, ki: 0, dmg: 0, gold: 0, exp: 0, crit: 0 };
  for (const s in P.eq) { const g = P.eq[s]; if (!g) continue; const v = gearMain(g); if (s === 'ao') o.def += v; if (s === 'quan') o.hp += v; if (s === 'gang') o.dmg += v; if (s === 'giay') o.ki += v; if (s === 'bua') o.crit += v; for (const k in g.op) pc[k] += g.op[k]; }
  if (P.skin) for (const k in SKINS[P.skin].b) pc[k] += SKINS[P.skin].b[k];
  if (typeof tower === 'object' && tower) for (const k in tower.b) if (k in pc) pc[k] += tower.b[k];
  if (P.re) { for (const k of ['hp', 'ki', 'dmg']) pc[k] += 20 * P.re; pc.exp += 50 * P.re; }
  if (fullSet()) for (const k of ['hp', 'ki', 'dmg']) pc[k] += 10;
  if (P1?.fuse > 0 && P.pet) { const q = petStat(); o.hp += q.hp * 1.5; o.dmg += q.dmg; o.ki *= 1.3; }
  o.hp *= 1 + pc.hp / 100; o.ki *= 1 + pc.ki / 100; o.dmg *= 1 + pc.dmg / 100; o.crit = Math.min(75, o.crit + pc.crit); o.gold = pc.gold; o.exp = pc.exp;
  return o;
}
/* đủ 5 món cùng bậc: +10% HP, KI, sát thương */
const fullSet = () => { const L = Object.keys(SLOTS).map(k => P.eq[k]); return L.every(g => g && g.tier === L[0].tier); };
let ST = null; const recalc = () => { ST = calc(); if (P1) { P1.hp = Math.min(P1.hp, ST.hp); P1.ki = Math.min(P1.ki, ST.ki); } };
const petStat = () => { const k = Math.sqrt(1 + P.pet.sm / 900), up = P.pet.sm > 4e6 ? 1.25 : 1; return { hp: 110 * k * up, dmg: 10 * k * up }; };
function curLook() { let L = { ...RACES[P.race].look }; if (P.skin) L = { ...L, ...SKINS[P.skin].look }; if (P.eq.gang) L.glove = TIER_C[P.eq.gang.tier]; if (P.eq.ao && P.eq.ao.tier > 2 && !P.skin) L.plate = TIER_C[P.eq.ao.tier]; if (P1?.fuse > 0 && P.pet) { const q = RACES[P.pet.race]; L.hairC = q.up.hairC; L.hairK = 1.15; L.cape = L.cape || q.look.top; L.plate = L.plate || '#ffd23f'; L.belt = '#ffd23f'; } if (P1?.form > 0) { L.hairC = RACES[P.race].up.hairC; L.hairK = 1.2; } return L; }
function petLook() { const L = { ...RACES[P.pet.race].look, top: '#ff8a5a', pants: '#3a3560', belt: '#ffffff', plate: null }; if (P.pet.sm > 4e6) { L.hairC = RACES[P.pet.race].up.hairC; L.hairK = 1.2; } return L; }
function refreshModel() { const o = P1.m; P1.m = makeHero(curLook()); P1.m.dir = P1.dir; P1.m.yaw = o ? o.yaw : 1; scene.add(P1.m.root); o?.dispose(); P1.m.root.position.set(P1.x * S, P1.y * S, 0); }

/* ---------- Trợ giúp ---------- */
const after = (t, f) => timers.push({ t, f, e: epoch });
function say(x, y, s, c = '#ffffff', big = 0) { texts.push({ x: x + rnd(-12, 12), y, s, c, big, t: 0 }); if (texts.length > 60) texts.shift(); }
const H = id => id === 'H1' || id === 'H2' || id === 'H3' ? RACES[P.race].home + id[1] : id;
const homeBoss = () => MAPS[H('H3')].boss;
const qText = s => s.replace(/\{(H\d)\}/g, (_, h) => MAPS[H(h)].n).replace(/\{BH\}/g, BOSSES[homeBoss()].n);
const curQ = () => QUESTS[P.q];
const qDone = () => { const q = curQ(); return q && q.t !== 'talk' && P.qp >= q.c; };
const canEnter = id => (MAPS[id].need || 0) <= P.q;
function ev(t, d = {}) {
  const q = curQ(); if (q && !qDone()) {
    let n = 0; if (q.t === 'kill' && t === 'kill' && W.map.id === H(q.map)) n = 1; if (q.t === 'boss' && t === 'boss' && d.id === (q.boss === 'BH' ? homeBoss() : q.boss)) n = 1; if (q.t === t && (t === 'stat' || t === 'upgrade')) n = d.n || 1;
    if (n) P.qp += n; if (q.t === 'tower') P.qp = P.tower; if (q.t === 'plus') P.qp = Math.max(0, ...Object.values(P.eq).concat(P.bag).map(g => g?.plus || 0));
    if (qDone()) { toast('Xong nhiệm vụ: ' + q.n + '. Về gặp Già Làng.', 'good'); sfx('level'); }
  }
  const s = P.side; if (s && t === 'kill' && W.map.id === s.map && s.p < s.c && ++s.p >= s.c) toast('Xong việc vặt. Mở mục Nhiệm vụ để nhận thưởng.', 'good');
  UI.quest();
}
function gainExp(n) { const e = Math.round(n * (1 + ST.exp / 100) * (P.buff.tri > 0 ? 2 : 1)), r = realm(P.sm); P.sm += e; P.tn += e; if (P.pet && pet && !pet.dead) { const a = realm(P.pet.sm); P.pet.sm += Math.round(e * .5); if (realm(P.pet.sm) > a) { E.levelUp(pet, '#8fe6ff'); toast(`${P.pet.name} lên cảnh giới ${REALMS[realm(P.pet.sm)][1]}`); if (P.pet.sm > 4e6 && a < 6) spawnPet(); } } if (realm(P.sm) > r) { E.levelUp(P1); sfx('level'); P1.hp = ST.hp; P1.ki = ST.ki; UI.banner('Cảnh giới ' + REALMS[realm(P.sm)][1]); } const sk = SKILLS[P.race].findIndex((s, i) => !P.sk[i] && P.sm >= s.sm); if (sk > 0) { P.sk[sk] = 1; toast(`Học được ${SKILLS[P.race][sk].n} (phím ${sk + 1})`, 'good'); UI.skills(); } return e; }
function mkGear(slot, tier, rar) { tier = clamp(Math.floor(tier), 0, 11); const op = {}, ks = Object.keys(OPTS); for (let i = 0; i < rar; i++) { const k = pick(ks); op[k] = (op[k] || 0) + Math.round(rnd(3, 6) + tier * .5 + rar * 1.5); } return { id: P.uid++, slot, tier, rar, plus: 0, op }; }
const gearName = g => `${SLOTS[g.slot][0]} ${TIER_N[g.tier]}${g.plus ? ' +' + g.plus : ''}`, gearSell = g => Math.round(F.gearPrice(g.tier) * .22 * RARE[g.rar][2] ** 2 * (1 + g.plus * .3));
function addGear(g) { if (P.bag.length >= 48) { const v = gearSell(g); P.gold += v; toast('Túi đầy, tự bán ' + gearName(g) + ' được ' + fmt(v) + ' vàng'); } else { P.bag.push(g); const c = P.eq[g.slot]; toast('Nhặt ' + gearName(g) + (!c || gearMain(g) > gearMain(c) ? ', tốt hơn đồ đang mặc' : ''), 'r' + g.rar); } }
const useStar = () => { const miss = P.stars.map((n, i) => n ? -1 : i).filter(i => i >= 0), i = miss.length && Math.random() < .7 ? pick(miss) : Math.floor(rnd(7)); return i; };

/* ---------- Vào bản đồ ---------- */
function enterMap(id, from) {
  epoch++; foes.forEach(f => f.m.dispose()); shots.forEach(s => killFx(s.f)); drops.forEach(d => scene.remove(d.m)); foes = []; shots = []; drops = []; timers = []; texts = [];
  FX.slice().forEach(killFx); FX.length = 0; W.npcs.forEach(n => n.m?.dispose()); if (P1) { P1.target = null; P1.boss = null; P1.cast = null; P1.dash = null; }
  buildWorld(id); const m = W.map; if (m.planet) P.map = id; arena = m.arena ? { r: 0, t: 2, on: 0 } : null; tower = id === 'thap' ? { f: 0, t: 1.5, b: {}, n: [] } : null; if (P1 && ST) recalc();
  if (!P1) P1 = { x: 0, y: 0, vx: 0, vy: 0, dir: 1, on: true, hp: 1, ki: 1, atk: 1, combo: 0, cds: [0, 0, 0, 0, 0], cast: null, castT: 0, inv: 0, form: 0, shield: 0, hurt: 0, t: 0, m: null };
  recalc(); if (!P1.m) { P1.hp = ST.hp; P1.ki = ST.ki; } P1.x = tower ? 200 : arena ? 330 : from === 'left' ? m.w - 110 : from === 'right' ? 110 : m.village ? 500 : 130; P1.y = gnd(P1.x); P1.vx = P1.vy = 0; P1.dir = from === 'left' ? -1 : 1; P1.inv = 1.2;
  if (!P1.m) refreshModel(); if (P1.auraFx) { P1.auraFx.off(); P1.auraFx = P1.form > 0 ? E.aura(P1, RACES[P.race].up.aura) : null; }
  if (m.mobs) { const n = Math.round(m.w / 175); for (let i = 0; i < n; i++) wild(pick(m.mobs), 300 + (m.w - 420) * (i + rnd(.8)) / n, m.tier); if (m.boss) after(1, () => spawnBoss(m.boss, m.w - 330, m.tier)); }
  for (const n of W.npcs) if (n.npc) { n.m = makeHero(NPCS[n.k].look); n.m.root.position.set(n.x * S, 0, -.7); scene.add(n.m.root); n.y = 0; }
  spawnPet(); camSnap(); UI.enter(m); UI.warmFace(); warm(); save();
}
/* chuyển sinh: quái mạnh thêm 25% mỗi kiếp */
const reK = () => 1 + .25 * (P.re || 0);
function rebirth(race) { P.re++; const n = newSave(race, P.name, P.slot); for (const k of ['sm', 'tn', 'gold', 'st', 'sk', 'eq', 'bag', 'q', 'qp', 'pet', 'race', 'map', 'tower', 'side', 'buff']) P[k] = n[k]; if (P1.auraFx) { P1.auraFx.off(); P1.auraFx = null; } P1.form = P1.fuse = P1.fuseCd = 0; P1.cds = [0, 0, 0, 0, 0]; recalc(); refreshModel(); P1.hp = ST.hp; P1.ki = ST.ki; enterMap(P.map); G.flash = 1; E.levelUp(P1, '#ffd23f'); sfx('form'); UI.banner('Kiếp thứ ' + (P.re + 1), '#ffd23f'); }
/* quái ngoài bản đồ: có tỉ lệ ra Tinh Anh */
function wild(id, x, t) { if (P.q < 3 || Math.random() > (night > .5 ? .12 : .06)) return spawnMob(id, x, t); const f = spawnMob(id, x, t, { big: 1.5, hp: 6, hpx: 9, elite: 1 }); f.n = 'Tinh Anh ' + f.n; f.dmg *= 1.6; f.m.mat.u.uRim.value.set('#ffd23f'); f.m.mat.u.uRimK.value = 1.5; return f; }
function spawnMob(id, x, tier, o = {}) {
  const [n, kind, a, b, fly, angry] = MOBS[id], big = o.big || 1, f = { id, n, kind, fly, angry, tier, x, home: x, dir: rnd() < .5 ? 1 : -1, vx: 0, vy: 0, max: F.mobHp(tier) * (o.hp || 1) * reK(), dmg: F.mobDmg(tier) * reK(), atk: 1, cd: rnd(1, 2), stun: 0, hurt: 0, t: rnd(9), wait: rnd(2), h: (fly ? 34 : kind === 'golem' || kind === 'bot' ? 48 : 36) * big, r: 18 * big, scale: big, m: makeMob(kind, a, b), ...o };
  f.hp = f.max; f.fy = rnd(60, 120); f.y = gnd(x) + (fly ? f.fy : 0); f.m.root.scale.setScalar(big * 1.05); scene.add(f.m.root); foes.push(f); f.grow = 0; return f;
}
function spawnBoss(id, x, tier, o = {}) {
  const B = BOSSES[id], hp = F.mobHp(tier) * (id === 'hacdieu' ? 32 : 48), sc = B.s, f = { id, boss: 1, n: B.n, c: B.col, tier, x, home: x, dir: -1, vx: 0, vy: 0, max: hp, hp, dmg: F.mobDmg(tier) * 1.9, atk: 1, combo: 0, cd: 1.6, stun: 0, hurt: 0, t: 0, wait: 0, scale: sc, h: B.look ? 66 * sc : 40 * sc, r: B.look ? 20 * sc : 16 * sc, hum: !!B.look, ...o }; f.max *= reK(); f.hp *= reK(); f.dmg *= reK() * (id === 'hacdieu' ? .66 : 1);
  f.m = B.look ? makeHero({ ...B.look, angry: 1 }, B.col) : makeMob(B.kind, B.c1, B.c2); f.m.mat.u.uRimK.value = .8; f.m.root.scale.setScalar(sc); scene.add(f.m.root); f.y = gnd(x); foes.push(f); f.grow = 0; return f;
}
function spawnPet() { if (pet) { pet.m.dispose(); pet = null; } if (P1.fuse > 0 || !P.pet || P.pet.mode === 'nha') return; pet = { x: P1.x - 50, y: P1.y, vx: 0, vy: 0, dir: 1, atk: 1, combo: 0, cd: 0, t: 0, scale: .82, m: makeHero(petLook()), hp: petStat().hp, dead: 0 }; pet.m.root.scale.setScalar(.82); scene.add(pet.m.root); }

/* ---------- Sát thương ---------- */
const atkPow = i => ST.dmg * SKILLS[P.race][i].mul * (1 + .13 * (P.sk[i] - 1)) * (P1.form > 0 ? SKILLS[P.race][4].mul + .04 * (P.sk[4] - 1) : 1) * (P.buff.no > 0 ? 1.6 : 1) * (P1.counter > 0 ? 1.35 : 1);
function hitFoe(f, dmg, o = {}) {
  if (f.dead) return; if (!o.pet) { P1.chain = (P1.chain || 0) + 1; P1.chainT = 2.6; dmg *= 1 + Math.min(.15, P1.chain * .003); if (tower?.b.life) P1.hp = Math.min(ST.hp, P1.hp + dmg * tower.b.life / 100); } const crit = !o.pet && Math.random() * 100 < ST.crit; dmg = Math.max(1, Math.round(dmg * rnd(.9, 1.1) * (crit ? 1.9 : 1))); f.hp -= dmg; f.hurt = .16; f.flash = 1; f.aggro = 6;
  if (!f.boss && o.kb !== 0) { f.vx = (o.dir || Math.sign(f.x - P1.x) || 1) * (o.kb || 90); } const y = f.y + f.h * .6;
  say(f.x, f.y + f.h + 12, fmt(dmg), crit ? '#ffd23f' : o.pet ? '#8fe6ff' : '#ffffff', crit ? 1 : 0); E.hit(f.x - Math.sign(f.x - P1.x) * f.r * .5, y, o.c || '#ffe28a', crit); sfx(crit ? 'crit' : 'hit'); if (crit) { shake(.12); }
  if (!o.pet && !P1.target) P1.target = f; if (f.hp <= 0) killFoe(f);
}
function killFoe(f) {
  f.dead = 1; f.dt = 0; if (P1.target === f) P1.target = null; const c = f.c || '#fff0c8'; burst(f.x, f.y + f.h / 2, c, f.boss ? 60 : 14, f.boss ? 12 : 5); E.dust(f.x, f.y, 6);
  const g = F.mobGold(f.tier), e = F.mobTn(f.tier) * (f.boss ? 22 : f.hpx || 1), got = gainExp(e); say(f.x, f.y + f.h + 34, '+' + fmt(got) + ' TN', '#9dff8a'); P.kills++;
  const gold = g * (1 + ST.gold / 100) * (f.boss ? 14 : 1), D = (k, d) => drop(f.x, f.y + f.h * .5, k, d);
  for (let i = 0, n = f.boss ? 8 : Math.random() < .5 ? 2 : 1; i < n; i++) D('vang', { v: Math.max(1, Math.round(gold / n * rnd(.8, 1.2))) });
  const rr = b => { const r = Math.random() / b; return r < .02 ? 3 : r < .12 ? 2 : r < .4 ? 1 : 0; };
  if (f.boss) { P1.boss = null; P.bosses++; E.boom(f.x, f.y + f.h / 2, c, 220); sfx('boom'); slowT = .9; shake(.6); UI.banner('Hạ ' + f.n); D('gear', mkGear(pick(Object.keys(SLOTS)), f.tier, Math.max(1, rr(4)))); D('gear', mkGear(pick(Object.keys(SLOTS)), f.tier, Math.max(1, rr(3)))); D('da', { v: 4 }); D('ngoc', { v: 3 }); if (f.id === 'thosan' || Math.random() < .3) D('star', { v: useStar() }); ev('boss', { id: f.id }); if (!tower && !arena && f.id !== 'thosan') { const e0 = epoch, id = f.id, x = f.home, t = f.tier; after(75, () => { if (e0 === epoch) { spawnBoss(id, x, t); toast(BOSSES[id].n + ' đã trở lại', 'bad'); } }); } }
  else { if (f.elite) { P.elites++; D('gear', mkGear(pick(Object.keys(SLOTS)), f.tier, Math.max(1, rr(3)))); D('da', { v: 2 }); D('ngoc', { v: 1 }); D('vang', { v: Math.round(gold * 6) }); burst(f.x, f.y + f.h / 2, '#ffd23f', 40, 9); shake(.3); } if (Math.random() < .075) D('gear', mkGear(pick(Object.keys(SLOTS)), f.tier, rr(1))); if (Math.random() < .08) D('hat', { v: 1 }); if (Math.random() < .11) D('da', { v: 1 }); if (Math.random() < .015) D('ngoc', { v: 1 }); if (f.tier >= 1 && Math.random() < .004) D('star', { v: useStar() }); ev('kill', { id: f.id }); if (!tower) { const x = f.home, id = f.id, t = f.tier; after(7, () => wild(id, x + rnd(-60, 60), t)); } }
}
function hitMe(dmg, dir = 0, o = {}) {
  if (P1.dead) return; if (P1.inv > 0) { if (P1.dodge > 0 && !P1.dodged) { P1.dodged = 1; P.dodges++; say(P1.x, P1.y + 80, 'Né!', '#8fe6ff', 1); P1.ki = Math.min(ST.ki, P1.ki + ST.ki * .08); P1.counter = 2; sfx('up'); } return; } if (tower?.b.guard) dmg *= Math.max(.4, 1 - tower.b.guard / 100); if (o.big) P1.chain = 0; if (P1.shield > 0) dmg *= .35 - .02 * (P.sk[2] - 1); dmg = Math.max(1, Math.round(Math.max(dmg * .25, dmg - ST.def) * rnd(.9, 1.1))); P1.hp -= dmg; P1.regen = 4; say(P1.x, P1.y + 74, '-' + fmt(dmg), '#ff6a6a'); sfx('hurt'); P1.m.mat.u.uFlash.value = .6; G.hurt = Math.min(1, (G.hurt || 0) + dmg / ST.hp * 3); burst(P1.x, P1.y + 36, '#ff8a7a', 6, 4);
  if (P1.shield > 0) E.ring(P1.x, P1.y + 34, '#ffc46b', 50, .25); if (o.big && !P1.cast) { P1.hurt = .3; P1.vx = dir * 240; shake(.25); } if (P1.hp <= 0) { P1.hp = 0; P1.dead = 1; P1.form = 0; endForm(); if (P1.fuse > 0) P1.fuse = .01; P1.cast = null; shake(.5); after(1.1, () => UI.dead()); sfx('fail'); }
}
function hitPet(d) { if (!pet || pet.dead) return; pet.hp -= d * .7; pet.regen = 4; say(pet.x, pet.y + 62, '-' + fmt(d * .7), '#ffb0a0'); if (pet.hp <= 0) { pet.dead = 20; toast(P.pet.name + ' bị choáng, 20 giây nữa tỉnh', 'bad'); } }
function hitAround(x, y, r, dmg, o = {}) { foes.forEach(f => { if (!f.dead && Math.hypot(f.x - x, f.y + f.h / 2 - y) < r + f.r) { hitFoe(f, dmg, o); if (o.stun) f.stun = f.boss ? o.stun * .35 : o.stun; } }); }
function shoot(o) { const m = ball(o.c, o.r || 9, 2.4); o.f = { mesh: m }; scene.add(m); o.t = 0; o.hits = new Set(); m.position.set(o.x * S, o.y * S, .1); shots.push(o); return o; }

/* ---------- Kỹ năng ---------- */
const alive = f => f && !f.dead && f.grow !== undefined;
const distTo = f => Math.hypot(f.x - P1.x, (f.y + f.h / 2) - (P1.y + 34)) - f.r;
function nearest(R = 420, from = P1) { let b = null, bd = R; for (const f of foes) { if (f.dead) continue; const d = Math.hypot(f.x - from.x, f.y - from.y) - f.r * .5 - (Math.sign(f.x - from.x) === from.dir ? 40 : 0); if (d < bd) { bd = d; b = f; } } return b; }
function useSkill(i) {
  const sk = SKILLS[P.race][i], c = P1; if (c.dead || c.cast || c.hurt > 0 || c.cds[i] > 0 || !P.sk[i]) { if (!P.sk[i] && !useSkill.w) { useSkill.w = 1; setTimeout(() => useSkill.w = 0, 1500); toast(`${sk.n} mở khi đạt ${fmt(sk.sm)} sức mạnh`); } return false; }
  const cost = ST.ki * sk.ki; if (c.ki < cost) { if (!useSkill.k) { useSkill.k = 1; setTimeout(() => useSkill.k = 0, 1500); toast('Không đủ KI', 'bad'); sfx('no'); } return false; }
  let t = alive(c.target) ? c.target : null; if (!t || distTo(t) > 460) t = c.target = nearest(460); const pow = atkPow(i); if (t && sk.range) c.dir = Math.sign(t.x - c.x) || c.dir;
  const go = () => { if (i > 2) UI.cut(sk); c.ki -= cost; c.cds[i] = sk.cd; c.regenK = 1; };
  if (sk.t === 'melee') {
    go(); c.atk = 0; c.combo++; sfx('swing'); const reach = sk.range;
    if (t && distTo(t) > reach * .6 && distTo(t) < 230) { const tx = t.x - c.dir * (t.r + reach * .45), ty = Math.max(gnd(tx), t.y + (t.fly || t.y > gnd(t.x) + 20 ? -8 : 0)); c.dash = { x: tx, y: ty, t: .13 }; E.ghost(c, sk.c, .26); after(.06, () => E.ghost(c, sk.c, .22)); }
    if (P.race === 'luc') E.whip(c.x + c.dir * 14, c.y + 38, c.dir, reach + 12, sk.c);
    after(.1, () => { if (P.race !== 'luc') E.slash(c.x + c.dir * 16, c.y + 36, c.dir, sk.c, c.combo % 3 === 0 ? 62 : 46); if (c.combo % 3 === 0) { E.wave(c.x + c.dir * 46, c.y + 36, sk.c, 70, .3); shake(.12); } let n = 0; foes.forEach(f => { if (!f.dead && n < 3 && Math.abs(f.y + f.h / 2 - c.y - 34) < 40 + f.h / 2 && (f.x - c.x) * c.dir > -f.r - 8 && Math.abs(f.x - c.x) - f.r < reach) { n++; hitFoe(f, pow * (n > 1 ? .6 : 1), { c: sk.c, dir: c.dir, kb: c.combo % 3 === 0 ? 190 : 60 }); } }); if (P.race === 'xich') spark(c.x + c.dir * 34, c.y + 36, '#ff8a3c', 7, 12, { a: c.dir > 0 ? 0 : Math.PI, w: .8, g: -4 }); });
    return true;
  }
  if (sk.t === 'beam') {
    go(); c.cast = 'charge'; c.castT = .28; light(c.x, c.y + 36, sk.c, 40, .4); G.zoom = .35; E.circle(c.x, c.y, sk.c, 44, .34, { dir: c.dir, follow: c, dx: c.dir * 34, dy: 37 }); spark(c.x + c.dir * 26, c.y + 37, sk.c, 26, 11, { inn: 1, r: 85, g: 0 }); { const o = ball(sk.c, 4, 2.4); fx(o, .3, k => { o.position.set((c.x + c.dir * 26) * S, (c.y + 37) * S, .2); o.scale.setScalar((3 + 15 * k * k) * S); }); }
    after(.28, () => { if (c.dead) return; c.cast = 'beam'; c.castT = .6; const d = c.dir, L = sk.range + 12 * P.sk[1]; E.beam(c, d, L, sk.c, 14 + P.sk[1], .6); sfx('beam'); shake(.3); for (let k = 0; k < 4; k++) after(.06 + k * .13, () => foes.forEach(f => { const dx = (f.x - c.x) * d; if (!f.dead && dx > -f.r && dx < L + f.r && Math.abs(f.y + f.h / 2 - c.y - 36) < 26 + f.h / 2) hitFoe(f, pow / 4, { c: sk.c, dir: d, kb: 70 }); })); }); return true;
  }
  if (sk.t === 'bolt') { go(); c.atk = 0; c.combo = 0; sfx('shot'); const a = t ? Math.atan2(t.y + t.h / 2 - c.y - 36, t.x - c.x) : c.dir > 0 ? 0 : Math.PI; after(.08, () => shoot({ x: c.x + c.dir * 26, y: c.y + 36, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, r: 11, dmg: pow, pierce: sk.pierce, life: .75, c: sk.c, spiral: 1 }) && (E.flash(c.x + c.dir * 30, c.y + 36, sk.c, 60, .18), E.circle(c.x, c.y, sk.c, 36, .35, { dir: c.dir, follow: c, dx: c.dir * 32, dy: 36 }), shock(c.x, c.y + 36, 110, .02, .3))); return true; }
  if (sk.t === 'multi') { go(); c.cast = 'beam'; c.castT = .55; for (let k = 0; k < sk.shots; k++) after(k * .1, () => { sfx('shot'); E.flash(c.x + c.dir * 28, c.y + 38, sk.c, 46, .14); const a = (c.dir > 0 ? 0 : Math.PI) + rnd(-.9, .9); shoot({ x: c.x + c.dir * 26, y: c.y + 38, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, r: 9, dmg: pow, pierce: 1, life: 1.3, c: sk.c, fire: 1, home: alive(t) ? t : nearest(500) }); }); E.circle(c.x, c.y, sk.c, 42, .6, { dir: c.dir, follow: c, dx: c.dir * 32, dy: 38 }); return true; }
  if (sk.t === 'stun') { go(); c.cast = 'up'; c.castT = .4; after(.2, () => { G.flash = .4; sfx('boom'); shock(c.x, c.y + 50, 300, .035, .6); E.flash(c.x, c.y + 60, sk.c, 200, .5); E.wave(c.x, c.y + 40, sk.c, sk.range * 1.25, .55); E.circle(c.x, c.y + 4, sk.c, 120, .8, { flat: 1 }); spark(c.x, c.y + 60, sk.c, 40, 22, { g: 0 }); foes.forEach(f => !f.dead && Math.hypot(f.x - c.x, f.y + f.h / 2 - c.y - 34) < sk.range + f.r && E.zap(c.x, c.y + 62, f.x, f.y + f.h / 2, sk.c, 6, .4)); light(c.x, c.y + 60, '#fff', 160, .5); hitAround(c.x, c.y + 34, sk.range, pow, { c: sk.c, stun: 3 + P.sk[2] * .3, kb: 0 }); }); return true; }
  if (sk.t === 'bomb') {
    if (!t) { toast('Chưa có mục tiêu'); return false; } go(); c.cast = 'up'; c.castT = 1.15; c.inv = Math.max(c.inv, 1.1); E.ultimate(c, sk.c); const b = ball(sk.c, 10, 2.2); E.circle(c.x, c.y, sk.c, 95, 1.15, { follow: c, dy: 150 }); sfx('form');
    fx(b, 1.15, (k, f, dt) => { b.scale.setScalar((8 + k * 58) * S); b.position.set(c.x * S, (c.y + 96 + k * 62) * S, 0); light(c.x, c.y + 130, sk.c, 30 + k * 60, .1); const a = rnd(TAU), R = 150; part(c.x + Math.cos(a) * R, c.y + 130 + Math.sin(a) * R, { vx: -Math.cos(a) * 8, vy: -Math.sin(a) * 8, life: .4, size: .22, c: '#ffffff' }); if (Math.random() < dt * 22) spark(c.x, c.y + 96 + k * 62, sk.c, 4, 15, { inn: 1, r: 170, g: 0 }); if (Math.random() < dt * 9) { const z = rnd(TAU), q = 10 + k * 60; E.zap(c.x, c.y + 96 + k * 62, c.x + Math.cos(z) * q * 1.6, c.y + 96 + k * 62 + Math.sin(z) * q * 1.6, '#ffffff', 3, .16); } });
    after(1.12, () => { const tx = alive(t) ? t.x : c.x + c.dir * 160, ty = alive(t) ? t.y + t.h / 2 : gnd(tx) + 20, x0 = c.x, y0 = c.y + 158, m = ball(sk.c, 66, 2.2), tr = trail(sk.c, 62, 12); fx(m, .32, k => { const X = lerp(x0, tx, k * k), Y = lerp(y0, ty, k * k); m.position.set(X * S, Y * S, 0); tr.add(X, Y); }); after(.32, () => { tr.end(.35); slowT = Math.max(slowT, .16); G.flash = .3; E.pillar(tx, gnd(tx), sk.c, 74, .8); E.boom(tx, ty, sk.c, 190); sfx('boom'); hitAround(tx, ty, 170, pow, { c: sk.c, kb: 260 }); }); }); return true;
  }
  if (sk.t === 'spikes') { go(); E.ultimate(c, sk.c); shock(c.x, c.y, 330, .03, .6); c.cast = 'charge'; c.castT = .45; after(.15, () => { sfx('boom'); E.spikes(c.x, c.y, 1, sk.c); E.spikes(c.x, c.y, -1, sk.c); for (let k = 0; k < 3; k++) after(k * .12, () => foes.forEach(f => { const d = Math.abs(f.x - c.x); if (!f.dead && d >= k * 100 && d < (k + 1) * 100 + f.r && f.y - gnd(f.x) < 90) hitFoe(f, pow, { c: sk.c, kb: 120 }); })); }); return true; }
  if (sk.t === 'nova') { go(); c.cast = 'charge'; c.castT = .5; c.inv = Math.max(c.inv, .6); E.ultimate(c, sk.c); light(c.x, c.y + 34, sk.c, 60, .5); for (let k = 0; k < 3; k++) after(k * .11, () => spark(c.x, c.y + 36, sk.c, 26, 17, { inn: 1, r: 190, g: 0 })); after(.42, () => { slowT = Math.max(slowT, .14); G.flash = .25; E.pillar(c.x, c.y, sk.c, 60, .75); E.boom(c.x, c.y + 34, sk.c, sk.range); sfx('boom'); hitAround(c.x, c.y + 34, sk.range, pow, { c: sk.c, kb: 320 }); }); return true; }
  if (sk.t === 'heal') { go(); c.cast = 'up'; c.castT = .4; const v = ST.hp * (.28 + .04 * P.sk[2]); heal(v); if (pet && !pet.dead) pet.hp = petStat().hp; E.levelUp(c, sk.c); if (pet && !pet.dead) E.zap(c.x, c.y + 40, pet.x, pet.y + 30, sk.c, 5, .4); for (let k = 0; k < 18; k++) part(c.x + rnd(-60, 60), c.y + rnd(0, 30), { vy: rnd(1, 2.6), life: rnd(1, 1.8), size: rnd(.14, .28), c: pick([sk.c, '#e8ffb0', '#ffb0dc']), k: 1.3, sway: 1.6, z: rnd(-.6, .6) }); sfx('heal'); return true; }
  if (sk.t === 'shield') { go(); c.shield = sk.dur + P.sk[2] * .5; sfx('up'); E.circle(c.x, c.y + 3, sk.c, 80, .9, { flat: 1 }); E.wave(c.x, c.y + 34, sk.c, 90, .4); const m = new T3.Mesh(gBall, energyMat(sk.c, 10, 2)); m.scale.setScalar(50 * S); fx(m, c.shield, (k, f) => { if (c.shield <= 0) f.t = 99; m.position.set(c.x * S, (c.y + 34) * S, 0); m.rotation.y = G.time * .5; m.material.uniforms.a.value = Math.min(1, (1 - k) * 6) * .8; }); return true; }
  if (sk.t === 'form') { if (c.form > 0) return false; go(); c.cast = 'charge'; c.castT = 1; c.inv = Math.max(c.inv, 1.1); sfx('form'); shake(.4); E.ultimate(c, sk.c); E.debris(c.x, 12, 110); for (let k = 0; k < 6; k++) after(k * .15, () => { E.debris(c.x, 2, 90); const a = rnd(.3, 2.8), R = rnd(80, 150); E.zap(c.x, c.y + 36, c.x + Math.cos(a) * R, c.y + 30 + Math.sin(a) * R, sk.c, 4, .2); spark(c.x, c.y + 36, sk.c, 10, 13, { inn: 1, r: 130, g: 0 }); }); light(c.x, c.y + 40, sk.c, 90, 1.2); for (let k = 0; k < 5; k++) after(k * .18, () => E.ring(c.x, c.y + 8, sk.c, 110, .4, 1)); after(.9, () => { c.form = sk.dur + 3 * P.sk[4]; refreshModel(); c.auraFx?.off(); c.auraFx = E.aura(c, sk.c); E.pillar(c.x, c.y, sk.c, 48, .9); E.boom(c.x, c.y + 34, sk.c, 110); G.flash = .35; }); return true; }
}
function endForm() { if (P1.auraFx) { P1.auraFx.off(); P1.auraFx = null; refreshModel(); } }
function heal(v) { P1.hp = Math.min(ST.hp, P1.hp + v); say(P1.x, P1.y + 82, '+' + fmt(v), '#7dffb0'); }
/* lướt né: bất tử ngắn; né trúng đòn được hồi KI và +35% sát thương trong 2 giây */
function dodge() { const c = P1; if (c.dead || c.cast || c.dodgeCd > 0 || UI.modal) return; const cost = ST.ki * .04; if (c.ki < cost) return; c.ki -= cost; const ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + stick.x, d = Math.abs(ix) > .2 ? Math.sign(ix) : c.dir, tx = clamp(c.x + d * 165, 30, W.map.w - 30); c.dash = { x: tx, y: Math.max(gnd(tx), c.y), t: .17 }; c.dir = d; c.hurt = 0; c.dodge = .36; c.dodged = 0; c.inv = Math.max(c.inv, .36); c.dodgeCd = .85; sfx('swing'); E.dust(c.x, c.y, 5); const a = RACES[P.race].up.aura; for (let k = 0; k < 4; k++) after(k * .045, () => E.ghost(c, a, .32)); spark(c.x, c.y + 34, a, 8, 14, { a: d > 0 ? Math.PI : 0, w: .25, g: 0 }); }
/* hợp thể với đệ tử */
function fuse() { const c = P1; if (!P.pet || c.dead || UI.modal || c.fuse > 0) return; if (!pet || pet.dead) return toast('Đệ tử phải ở cạnh và còn tỉnh', 'bad'); if (c.fuseCd > 0) return toast(`Hợp thể hồi sau ${Math.ceil(c.fuseCd)} giây`); c.fuse = 45; c.fuseCd = 135; c.cast = 'up'; c.castT = .8; c.inv = Math.max(c.inv, 1); sfx('form'); G.flash = .45; E.levelUp(pet, '#ffd23f'); E.ring(c.x, c.y + 34, '#ffd23f', 130, .5); spawnPet(); recalc(); c.hp = ST.hp; c.ki = ST.ki; refreshModel(); UI.banner('Hợp thể', '#ffd23f'); }
function endFuse() { P1.fuse = 0; recalc(); spawnPet(); refreshModel(); E.ring(P1.x, P1.y + 34, '#ffd23f', 90, .4); toast('Hết hợp thể'); }
let mountM = null, mountK = null;
function mountStep(dt) { const c = P1, on = P.mount && !c.dead && !c.on && (c.fly > 0 || mountM && c.air > .1); if (!on) { if (mountM) { scene.remove(mountM); mountM = null; } return false; } if (!mountM || mountK !== P.mount) { if (mountM) scene.remove(mountM); mountK = P.mount; mountM = new T3.Mesh(itemGeo(mountK), envMat); mountM.scale.setScalar(1.25); mountM.castShadow = true; scene.add(mountM); } mountM.position.set(c.x * S, c.y * S - .06, 0); mountM.rotation.set(0, c.dir > 0 ? -.25 : Math.PI + .25, clamp(-c.vy / 1500, -.25, .25)); if (Math.random() < dt * 30) part(c.x - c.dir * rnd(10, 40), c.y + rnd(-6, 4), { vx: -c.dir, life: .6, size: .25, c: { may: '#ffd8f0', sen: '#c8ff9a', kiem: '#8fe6ff' }[mountK], k: 1.4 }); return true; }
let beanCd = 0;
function useItem(k) { if (!P.it[k]) { toast('Hết ' + ITEMS[k].n, 'bad'); return; } if (k === 'hat') { if (beanCd > 0 || P1.dead) return; beanCd = 2; P.it.hat--; heal(ST.hp * .6); P1.ki = Math.min(ST.ki, P1.ki + ST.ki * .6); if (pet && !pet.dead) pet.hp = petStat().hp; E.levelUp(P1, '#a8ff8a'); sfx('heal'); } if (k === 'no' || k === 'tri') { P.it[k]--; P.buff[k] = ITEMS[k].dur; sfx('up'); E.levelUp(P1, k === 'no' ? '#ff6a4a' : '#8fe05a'); toast('Đã dùng ' + ITEMS[k].n, 'good'); } UI.refresh(); }

/* ---------- Đồ rơi ---------- */
function drop(x, y, k, d) { const id = k === 'gear' ? [d.slot, d.tier, d.rar] : k === 'star' ? ['*' + (d.v + 1)] : [k], m = new T3.Mesh(itemGeo(...id), envMat); m.scale.setScalar(k === 'vang' ? .42 : .75); m.castShadow = true; scene.add(m); drops.push({ x, y, k, d, m, vx: rnd(-90, 90), vy: rnd(160, 280), t: 0 }); }
function pickup(o) { const { k, d } = o; if (k === 'vang') { P.gold += d.v; say(o.x, o.y + 20, '+' + fmt(d.v), '#ffd95a'); sfx('coin'); } else if (k === 'gear') { addGear(d); sfx('item'); } else if (k === 'star') { P.stars[d.v]++; sfx('level'); UI.banner(`Ngọc ${d.v + 1} sao`); toast(P.stars.every(n => n) ? 'Đủ 7 viên ngọc! Về làng, tới Đàn Triệu Rồng.' : `Đã có ${P.stars.filter(n => n).length}/7 viên ngọc`, 'good'); } else if (k === 'ngoc') { P.gem += d.v; toast(`Nhặt ${d.v} hồng ngọc`, 'good'); sfx('item'); } else { P.it[k] += d.v; toast(`Nhặt ${d.v} ${ITEMS[k].n}`); sfx('item'); } UI.top(); }

/* ---------- Vòng lặp ---------- */
function ground(x, y, vy) { let g = gnd(x); if (vy <= 0) for (const p of W.plats) if (Math.abs(x - p.x) < p.w / 2 && y >= p.y - 9 && p.y > g) g = p.y; return g; }
function update(dt) {
  if (!P1 || UI.pause) return; if (slowT > 0) { slowT -= dt; dt *= .3; } G.time += dt; uTime.value = G.time; P.time += dt;
  for (let i = timers.length - 1; i >= 0; i--) { const t = timers[i]; if (t.e !== epoch) { timers.splice(i, 1); continue; } t.t -= dt; if (t.t <= 0) { timers.splice(i, 1); t.f(); } }
  upPlayer(dt); foes.slice().forEach(f => f.hum ? upBoss(f, dt) : f.boss ? upGiant(f, dt) : upMob(f, dt)); if (pet) upPet(dt); upShots(dt); upDrops(dt); if (tower) upTower(dt); else if (arena) upArena(dt); else upRoam(dt);
  W.npcs.forEach(n => { if (n.m) { n.m.dir = P1.x > n.x ? 1 : -1; n.m.pose({ state: 'idle', t: G.time + n.x, atk: 1, sp: 0, front: Math.abs(P1.x - n.x) > 160 }, dt); } }); W.tick.forEach(f => f(dt));
  beanCd -= dt; for (const k in P.buff) if (P.buff[k] > 0) P.buff[k] -= dt; for (let i = texts.length - 1; i >= 0; i--) if ((texts[i].t += dt) > 1) texts.splice(i, 1);
  dayNight(P.time); ambient(dt, camS.x, P1.y); stepFx(dt); stepParts(dt);
}
function upPlayer(dt) {
  const c = P1; c.t += dt; for (let i = 0; i < 5; i++) c.cds[i] = Math.max(0, c.cds[i] - dt); c.inv -= dt; c.hurt -= dt; c.shield -= dt; c.regen = (c.regen || 0) - dt; c.regenK = (c.regenK || 0) - dt; c.atk = Math.min(1, c.atk + dt * 3.4);
  c.dodge = (c.dodge || 0) - dt; c.dodgeCd = (c.dodgeCd || 0) - dt; c.counter = (c.counter || 0) - dt; if (c.chain > 0 && (c.chainT -= dt) <= 0) c.chain = 0; c.fuseCd = (c.fuseCd || 0) - dt; if (c.fuse > 0 && (c.fuse -= dt) <= 0) endFuse(); if (c.fuse > 0 && Math.random() < dt * 14) part(c.x + rnd(-22, 22), c.y + rnd(0, 60), { vy: 2, life: .6, size: .16, c: '#ffd23f', z: rnd(-.3, .5) });
  if (c.form > 0 && (c.form -= dt) <= 0) endForm(); c.auraFx?.tick(); if (c.castT > 0 && (c.castT -= dt) <= 0) c.cast = null; const u = c.m.mat.u.uFlash; u.value = Math.max(0, u.value - dt * 5);
  let ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + stick.x, up = keys.up || stick.y > .45, down = keys.down || stick.y < -.5; ix = clamp(ix, -1, 1);
  if (P.auto && !c.dead && !UI.modal) { const a = autoPlay(dt); if (!ix && !up) { ix = a.ix; up = a.up; } } if (c.dead || c.cast || c.hurt > 0 || UI.modal) { ix = 0; up = false; }
  if (!P.auto && keys.atk && !UI.modal && !c.dead) useSkill(0);
  const v = 205 * (c.form > 0 ? 1.2 : 1); if (Math.abs(ix) > .15 && c.atk > .55) c.dir = Math.sign(ix); const fly = !c.on && up && c.air > .22 && c.ki > 0;
  if (c.hurt <= 0) c.vx += (ix * v * (fly ? 1.35 * (P.mount ? 1 + MOUNTS[P.mount].sp / 100 : 1) : 1) - c.vx) * Math.min(1, dt * 12); else c.vx *= 1 - dt * 5;
  if (c.on) { c.air = 0; if (up && !c.held) { c.vy = 330; c.on = false; c.held = 1; sfx('jump'); E.dust(c.x, c.y); } } else c.air += dt; if (!up) c.held = 0;
  if (fly) { c.vy += (150 - c.vy) * Math.min(1, dt * 7); if (!P.mount) c.ki -= ST.ki * .025 * dt; c.fly = .15; if (Math.random() < .5) part(c.x, c.y + 6, { vy: -2, life: .35, size: .2, c: RACES[P.race].up.aura, k: 1.4, z: rnd(-.1, .1) }); } else c.fly = (c.fly || 0) - dt;
  if (c.cast && !c.on) c.vy = 0; else if (!fly) c.vy -= 820 * dt * (down ? 1.8 : 1); if (down && c.on && c.y > gnd(c.x) + 5) { c.y -= 12; c.on = false; }
  if (c.dash) { const d = c.dash, k = Math.min(1, dt / d.t); c.x = lerp(c.x, d.x, k); c.y = lerp(c.y, d.y, k); c.vy = 0; c.vx = 0; if ((d.t -= dt) <= 0) c.dash = null; }
  c.x += c.vx * dt; c.y += c.vy * dt; const m = W.map; c.x = clamp(c.x, 24, m.w - 24); if (c.y > 520) { c.y = 520; c.vy = Math.min(0, c.vy); }
  const g = ground(c.x, c.y - Math.min(0, c.vy * dt), c.vy); if (c.y <= g || (c.on && c.y - g < 14 && c.vy <= 0)) { if (!c.on && c.vy < -260) E.dust(c.x, g, 5); c.y = g; c.vy = 0; c.on = true; } else c.on = false;
  if (c.on && Math.abs(c.vx) > 120 && Math.random() < dt * 9) E.dust(c.x - c.dir * 8, c.y, 1, .8);
  if (!c.dead) { if (c.regen <= 0) c.hp = Math.min(ST.hp, c.hp + ST.hp * (m.village ? .25 : .035) * dt); if (c.regenK <= 0 && !fly) c.ki = Math.min(ST.ki, c.ki + ST.ki * .075 * dt); }
  if (c.target && (c.target.dead || Math.abs(c.target.x - c.x) > 620)) c.target = null;
  const ride = mountStep(dt), st = c.dead ? 'dead' : c.hurt > 0 ? 'hurt' : c.on ? Math.abs(c.vx) > 25 ? 'run' : 'idle' : ride ? 'idle' : c.fly > 0 || c.dash ? 'fly' : 'jump'; c.m.dir = c.dir; c.m.pose({ state: st, t: c.t, atk: c.atk, combo: c.combo, sp: c.vx, vy: c.vy, cast: c.cast }, dt); c.m.root.position.set(c.x * S, c.y * S, 0);
  c.near = null; if (!c.dead) { for (const n of W.npcs) if (Math.abs(n.x - c.x) < 60) { if (!c.near || Math.abs(n.x - c.x) < Math.abs(c.near.x - c.x)) c.near = n; } for (const q of W.gates) if (Math.abs(q.x - c.x) < 48) { c.near = { gate: q, x: q.x, n: MAPS[q.to].n }; if ((q.side < 0 ? c.x < 32 && ix < 0 : c.x > m.w - 32 && ix > 0)) goGate(q); } }
}
let gateT = 0; function goGate(q) { if (performance.now() - gateT < 900) return; gateT = performance.now(); if (!canEnter(q.to)) { toast('Chưa mở. Làm tiếp nhiệm vụ chính để vào ' + MAPS[q.to].n, 'bad'); P1.x += -q.side * 40; return; } UI.fade(() => enterMap(q.to, q.side < 0 ? 'left' : 'right')); }
function interact() { const n = P1?.near; if (!n || UI.modal) return; if (n.gate) goGate(n.gate); else UI.npc(n.k); }
/* tự đánh */
function autoPlay(dt) {
  const c = P1, r = { ix: 0, up: false }; if (c.hp < ST.hp * .4 && P.it.hat) useItem('hat'); if (c.ki < ST.ki * .08 && P.it.hat > 3) useItem('hat');
  let t = alive(c.target) ? c.target : null; if (!t) t = c.target = nearest(3000); const lo = drops.find(d => d.k !== 'vang' && d.t > .6 && Math.abs(d.x - c.x) < 500); if (lo && (!t || distTo(t) > 80)) { r.ix = Math.sign(lo.x - c.x); return r; }
  if (!t) return r; const d = distTo(t); if (d < 380 && !c.cast) { for (let i = 4; i > 0; i--) { const s = SKILLS[P.race][i]; if (!P.sk[i] || c.cds[i] > 0 || c.ki < ST.ki * (s.ki + .12)) continue; if (s.t === 'heal' && c.hp > ST.hp * .6) continue; if (s.t === 'shield' && (d > 90 || c.hp > ST.hp * .8)) continue; if (s.t === 'form' && !t.boss && t.hp < ST.dmg * 8) continue; if (['bomb', 'nova', 'spikes'].includes(s.t) && !t.boss && t.hp < ST.dmg * 3) continue; if (['nova', 'stun', 'spikes'].includes(s.t) && d > s.range * .7) continue; if (s.t === 'beam' && (Math.abs(t.y + t.h / 2 - c.y - 36) > 40 + t.h / 2 || d > s.range * .85)) continue; if (d > (s.range || 999)) continue; useSkill(i); return r; } }
  if (d < 190) { if (c.cds[0] <= 0) useSkill(0); if (d > 190) r.ix = Math.sign(t.x - c.x); } else { r.ix = Math.sign(t.x - c.x); if (t.y > c.y + 120) r.up = true; } return r;
}
function foeBase(f, dt) { f.t += dt; f.cd -= dt; f.stun -= dt; f.hurt -= dt; f.aggro = (f.aggro || 0) - dt; f.atk = Math.min(1, f.atk + dt * (f.boss ? 2 : 2.4)); f.flash = Math.max(0, (f.flash || 0) - dt * 7); f.m.mat.u.uFlash.value = f.flash * .65; f.grow = Math.min(1, f.grow + dt * 3); if (f.dead) { f.dt += dt; const k = Math.max(.01, 1 - f.dt * (f.boss ? .9 : 2.6)); f.m.root.scale.setScalar((f.scale || 1) * k); f.m.root.position.y += dt * .6; if (k <= .02) { f.m.dispose(); foes.splice(foes.indexOf(f), 1); } return true; } f.m.root.scale.setScalar(f.scale * (.2 + .8 * f.grow) * (f.boss ? 1 : 1.05)); if (f.stun > 0 && Math.random() < dt * 8) part(f.x + rnd(-16, 16), f.y + f.h + 8, { life: .5, size: .16, c: '#fff3a0' }); return false; }
const mainFoe = f => pet && !pet.dead && Math.abs(pet.x - f.x) < Math.abs(P1.x - f.x) - 30 && f.hitBy === 'pet' ? pet : P1;
function upMob(f, dt) {
  if (foeBase(f, dt)) return; const T = mainFoe(f), dx = T.x - f.x, ad = Math.abs(dx), dy = T.y - f.y, see = !P1.dead && !UI.modal && (f.aggro > 0 || (ad < (f.angry ? 300 : 90) && Math.abs(dy) < 150)); let want = 0;
  const ranged = f.kind === 'drone' || f.kind === 'wisp', reach = ranged ? 230 : 34 + f.r;
  if (f.stun > 0) want = 0; else if (see) { f.dir = Math.sign(dx) || 1; if (ad > reach * .85) want = f.dir * (f.angry ? 118 : 82) * (f.sp || 1); if (ad < reach && Math.abs(dy) < (ranged ? 240 : 70) && f.cd <= 0) { f.cd = rnd(1.5, 2.3); f.atk = 0; if (ranged) after(.2, () => { if (f.dead) return; const a = Math.atan2(T.y + 34 - f.y - 10, T.x - f.x); shoot({ foe: 1, x: f.x + f.dir * 14, y: f.y + 10, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, r: 7, dmg: f.dmg, life: 1.6, c: MOBS[f.id][3] }); }); else after(.22, () => { if (!f.dead && f.stun <= 0 && Math.abs(T.x - f.x) < reach + 16 && Math.abs(T.y - f.y) < 62) T === P1 ? hitMe(f.dmg, f.dir) : hitPet(f.dmg); }); } }
  else { f.wait -= dt; if (f.wait < -1.6) { f.wait = rnd(1, 3); f.dir = f.x > f.home + 90 ? -1 : f.x < f.home - 90 ? 1 : pick([-1, 1]); } if (f.wait < 0) want = f.dir * 38; }
  f.vx += (want - f.vx) * Math.min(1, dt * 6); f.x = clamp(f.x + f.vx * dt, 90, W.map.w - 90); if (f.fly) { const ty = see ? Math.max(gnd(f.x) + 34, T.y + (ranged ? 60 : 14)) : gnd(f.x) + f.fy; f.y += (ty - f.y) * Math.min(1, dt * 2); } else f.y = gnd(f.x);
  f.m.dir = f.dir; f.m.pose({ t: f.t, moving: Math.abs(f.vx) > 12, atk: f.atk, fly: f.fly, hurt: f.hurt, stun: f.stun }, dt); f.m.root.position.set(f.x * S, f.y * S + (f.fly ? .2 : 0), 0);
}
const warn = (x, y, r, t) => { const m = new T3.Mesh(gRing, energyMat('#ff3c4a', 3, 1.8)); m.position.set(x * S, y * S + .06, 0); m.rotation.x = -Math.PI / 2; fx(m, t, k => { m.scale.setScalar(r * S * (.3 + .7 * k)); m.material.uniforms.a.value = .5 + .5 * Math.sin(k * 30); }); };
function bossSee(f) { const s = !P1.dead && !UI.modal && (Math.abs(P1.x - f.x) < 460 || f.aggro > 0); if (s && P1.boss !== f) { P1.boss = f; if (!f.met) { f.met = 1; sfx('roar'); shake(.35); UI.banner(f.n, f.c); } } if (!s && P1.boss === f && Math.abs(P1.x - f.x) > 620) { P1.boss = null; f.hp = Math.min(f.max, f.hp + f.max * .1); } return s; }
/* boss khổng lồ: nhảy dậm, húc, phun đạn */
function upGiant(f, dt) {
  if (foeBase(f, dt)) return; const see = bossSee(f), rage = f.hp < f.max * .4 ? 1.45 : 1, dx = P1.x - f.x, ad = Math.abs(dx); let want = 0;
  if (f.stun <= 0 && f.act) { f.act.t += dt; const a = f.act; if (a.k === 'jump') { const k = a.t / .75; f.x = lerp(a.x, a.tx, clamp(k, 0, 1)); f.y = gnd(f.x) + Math.sin(clamp(k, 0, 1) * Math.PI) * 170; if (k >= 1) { f.act = null; f.y = gnd(f.x); E.boom(f.x, f.y + 10, f.c, 130); sfx('boom'); shake(.5); if (Math.abs(P1.x - f.x) < 140 && P1.y - gnd(P1.x) < 50) hitMe(f.dmg * 1.3, Math.sign(P1.x - f.x), { big: 1 }); if (pet && Math.abs(pet.x - f.x) < 140) hitPet(f.dmg); } } else if (a.k === 'rush') { f.x = clamp(f.x + a.d * 430 * rage * dt, 100, W.map.w - 100); f.y = gnd(f.x); if (Math.random() < .6) E.dust(f.x, f.y, 2); if (!a.h && Math.abs(P1.x - f.x) < f.r + 24 && P1.y - f.y < f.h) { a.h = 1; hitMe(f.dmg * 1.15, a.d, { big: 1 }); } if (a.t > .8) f.act = null; } }
  else if (see && f.stun <= 0) { f.dir = Math.sign(dx) || 1; if (ad > f.r + 46) want = f.dir * 80 * rage; if (f.cd <= 0) { f.cd = 2.5 / rage; const k = pick(ad < 120 ? ['jump', 'bite', 'bite', 'spit'] : ['jump', 'rush', 'spit']); if (k === 'bite') { f.atk = 0; after(.25, () => { if (!f.dead && Math.abs(P1.x - f.x) < f.r + 62 && P1.y - f.y < f.h + 10) hitMe(f.dmg, f.dir, { big: 1 }); }); } if (k === 'jump') { const tx = clamp(P1.x, 120, W.map.w - 120); warn(tx, gnd(tx), 140, .75); f.act = { k, t: 0, x: f.x, tx }; f.atk = .2; } if (k === 'rush') { f.atk = 0; warn(f.x + f.dir * 70, gnd(f.x), 70, .45); after(.45, () => { if (!f.dead) f.act = { k, t: 0, d: f.dir }; }); } if (k === 'spit') { f.atk = 0; for (let i = 0; i < 5 * rage; i++) after(.2 + i * .1, () => { if (f.dead) return; const a = Math.atan2(P1.y + 34 - f.y - f.h * .6, P1.x - f.x) + (i - 2) * .16; shoot({ foe: 1, x: f.x + f.dir * f.r, y: f.y + f.h * .6, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 10, dmg: f.dmg * .55, life: 2, c: f.c }); sfx('shot'); }); } } }
  if (!f.act) { f.vx += (want - f.vx) * Math.min(1, dt * 5); f.x = clamp(f.x + f.vx * dt, 100, W.map.w - 100); f.y = gnd(f.x); } f.m.dir = f.dir; f.m.pose({ t: f.t, moving: Math.abs(f.vx) > 12 || f.act?.k === 'rush', atk: f.atk, hurt: f.hurt * .3, stun: f.stun }, dt); f.m.root.position.set(f.x * S, f.y * S, -.2);
}
/* boss dạng người: đấm, lướt, đạn chùm, luồng, nổ */
function upBoss(f, dt) {
  if (foeBase(f, dt)) { return; } const see = bossSee(f), rage = f.hp < f.max * .4 ? 1.5 : 1, dx = P1.x - f.x, ad = Math.abs(dx); let want = 0; f.castT = (f.castT || 0) - dt; if (f.castT <= 0) f.cast = null; if (rage > 1 && !f.raged) { f.raged = 1; f.fxA = E.aura(f, f.c); sfx('form'); E.boom(f.x, f.y + f.h / 2, f.c, 130); toast(f.n + ' nổi giận!', 'bad'); f.m.mat.u.uRimK.value = 1.4; } if (f.fxA) f.fxA.tick();
  const ty = see ? Math.max(gnd(f.x), P1.y > gnd(P1.x) + 60 ? P1.y - 6 : gnd(f.x)) : gnd(f.x);
  if (see && f.stun <= 0 && !f.cast && !f.dash) { f.dir = Math.sign(dx) || 1; if (ad > 70) want = f.dir * 135 * rage; if (f.cd <= 0) {
    const near = ad < 95 && Math.abs(P1.y - f.y) < 80, k = pick(near ? ['punch', 'punch', 'nova'] : ['dash', 'dash', 'bolts', 'beam']); f.cd = rnd(1.1, 1.8) / rage;
    if (k === 'punch') for (let i = 0; i < 3; i++) after(i * .24, () => { if (f.dead || f.stun > 0) return; f.atk = 0; f.combo++; sfx('swing'); after(.1, () => { if (Math.abs(P1.x - f.x) < 84 + f.r && Math.abs(P1.y - f.y) < 90) hitMe(f.dmg * .5, f.dir, { big: i === 2 }); }); });
    if (k === 'dash') { warn(P1.x, P1.y, 46, .35); f.cast = 'charge'; f.castT = .35; const tx = P1.x - f.dir * 46, yy = P1.y; after(.35, () => { if (f.dead) return; f.dash = { x: tx, y: Math.max(gnd(tx), yy), t: .16 }; f.atk = 0; f.combo = 2; after(.18, () => { if (Math.abs(P1.x - f.x) < 80 && Math.abs(P1.y - f.y) < 74) hitMe(f.dmg, f.dir, { big: 1 }); }); }); }
    if (k === 'bolts') { f.cast = 'beam'; f.castT = .6; const n = rage > 1 ? 9 : 6; for (let i = 0; i < n; i++) after(.12 + i * .08, () => { if (f.dead) return; const a = Math.atan2(P1.y + 34 - f.y - f.h * .55, P1.x - f.x) + rnd(-.28, .28); shoot({ foe: 1, x: f.x + f.dir * 30, y: f.y + f.h * .55, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, r: 9, dmg: f.dmg * .4, life: 1.8, c: f.c }); sfx('shot'); }); }
    if (k === 'beam') { f.cast = 'charge'; f.castT = .65; const d = f.dir; light(f.x, f.y + 50, f.c, 60, .7); const ln = new T3.Mesh(gBeam, energyMat('#ff3c4a', 1, .8)); fx(ln, .65, () => { ln.position.set((f.x + d * 24) * S, (f.y + 37 * f.scale) * S, .1); ln.rotation.z = -Math.PI / 2 * d; ln.scale.set(.03, 460 * S, .03); }); after(.65, () => { if (f.dead) return; f.cast = 'beam'; f.castT = .6; E.beam(f, d, 460, f.c, 17, .6); sfx('beam'); shake(.35); let h = 0; for (let i = 0; i < 5; i++) after(i * .1, () => { const q = (P1.x - f.x) * d; if (!h && q > -10 && q < 470 && Math.abs(P1.y + 34 - f.y - 37 * f.scale) < 50) { h = 1; hitMe(f.dmg * 1.35, d, { big: 1 }); } }); }); }
    if (k === 'nova') { f.cast = 'charge'; f.castT = .7; warn(f.x, gnd(f.x), 170, .7); after(.7, () => { if (f.dead) return; E.boom(f.x, f.y + f.h / 2, f.c, 170); sfx('boom'); if (Math.hypot(P1.x - f.x, P1.y - f.y) < 180) hitMe(f.dmg * 1.25, Math.sign(P1.x - f.x), { big: 1 }); if (pet && Math.abs(pet.x - f.x) < 170) hitPet(f.dmg); }); } } }
  if (f.dash) { const k = Math.min(1, dt / f.dash.t); f.x = lerp(f.x, f.dash.x, k); f.y = lerp(f.y, f.dash.y, k); part(f.x, f.y + 40, { life: .3, size: .7, c: f.c, k: 1 }); if ((f.dash.t -= dt) <= 0) f.dash = null; } else { f.vx += (want - f.vx) * Math.min(1, dt * 6); f.x = clamp(f.x + f.vx * dt, 80, W.map.w - 80); if (!f.cast) f.y += (ty - f.y) * Math.min(1, dt * 3.5); }
  const air = f.y > gnd(f.x) + 14; f.m.dir = f.dir; f.m.pose({ state: f.hurt > .1 && f.stun > 0 ? 'hurt' : air ? 'fly' : Math.abs(f.vx) > 25 ? 'run' : 'idle', t: f.t, atk: f.atk, combo: f.combo, sp: f.vx, cast: f.cast }, dt); f.m.root.position.set(f.x * S, f.y * S, -.1);
}
const oldKill = killFoe; killFoe = f => { if (f.fxA) { f.fxA.off(); f.fxA = null; } oldKill(f); };
function upPet(dt) {
  const p = pet, st = petStat(); p.t += dt; p.cd -= dt; p.atk = Math.min(1, p.atk + dt * 3.2); p.regen = (p.regen || 0) - dt; if (p.dead) { p.dead -= dt; if (p.dead <= 0) { p.dead = 0; p.hp = st.hp; E.levelUp(p, '#8fe6ff'); } p.m.pose({ state: 'dead', t: p.t, atk: 1, sp: 0 }, dt); p.m.root.position.set(p.x * S, gnd(p.x) * S, -.5); return; }
  if (p.regen < 0) p.hp = Math.min(st.hp, p.hp + st.hp * .06 * dt); let t = P.pet.mode === 'danh' && !UI.modal ? alive(p.tg) && Math.abs(p.tg.x - P1.x) < 460 ? p.tg : alive(P1.target) && Math.abs(P1.target.x - P1.x) < 400 ? P1.target : nearest(320, p) : null; p.tg = t; let gx = P1.x - P1.dir * 58, gy = P1.y; if (t) { gx = t.x - Math.sign(t.x - p.x) * (t.r + 26); gy = t.fly ? t.y : Math.max(t.y, gnd(gx)); }
  const dx = gx - p.x; if (Math.abs(P1.x - p.x) > 700) { p.x = P1.x - 50; p.y = P1.y; } p.vx += ((Math.abs(dx) > 14 ? Math.sign(dx) * Math.min(300, Math.abs(dx) * 4) : 0) - p.vx) * Math.min(1, dt * 9); p.x += p.vx * dt; const g = gnd(p.x); p.y += (Math.max(g, gy) - p.y) * Math.min(1, dt * 6); if (p.y < g) p.y = g; if (Math.abs(p.vx) > 30) p.dir = Math.sign(p.vx); else p.dir = t ? Math.sign(t.x - p.x) || 1 : P1.dir;
  if (t && p.cd <= 0) { if (Math.abs(t.x - p.x) < t.r + 52 && Math.abs(t.y - p.y) < 80) { p.cd = .75; p.atk = 0; p.combo++; after(.1, () => { if (alive(t)) { t.hitBy = 'pet'; hitFoe(t, st.dmg, { pet: 1, c: '#8fe6ff', kb: 30 }); } }); } else if (P.pet.sm > 40000 && Math.abs(t.x - p.x) < 320) { p.cd = 1.4; p.atk = 0; const a = Math.atan2(t.y + t.h / 2 - p.y - 30, t.x - p.x); shoot({ pet: 1, x: p.x, y: p.y + 30, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, r: 7, dmg: st.dmg * 1.5, pierce: 1, life: 1, c: '#8fe6ff' }); } }
  p.m.dir = p.dir; p.m.pose({ state: p.y > g + 14 ? 'fly' : Math.abs(p.vx) > 40 ? 'run' : 'idle', t: p.t, atk: p.atk, combo: p.combo, sp: p.vx }, dt); p.m.root.position.set(p.x * S, p.y * S, -.55);
}
function upShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.t += dt; let end = s.t > s.life; if (s.home && alive(s.home)) { const a = Math.atan2(s.home.y + s.home.h / 2 - s.y, s.home.x - s.x), sp = 520; s.vx += (Math.cos(a) * sp - s.vx) * Math.min(1, dt * 7); s.vy += (Math.sin(a) * sp - s.vy) * Math.min(1, dt * 7); }
    s.x += s.vx * dt; s.y += s.vy * dt; const c = s.pc || (s.pc = col(s.c, 2)); if (!s.tr) { s.tr = trail(s.c, s.spiral ? 15 : s.r * 1.25, 12); if (s.fire) { const m = s.f.mesh; m.material.uniforms.mode.value = 9; m.scale.multiplyScalar(1.6); } } s.tr.add(s.x, s.y); if (s.fire) s.f.mesh.rotation.x += dt * 9; if (Math.random() < dt * 26) spark(s.x, s.y, s.c, 1, 6, { a: Math.atan2(-s.vy, -s.vx), w: .5, g: 2 }); if (s.spiral) for (const k of [0, Math.PI]) { const a = s.t * 30 + k; part(s.x, s.y + Math.sin(a) * 12, { z: Math.cos(a) * .3, life: .35, size: .22, col: c }); } 
    if (s.foe) { if (!P1.dead && Math.hypot(P1.x - s.x, P1.y + 34 - s.y) < 26 + s.r) { hitMe(s.dmg, Math.sign(s.vx)); end = 1; } else if (pet && !pet.dead && Math.hypot(pet.x - s.x, pet.y + 28 - s.y) < 22) { hitPet(s.dmg); end = 1; } } else for (const f of foes) if (!f.dead && !s.hits.has(f) && Math.hypot(f.x - s.x, f.y + f.h / 2 - s.y) < f.r + s.r + 8) { s.hits.add(f); hitFoe(f, s.dmg, { c: s.c, dir: Math.sign(s.vx), pet: s.pet }); if (--s.pierce <= 0) { end = 1; break; } }
    if (s.y < gnd(s.x)) end = 1; if (end) { s.tr?.end(); spark(s.x, s.y, s.c, 8, 10); E.flash(s.x, s.y, s.c, s.fire ? 62 : 38, .16); if (s.fire) E.wave(s.x, s.y, s.c, 56, .28); scene.remove(s.f.mesh); s.f.mesh.material.dispose(); shots.splice(i, 1); } else s.f.mesh.position.set(s.x * S, s.y * S, .1);
  }
}
function upDrops(dt) { for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt; const dx = P1.x - d.x, dy = P1.y + 30 - d.y, r = Math.hypot(dx, dy); if (d.t > .55 && r < 150 && !P1.dead) { d.x += dx / r * 520 * dt; d.y += dy / r * 520 * dt; if (r < 26) { pickup(d); scene.remove(d.m); drops.splice(i, 1); continue; } } else { d.vy -= 700 * dt; d.x = clamp(d.x + d.vx * dt, 40, W.map.w - 40); d.y += d.vy * dt; const g = gnd(d.x) + 14; if (d.y < g) { d.y = g; d.vy *= -.4; d.vx *= .5; } if (d.k !== 'vang' && Math.random() < dt * 5) part(d.x + rnd(-8, 8), d.y, { vy: 1.5, life: .6, size: .12, c: d.k === 'gear' ? RARE[d.d.rar][1] : '#ffe9a0' }); } d.m.position.set(d.x * S, d.y * S + Math.sin(d.t * 3) * .05, .25); d.m.rotation.y = d.t * 2.4; if (d.t > 45) { scene.remove(d.m); drops.splice(i, 1); } } }
/* Thợ Săn Ngọc ghé ngẫu nhiên */
function upRoam(dt) { if (!W.map.mobs || W.map.tier < 1) return; if ((roamT -= dt) > 0) return; roamT = rnd(170, 280); if (foes.some(f => f.id === 'thosan')) return; const x = clamp(P1.x + pick([-1, 1]) * 420, 200, W.map.w - 200); spawnBoss('thosan', x, W.map.tier + .4); foes.at(-1).aggro = 20; toast('Thợ Săn Ngọc xuất hiện gần đây, hạ hắn để đoạt ngọc!', 'bad'); }
/* Tháp */
function upTower(dt) {
  if (P1.dead || UI.modal) return; if (tower.on) { if (!foes.some(f => !f.dead) && !timers.some(t => t.spawn && t.e === epoch)) { tower.on = 0; tower.t = 1.6; const f = tower.f, t = (f - 1) * .4, g = Math.round(F.mobGold(t) * 5); P.gold += g; gainExp(F.mobTn(t) * 2.5); if (f % 5 === 0) { P.it.da += 2; P.gem += 1; addGear(mkGear(pick(Object.keys(SLOTS)), t, f % 10 ? 1 : 2)); } if (f > P.tower) { P.tower = f; ev('tower'); } toast(`Qua tầng ${f}: +${fmt(g)} vàng`, 'good'); sfx('up'); save(); if (f % 3 === 0) after(1, () => !P1.dead && tower && UI.bless()); } return; }
  if ((tower.t -= dt) > 0) return; tower.f++; tower.on = 1; const f = tower.f, t = (f - 1) * .4, w = W.map.w; UI.banner('Tầng ' + f); UI.place();
  if (f % 5 === 0) { const ids = ['cuachua', 'namvuong', 'golem', 'kenken', 'thosan', 'bangde', 'hacdieu']; spawnBoss(ids[Math.min(6, Math.floor(f / 5) - 1)] || pick(ids), w - 250, t, { max: F.mobHp(t) * 26, hp: F.mobHp(t) * 26 }); foes.at(-1).aggro = 99; } else { const pool = Object.keys(MOBS).slice(clamp(Math.floor(f * .8) - 3, 0, 18), clamp(Math.floor(f * .8) + 4, 5, 28)); for (let i = 0, n = Math.min(9, 4 + Math.floor(f / 6)); i < n; i++) { const b = spawnMob(pick(pool), rnd(420, w - 120), t); b.aggro = 60; } }
}
/* Võ Đài */
let arena = null;
function upArena(dt) {
  if (P1.dead || UI.modal) return; if (arena.on) { if (foes.some(f => !f.dead)) return; arena.on = 0; arena.t = 2.6; heal(ST.hp * .4); P1.ki = ST.ki; const t = UI.shopT(), g = Math.round(F.mobGold(t) * 10 * arena.r); P.gold += g; toast(`Thắng vòng ${arena.r}: +${fmt(g)} vàng`, 'good'); for (let i = 0; i < 40; i++) part(P1.x + rnd(-260, 260), 260 + rnd(80), { vy: -1.5, life: 3, size: .16, c: pick(['#ff5a5a', '#ffd23f', '#5fb8ff', '#7ddc6a', '#ff9ac0']), k: 1, sway: 1.2, solid: 1, z: rnd(-2, 2) }); if (arena.r >= 8) { arena.win = 1; P.champ++; P.gem += 12; P.it.da += 10; if (!P.mounts.includes('kiem')) { P.mounts.push('kiem'); P.mount = 'kiem'; toast('Nhận thú cưỡi Phi Kiếm', 'good'); } sfx('level'); after(1.6, () => UI.champ()); } save(); return; }
  if (arena.win || (arena.t -= dt) > 0) return; const [n, look, c] = FIGHTERS[arena.r++], t = UI.shopT() - .6 + arena.r * .16, hp = F.mobHp(t) * (12 + arena.r * 2); arena.on = 1; BOSSES.ds = { n, s: 1.12, col: c, look }; UI.banner(`Vòng ${arena.r}: ${n}`, c); UI.place(); spawnBoss('ds', 720, t, { max: hp, hp, dmg: F.mobDmg(t) * 1.5 }); foes.at(-1).aggro = 99;
}
/* Rồng Mây */
let dragon = null;
function summonDragon() { UI.modal = 'dragon'; P1.vx = 0; sfx('roar'); const u = sky.material.uniforms.storm, l0 = rtLight.intensity, h0 = hemi.intensity; let t = 0; dragon = makeDragon(); dragon.root.position.set(670 * S, 13, -9); scene.add(dragon.root); dragon.root.updateMatrixWorld(); dragon.tick(0); E.levelUp({ x: 670, y: 20 }, '#ffd23f'); dragon.step = dt => { t += dt; const k = smooth(0, 2.6, t); u.value = k; rtLight.intensity = l0 * (1 - k * .6); hemi.intensity = h0 * (1 - k * .45); dragon.root.position.y = 15 - k * 13.6; if (Math.random() < dt * 3) { sfx('boom'); light(670 + rnd(-200, 200), 200, '#bfe0ff', 150, .25); } dragon.tick(G.time); if (t > 3 && !dragon.ask) { dragon.ask = 1; UI.wish(); } if (dragon.leave) { dragon.lt = (dragon.lt || 0) + dt; dragon.root.position.y += dragon.lt * 22; const q = Math.max(0, 1 - dragon.lt / 1.6); u.value = q; if (dragon.lt > 1.6) { rtLight.intensity = l0; hemi.intensity = h0; u.value = 0; dragon.dispose(); dragon = null; UI.modal = null; } } }; }

/* ---------- Camera ---------- */
const camS = { x: 0, y: 0, d: 15 };
function camSnap() { camS.x = P1.x; camS.y = P1.y; }
/* khớp tâm bóng đổ vào lưới điểm ảnh của bản đồ bóng: mép bóng không rung khi máy quay trượt */
const SX = new V3(), SY = new V3(), SZ = new V3(-9, 18, 12).normalize(); SX.crossVectors(new V3(0, 1, 0), SZ).normalize(); SY.crossVectors(SZ, SX);
function snapSun(x, y) { const tx = 34 / rtLight.shadow.mapSize.x, ty = 22 / rtLight.shadow.mapSize.y, a = x * SX.x + y * SX.y, b = x * SY.x + y * SY.y, da = Math.round(a / tx) * tx - a, db = Math.round(b / ty) * ty - b; return [x + SX.x * da + SY.x * db, y + SX.y * da + SY.y * db, SX.z * da + SY.z * db]; }
function camStep(dt) {
  const as = innerWidth / innerHeight, half = Math.tan(cam.fov * Math.PI / 360), D = Math.max(14.2, Math.min(27, 9.8 / (2 * half * as))), vw = D * half * as / S; const w = W.map.w; let tx = P1.x + P1.dir * 34, ty = P1.y; if (P1.boss && !P1.boss.dead) { tx = lerp(tx, P1.boss.x, as < 1 ? .48 : .28); }
  if (dragon) { tx = 670; ty = 70; } tx = clamp(tx, Math.min(vw - 60, w / 2), Math.max(w - vw + 60, w / 2)); const k = 1 - Math.exp(-dt * 4.5); camS.x += (tx - camS.x) * k; camS.y += (ty - camS.y) * k; camS.d += ((dragon ? D * 1.35 : D * (1 - Math.min(.13, (G.zoom || 0) * .16))) - camS.d) * k; G.shake = Math.max(0, G.shake - dt * 1.3); const s = G.shake * G.shake * 1.6, sx = Math.sin(G.time * 71) * s, sy = Math.cos(G.time * 83) * s, x = camS.x * S, y = camS.y * S, tall = as < 1 ? .4 : 1.75;
  cam.position.set(x + sx, y + 3.3 + sy + (camS.d - 14) * .12, camS.d); cam.lookAt(x + sx * .6, y + tall + sy * .6 + (dragon ? 1.4 : 0), 0); const th = W.th, off = camS.d - 14; scene.fog.near = (th.dark ? 22 : 30) + off; scene.fog.far = (th.dark ? 105 : 185) + off;
  sky.position.copy(cam.position); const [lx, ly, lz] = snapSun(x, y); rtLight.position.set(lx - 9, ly + 18, lz + 12); rtLight.target.position.set(lx, ly, lz);
  pMat.uniforms.h.value = R3.domElement.height / 2 / half; G.flash = Math.max(0, G.flash - dt * 1.8); G.hurt = Math.max(0, (G.hurt || 0) - dt * 1.6); const u = grade.uniforms; u.flash.value = G.flash * .8; u.hurt.value = Math.max(G.hurt, P1.hp < ST.hp * .25 && !P1.dead ? .35 + .15 * Math.sin(G.time * 6) : 0); u.ab.value = G.shake * .06;
}
