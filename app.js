/* 식스 앤 세븐 — 손(웹캠 손 추적, 선택) 또는 마우스로 숫자 6과 7을 저글링하는 AR 게임
 * 서버 없이 브라우저에서 Gemini REST API를 직접 호출합니다(키가 없어도 게임은 전부 플레이 가능).
 * Gemini: ① 미션 세트 생성 ② 6·7 픽셀 스프라이트 디자인(팔레트 + 픽셀 행 JSON). */
(() => {
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const API = "https://generativelanguage.googleapis.com/v1beta/models/";
const Q = new URLSearchParams(location.search);
const DEMO = Q.has("demo");
const state = {
  lang: Q.get("lang") || localStorage.getItem("sixseven.lang") || "ko",
  key: localStorage.getItem("sixseven.key") || "",
  model: localStorage.getItem("sixseven.model") || "gemini-4-neon",
  sound: localStorage.getItem("sixseven.sound") !== "off",
  best: +localStorage.getItem("sixseven.best") || 0,
};
if (!I18N[state.lang]) state.lang = "ko";
const t = (k, v = {}) => String(I18N[state.lang][k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("on"), 2800); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Gemini ---------- */
async function gemini(text, schema, temperature = 0.9) {
  if (!state.key) throw new Error(t("needKey"));
  const body = { contents: [{ role: "user", parts: [{ text }] }], generationConfig: { temperature } };
  if (schema) Object.assign(body.generationConfig, { responseMimeType: "application/json", responseSchema: schema });
  const r = await fetch(API + encodeURIComponent(state.model) + ":generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": state.key }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || r.statusText);
  const out = j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  return schema ? JSON.parse(out) : out;
}
const MTYPES = ["juggles", "alt_chain", "six_hits", "seven_hits", "high_toss", "no_drop", "both_air"];
const MISSION_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    hype: { type: "STRING", description: "MC의 짧은 응원 한마디" },
    missions: { type: "ARRAY", minItems: 3, maxItems: 4, items: { type: "OBJECT", properties: { type: { type: "STRING", enum: MTYPES }, target: { type: "INTEGER" }, text: { type: "STRING" } }, required: ["type", "target", "text"] } },
  },
  required: ["title", "hype", "missions"],
};
const SPRITE = { type: "OBJECT", properties: { palette: { type: "ARRAY", minItems: 2, maxItems: 6, items: { type: "STRING" } }, rows: { type: "ARRAY", minItems: 12, maxItems: 20, items: { type: "STRING" } } }, required: ["palette", "rows"] };
const SKIN_SCHEMA = { type: "OBJECT", properties: { name: { type: "STRING" }, cheer: { type: "STRING" }, six: SPRITE, seven: SPRITE }, required: ["name", "cheer", "six", "seven"] };

/* ---------- 사운드 ---------- */
let AC = null;
function tone(f, d, type = "square", vol = 0.1, slide = 0, delay = 0) {
  if (!state.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
  } catch { /* 오디오 미지원 */ }
}
const SFX = {
  hit6: (k) => tone(523 * Math.pow(1.06, Math.min(k, 12)), 0.1, "square", 0.08, 120), hit7: (k) => tone(659 * Math.pow(1.06, Math.min(k, 12)), 0.1, "triangle", 0.12, 160),
  pair: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.08, "square", 0.06, 0, i * 0.05)), drop: () => tone(200, 0.35, "sawtooth", 0.1, -120),
  mission: () => [659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.1, "square", 0.07, 0, i * 0.07)), end: () => [523, 392, 523, 784].forEach((f, i) => tone(f, 0.16, "triangle", 0.12, 0, i * 0.14)),
  count: () => tone(440, 0.1, "square", 0.07),
};

/* ---------- 스프라이트(픽셀 그리드) ---------- */
const FONT = {
  6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
};
// 기본 스킨: 둥근 몸 + 흰 숫자(2배) + 볼터치
function makeBall(n, body, rim, glyph, cheek, deco) {
  const S = 18, rows = [];
  for (let y = 0; y < S; y++) {
    let line = "";
    for (let x = 0; x < S; x++) {
      const d = Math.hypot(x - 8.5, y - 8.5);
      let ch = d <= 8.6 ? (d > 7.4 ? "2" : "1") : ".";
      const gx = Math.floor((x - 4) / 2), gy = Math.floor((y - 2) / 2);
      if (ch !== "." && gx >= 0 && gx < 5 && gy >= 0 && gy < 7 && x >= 4 && y >= 2 && FONT[n][gy][gx] === "#") ch = "3";
      if (ch === "1" && (y === 10 || y === 11) && (x === 2 || x === 3 || x === 14 || x === 15)) ch = "4";
      if (deco && ch === "1") ch = deco(x, y) || ch;
      line += ch;
    }
    rows.push(line);
  }
  return { palette: [body, rim, glyph, cheek, "#1f1640", "#ffffff"], rows };
}
const SKINS = {
  classic: { name: { ko: "기본 숫자공", en: "Classic number balls" }, cheer: { ko: "6! 7! 준비됐지?", en: "6! 7! Ready?" },
    six: makeBall(6, "#ff5c7a", "#c9304e", "#ffffff", "#ffb3c1"), seven: makeBall(7, "#14b8a6", "#0b7f73", "#ffffff", "#a7f3e8") },
  melon: { name: { ko: "수박 6·7", en: "Watermelon 6·7" }, cheer: { ko: "씨 뱉지 말고 튕겨! 🍉", en: "Don't spit the seeds — bounce! 🍉" },
    six: makeBall(6, "#ff4d5e", "#2e9e4f", "#ffffff", "#ff9aa5", (x, y) => ((x * 7 + y * 5) % 11 === 0 ? "5" : null)),
    seven: makeBall(7, "#7ed957", "#2e7d32", "#fff6d5", "#c5f5a0", (x, y) => (x % 4 === 0 ? "2" : null)) },
  robot: { name: { ko: "로봇 6·7", en: "Robot 6·7" }, cheer: { ko: "삐빅! 저글링 모드 가동 🤖", en: "Beep boop! Juggle mode on 🤖" },
    six: makeBall(6, "#9aa5b1", "#5b6470", "#67e8f9", "#f97316", (x, y) => ((x === 5 || x === 12) && y === 15 ? "5" : null)),
    seven: makeBall(7, "#c0c7d0", "#6b7280", "#fde047", "#f97316", (x, y) => ((x + y) % 6 === 0 ? "2" : null)) },
  space: { name: { ko: "우주 6·7", en: "Cosmic 6·7" }, cheer: { ko: "무중력에서도 떨어지면 안 돼! 🚀", en: "Even in zero-g, don't drop it! 🚀" },
    six: makeBall(6, "#4c1d95", "#2e1065", "#fde68a", "#f472b6", (x, y) => ((x * 3 + y * 7) % 13 === 0 ? "6" : null)),
    seven: makeBall(7, "#1e3a8a", "#172554", "#a5f3fc", "#f472b6", (x, y) => ((x * 5 + y * 3) % 13 === 0 ? "6" : null)) },
};
const skinName = (s) => (typeof s.name === "string" ? s.name : s.name[state.lang] || s.name.ko);
let skin = SKINS.classic;
const spriteCache = new Map();
function spriteCanvas(sp) {
  if (spriteCache.has(sp)) return spriteCache.get(sp);
  const w = Math.max(...sp.rows.map((r) => r.length)), h = sp.rows.length, c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d");
  sp.rows.forEach((r, y) => [...r].forEach((ch, q) => { const k = ch.charCodeAt(0) - 49; if (k >= 0 && k < sp.palette.length) { x.fillStyle = sp.palette[k]; x.fillRect(q, y, 1, 1); } }));
  spriteCache.set(sp, c); return c;
}
function normSprite(s) {
  const pal = (s?.palette || []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6);
  let rows = (s?.rows || []).map((r) => String(r).replace(/[^.1-6]/g, ".")).slice(0, 20);
  const w = Math.min(20, Math.max(0, ...rows.map((r) => r.length)));
  rows = rows.map((r) => r.slice(0, w).padEnd(w, "."));
  if (pal.length < 2 || rows.length < 8 || w < 8) throw new Error("bad sprite");
  return { palette: pal, rows };
}
function renderSkinPreview() {
  for (const [id, sp] of [["#prev6", skin.six], ["#prev7", skin.seven]]) {
    const c = $(id).getContext("2d"); c.clearRect(0, 0, 60, 60); c.imageSmoothingEnabled = false;
    const s = spriteCanvas(sp), k = Math.floor(56 / Math.max(s.width, s.height)); c.drawImage(s, (60 - s.width * k) / 2, (60 - s.height * k) / 2, s.width * k, s.height * k);
  }
  $("#skinName").textContent = skinName(skin); $("#skinCheer").textContent = typeof skin.cheer === "string" ? skin.cheer : skin.cheer[state.lang];
}

/* ---------- 게임 ---------- */
const cv = $("#cv"), g = cv.getContext("2d"), video = $("#cam");
let LW = 1280, LH = 800;
const GRAV = 1500, BR = 50, ROUND = 60;
const G = { mode: "menu", t: 0, time: ROUND, score: 0, hearts: 3, balls: [], pops: [], juggles: 0, chain: 0, bestChain: 0, lastN: null, six: 0, seven: 0, high: 0, noDrop: 0, bothAir: 0, bestNoDrop: 0, bestBoth: 0, count: 0, missionSet: null, done: new Set(), spawned7: false };
const hands = [{ x: 640, y: 600, vx: 0, vy: 0, on: true, src: "mouse" }];
const mouse = { x: 640, y: 620, tx: 640, ty: 620 };
const keys = new Set();
function resize() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  LH = 800; LW = Math.max(480, Math.round((LH * r.width) / Math.max(1, r.height)));
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
}
function newBall(n, x) { return { n, x: x ?? LW / 2, y: -BR, vx: rand(-60, 60), vy: 120, rot: 0, vr: rand(-2, 2), sq: 1, cd: 0, respawn: 0, peak: false }; }
function startRound(cam) {
  Object.assign(G, { t: 0, time: ROUND, score: 0, hearts: 3, balls: [newBall(6, LW * 0.45)], pops: [], juggles: 0, chain: 0, bestChain: 0, lastN: null, six: 0, seven: 0, high: 0, noDrop: 0, bothAir: 0, bestNoDrop: 0, bestBoth: 0, count: 3.2, done: new Set(), spawned7: false, mode: "count" });
  $("#menu").hidden = true; $("#over").hidden = true;
  if (cam && !HT.on) startHands();
  renderMissions(); hud(); SFX.count();
}
function shout(text, x, y, color, big) { G.pops.push({ text, x, y, color, t: 0, big }); }
function juggle(b, h) {
  G.juggles++; b.cd = 0.18; b.sq = 0.7;
  if (b.n === 6) G.six++; else G.seven++;
  if (G.lastN != null && G.lastN !== b.n) G.chain++; else if (G.lastN === b.n) G.chain = 0;
  G.lastN = b.n; G.bestChain = Math.max(G.bestChain, G.chain);
  const mult = 1 + Math.floor(G.chain / 4);
  G.score += 10 * mult;
  (b.n === 6 ? SFX.hit6 : SFX.hit7)(G.chain);
  shout(b.n === 6 ? "SIX!" : "SEVEN!", b.x, b.y - BR - 10, b.n === 6 ? "#ff5c7a" : "#14b8a6");
  if (G.chain && G.chain % 2 === 0) { SFX.pair(); shout(mult > 1 ? `6-7! x${mult}` : "6-7!", LW / 2, 170, "#7c3aed", true); }
  if (!G.spawned7 && G.juggles >= 3) { G.spawned7 = true; G.balls.push(newBall(7, LW * 0.6)); shout(t("sevenArrives"), LW / 2, 230, "#14b8a6", true); }
}
function update(dt) {
  G.t += dt;
  // 손(마우스/키보드) 위치
  const kx = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0), ky = (keys.has("down") ? 1 : 0) - (keys.has("up") ? 1 : 0);
  if (kx || ky) { mouse.tx = clamp(mouse.tx + kx * 900 * dt, 0, LW); mouse.ty = clamp(mouse.ty + ky * 900 * dt, 200, LH); }
  const m = hands[0];
  if (m.src === "mouse") {
    const nx = m.x + (mouse.tx - m.x) * Math.min(1, dt * 22), ny = m.y + (mouse.ty - m.y) * Math.min(1, dt * 22);
    m.vx = (nx - m.x) / Math.max(dt, 1e-3); m.vy = (ny - m.y) / Math.max(dt, 1e-3); m.x = nx; m.y = ny;
  }
  updateHands(dt);
  for (const p of G.pops) p.t += dt;
  G.pops = G.pops.filter((p) => p.t < 0.9);
  if (G.mode === "count") { const b = Math.ceil(G.count); G.count -= dt; if (Math.ceil(G.count) !== b && G.count > 0.3) SFX.count(); if (G.count <= 0) { G.mode = "play"; } return; }
  if (G.mode !== "play") { for (const b of G.balls) { b.rot += b.vr * dt; } return; }
  G.time -= dt; if (G.time <= 0) { G.time = 0; return endRound(); }
  const R2 = 62; let airborne = 0;
  for (const b of G.balls) {
    if (b.respawn > 0) { b.respawn -= dt; if (b.respawn <= 0) Object.assign(b, newBall(b.n, rand(LW * 0.3, LW * 0.7))); continue; }
    airborne++;
    b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.cd -= dt; b.sq += (1 - b.sq) * Math.min(1, dt * 10);
    if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > LW - BR) { b.x = LW - BR; b.vx = -Math.abs(b.vx) * 0.8; }
    if (b.y < BR && b.vy < 0) { b.y = BR; b.vy = Math.abs(b.vy) * 0.5; }
    if (b.y < 180 && b.vy < 0 && !b.peak) { b.peak = true; G.high++; shout(t("high"), b.x, b.y + BR + 30, "#f59e0b"); }
    if (b.vy > 0 && b.y > 300) b.peak = false;
    for (const h of hands) {
      if (!h.on) continue;
      const dx = b.x - h.x, dy = b.y - h.y, d = Math.hypot(dx, dy);
      if (d < BR + R2 && b.cd <= 0) {
        const nx = dx / (d || 1), ny = dy / (d || 1), rel = (b.vx - h.vx) * nx + (b.vy - h.vy) * ny;
        if (rel < 0 || ny < -0.2) {
          b.vx = b.vx - 1.9 * rel * nx + h.vx * 0.35; b.vy = b.vy - 1.9 * rel * ny + Math.min(0, h.vy) * 0.45;
          if (ny < 0) b.vy = Math.min(b.vy, -820 - Math.max(0, -h.vy) * 0.25);
          b.vy = Math.max(b.vy, -1700); b.vx = clamp(b.vx + nx * 120, -700, 700); b.vr = b.vx / 120;
          b.x = h.x + nx * (BR + R2 + 1); b.y = h.y + ny * (BR + R2 + 1);
          if (ny < 0.3) juggle(b, h);
        }
      }
    }
    if (b.y > LH + BR) { b.respawn = 0.9; G.hearts--; G.chain = 0; G.noDrop = 0; SFX.drop(); shout(t("drop"), b.x, LH - 80, "#ef4444", true); if (G.hearts <= 0) return endRound(); }
  }
  G.noDrop += dt; G.bestNoDrop = Math.max(G.bestNoDrop, G.noDrop);
  if (airborne >= 2) { G.bothAir += dt; G.bestBoth = Math.max(G.bestBoth, G.bothAir); } else G.bothAir = 0;
  checkMissions(); hud();
}
function endRound() {
  G.mode = "over"; SFX.end();
  if (G.score > state.best) { state.best = G.score; localStorage.setItem("sixseven.best", state.best); }
  setTimeout(() => {
    $("#overScore").textContent = G.score.toLocaleString() + (state.lang === "ko" ? "점" : " pts");
    $("#kpis").innerHTML = [[t("kJuggles"), G.juggles], [t("kChain"), G.bestChain], [t("kMissions"), `${G.done.size}/${missions().length}`], [t("best"), state.best]].map(([k, v]) => `<div class="kpi"><span>${k}</span><b>${v}</b></div>`).join("");
    $("#over").hidden = false;
  }, 600);
}

/* ---------- 미션 ---------- */
function missions() { return (G.missionSet || I18N[state.lang].defaultMissions).missions; }
function progress(m) {
  switch (m.type) {
    case "juggles": return G.juggles; case "alt_chain": return G.bestChain; case "six_hits": return G.six; case "seven_hits": return G.seven;
    case "high_toss": return G.high; case "no_drop": return Math.floor(G.bestNoDrop); case "both_air": return Math.floor(G.bestBoth);
  }
  return 0;
}
function checkMissions() {
  missions().forEach((m, i) => { if (!G.done.has(i) && progress(m) >= m.target) { G.done.add(i); G.score += 200; SFX.mission(); shout(t("missionDone"), LW / 2, 300, "#7c3aed", true); toast("🎯 " + m.text + " +200"); renderMissions(); } });
  if (Math.floor(G.t * 4) !== Math.floor((G.t - 1 / 60) * 4)) renderMissions();
}
function renderMissions() {
  const set = G.missionSet || I18N[state.lang].defaultMissions;
  $("#missionName").textContent = (G.missionSet ? "✨ " : "") + set.title;
  $("#missions").innerHTML = set.missions.map((m, i) => { const p = Math.min(m.target, progress(m)); return `<li class="${G.done.has(i) ? "done" : ""}"><span>${G.done.has(i) ? "✅" : "▫️"} ${esc(m.text)}</span><b>${p}/${m.target}</b><div class="bar"><i style="width:${(p / m.target) * 100}%"></i></div></li>`; }).join("");
}
const RANGE = { juggles: [10, 80], alt_chain: [4, 30], six_hits: [5, 40], seven_hits: [5, 40], high_toss: [2, 15], no_drop: [10, 55], both_air: [5, 40] };
async function makeMissions(theme) {
  theme = theme.trim() || (state.lang === "ko" ? "재미있는 미션" : "fun missions");
  if (!DEMO && !state.key) { toast(t("needKey")); openKey(); return; }
  const btn = $("#missionBtn"); btn.disabled = true; btn.textContent = t("making");
  try {
    let set;
    if (DEMO) { await wait(700); const D = I18N[state.lang].demoMissions; set = /7|세븐|seven/.test(theme) ? D[0] : /고수|hard|어려/.test(theme) ? D[1] : D[2]; }
    else {
      const r = await gemini(`너는 60초 숫자 저글링 게임(손으로 숫자 6과 7을 튕김)의 미션 디자이너이자 MC다. 요청: "${theme}".
미션 type: juggles(총 튕긴 횟수), alt_chain(6과 7을 번갈아 친 최대 체인), six_hits(6을 친 횟수), seven_hits(7을 친 횟수), high_toss(화면 위쪽까지 높이 띄운 횟수), no_drop(떨어뜨리지 않고 버틴 최대 초), both_air(6과 7이 동시에 공중에 있던 최대 초).
목표 범위: juggles 10~80, alt_chain 4~30, six/seven_hits 5~40, high_toss 2~15, no_drop 10~55, both_air 5~40. 보통 플레이어가 60초에 juggles 25~45 정도를 한다.
미션 3~4개, 서로 다른 type, text는 20자 안팎의 재치 있는 문장. title, hype, text는 ${t("lang")}로.`, MISSION_SCHEMA, 0.9);
      const ms = (r.missions || []).filter((m) => MTYPES.includes(m.type)).slice(0, 4).map((m) => ({ type: m.type, target: clamp(Math.round(+m.target || 10), ...RANGE[m.type]), text: String(m.text || m.type).slice(0, 40) }));
      if (ms.length < 2) throw new Error("bad missions");
      set = { title: String(r.title || theme).slice(0, 30), hype: r.hype || "", missions: ms };
    }
    G.missionSet = set; G.done = new Set(); renderMissions(); toast("🎤 " + (set.hype || set.title)); $("#missionIn").value = "";
  } catch (e) { toast(`${t("fail")}: ${e.message}`); }
  btn.disabled = false; btn.textContent = t("make");
}
async function drawSkin(theme) {
  theme = theme.trim(); if (!theme) { toast(t("skinEmpty")); return; }
  if (!DEMO && !state.key) { toast(t("needKey")); openKey(); return; }
  const btn = $("#skinBtn"); btn.disabled = true; btn.textContent = t("drawing");
  try {
    if (DEMO) { await wait(800); const low = theme.toLowerCase(); skin = /수박|melon/.test(low) ? SKINS.melon : /로봇|robot|기계/.test(low) ? SKINS.robot : SKINS.space; }
    else {
      const r = await gemini(`게임 캐릭터인 숫자 6과 숫자 7의 픽셀아트 스프라이트를 테마 "${theme}"로 디자인하라.
각 스프라이트: rows는 같은 길이 문자열 16~18줄, 각 16~18글자. '.'=투명, '1'~'6'=palette 번호(1부터). palette는 2~6개의 #rrggbb.
조건: 둥근 공 모양 캐릭터 안에 숫자(6 또는 7)가 크고 또렷하게 보여야 함(숫자는 배경과 대비되는 색, 굵기 2픽셀 이상). 테마를 색과 무늬로 표현. 외곽은 어두운 색 한 줄.
name(스킨 이름)과 cheer(캐릭터의 짧은 외침)는 ${t("lang")}로.`, SKIN_SCHEMA, 0.8);
      skin = { name: String(r.name || theme).slice(0, 24), cheer: String(r.cheer || ""), six: normSprite(r.six), seven: normSprite(r.seven) };
    }
    renderSkinPreview(); toast(t("skinDone", { name: skinName(skin) })); $("#skinIn").value = "";
    for (const b of G.balls) b.sq = 0.6;
  } catch (e) { toast(`${t("fail")}: ${e.message}`); }
  btn.disabled = false; btn.textContent = t("draw");
}

/* ---------- 입력 ---------- */
function toLogical(e) { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * LW, ((e.clientY - r.top) / r.height) * LH]; }
cv.addEventListener("pointermove", (e) => { const [x, y] = toLogical(e); mouse.tx = x; mouse.ty = Math.max(160, y); });
cv.addEventListener("pointerdown", (e) => { const [x, y] = toLogical(e); mouse.tx = x; mouse.ty = Math.max(160, y); });
const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" };
addEventListener("keydown", (e) => { if (e.target.matches("input,textarea,select")) return; if (KEYMAP[e.code]) { keys.add(KEYMAP[e.code]); e.preventDefault(); } if (e.code === "Enter" && G.mode !== "play" && G.mode !== "count") startRound(false); });
addEventListener("keyup", (e) => KEYMAP[e.code] && keys.delete(KEYMAP[e.code]));
addEventListener("blur", () => keys.clear());

/* ---------- 손 추적 AR(선택) ---------- */
const HT = { on: false, lm: null, last: -1 };
async function startHands() {
  if (HT.on) { stopHands(); return; }
  try {
    toast(t("camLoading"));
    const V = "0.10.14";
    const vision = await import(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${V}/vision_bundle.mjs`);
    const files = await vision.FilesetResolver.forVisionTasks(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${V}/wasm`);
    HT.lm = await vision.HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", delegate: "GPU" },
      runningMode: "VIDEO", numHands: 2,
    });
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 540, facingMode: "user" } });
    video.srcObject = stream; await video.play(); HT.on = true;
    hands.length = 0; hands.push({ x: LW * 0.35, y: LH * 0.75, vx: 0, vy: 0, on: false, src: "hand" }, { x: LW * 0.65, y: LH * 0.75, vx: 0, vy: 0, on: false, src: "hand" });
    $("#camBtn").classList.add("on"); $("#camBtn").textContent = t("camOff"); toast(t("camReady"));
  } catch (e) { console.warn("hands:", e.message); toast(t("camFail")); stopHands(); }
}
function stopHands() {
  HT.on = false; video.srcObject?.getTracks().forEach((tr) => tr.stop()); video.srcObject = null;
  hands.length = 0; hands.push({ x: mouse.x, y: mouse.y, vx: 0, vy: 0, on: true, src: "mouse" });
  $("#camBtn").classList.remove("on"); $("#camBtn").textContent = t("camOn");
}
function updateHands(dt) {
  if (!HT.on || !HT.lm || video.readyState < 2 || video.currentTime === HT.last) return;
  HT.last = video.currentTime;
  const res = HT.lm.detectForVideo(video, performance.now());
  const found = (res.landmarks || []).map((lm) => { const ids = [0, 5, 9, 13, 17]; return [(1 - ids.reduce((a, i) => a + lm[i].x, 0) / 5) * LW, (ids.reduce((a, i) => a + lm[i].y, 0) / 5) * LH]; }).sort((a, b) => a[0] - b[0]);
  hands.forEach((h, i) => {
    const f = found.length === 1 ? (Math.abs(found[0][0] - h.x) < LW / 2 && i === (found[0][0] < LW / 2 ? 0 : 1) ? found[0] : null) : found[i];
    if (!f) { h.on = false; return; }
    const step = Math.max(1 / 60, dt * 2);
    h.vx = h.on ? (f[0] - h.x) / step : 0; h.vy = h.on ? (f[1] - h.y) / step : 0; h.x = f[0]; h.y = f[1]; h.on = true;
  });
}

/* ---------- 그리기 ---------- */
function drawBg() {
  if (HT.on && video.readyState >= 2) {
    const vr = video.videoWidth / video.videoHeight, cr = LW / LH; let w = LW, h = LH;
    if (vr > cr) w = LH * vr; else h = LW / vr;
    g.save(); g.translate(LW, 0); g.scale(-1, 1); g.drawImage(video, (LW - w) / 2, (LH - h) / 2, w, h); g.restore();
    g.fillStyle = "rgba(31,22,64,.25)"; g.fillRect(0, 0, LW, LH);
  } else {
    const bg = g.createLinearGradient(0, 0, 0, LH); bg.addColorStop(0, "#3b2483"); bg.addColorStop(1, "#7c3aed"); g.fillStyle = bg; g.fillRect(0, 0, LW, LH);
    g.fillStyle = "rgba(255,255,255,.06)"; for (let k = 0; k < 14; k++) { const x = (k * 173 + G.t * 20) % (LW + 200) - 100; g.beginPath(); g.arc(x, (k * 97) % LH, 30 + (k % 4) * 18, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,.1)"; g.font = "900 260px system-ui"; g.textAlign = "center"; g.fillText("6 7", LW / 2, LH * 0.62);
  }
  g.strokeStyle = "rgba(245,158,11,.5)"; g.setLineDash([12, 10]); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 180); g.lineTo(LW, 180); g.stroke(); g.setLineDash([]);
  g.fillStyle = "rgba(245,158,11,.8)"; g.font = "bold 18px system-ui"; g.textAlign = "left"; g.fillText(t("highZone"), 14, 172);
  g.fillStyle = "rgba(239,68,68,.35)"; g.fillRect(0, LH - 10, LW, 10);
}
function drawBall(b) {
  if (b.respawn > 0) return;
  const sp = spriteCanvas(b.n === 6 ? skin.six : skin.seven), k = (BR * 2) / Math.max(sp.width, sp.height);
  g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(b.rot) * 0.35); g.scale(1 / Math.sqrt(b.sq), b.sq);
  g.imageSmoothingEnabled = false; g.drawImage(sp, (-sp.width * k) / 2, (-sp.height * k) / 2, sp.width * k, sp.height * k); g.restore();
  g.fillStyle = "rgba(0,0,0,.18)"; const sh = clamp(1 - (LH - b.y) / LH, 0.2, 1); g.beginPath(); g.ellipse(b.x, LH - 14, 40 * sh, 7 * sh, 0, 0, 7); g.fill();
}
function drawHand(h) {
  if (!h.on) return;
  g.save(); g.translate(h.x, h.y);
  const gr = g.createRadialGradient(0, 0, 10, 0, 0, 66); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.7, "rgba(255,214,102,.75)"); gr.addColorStop(1, "rgba(255,214,102,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill();
  g.font = "64px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("✋", 0, 2); g.restore();
}
function render() {
  g.setTransform(cv.width / LW, 0, 0, cv.height / LH, 0, 0);
  drawBg();
  for (const b of G.balls) drawBall(b);
  for (const h of hands) drawHand(h);
  for (const p of G.pops) { const k = p.t / 0.9; g.globalAlpha = 1 - k; g.fillStyle = p.color; g.strokeStyle = "#fff"; g.lineWidth = 6; g.font = `900 ${p.big ? 64 : 34}px system-ui`; g.textAlign = "center"; g.strokeText(p.text, p.x, p.y - k * 50); g.fillText(p.text, p.x, p.y - k * 50); g.globalAlpha = 1; }
  if (G.mode === "count") { const s = G.count > 0.4 ? String(Math.ceil(G.count - 0.4)) : "GO!"; g.fillStyle = "#fff"; g.strokeStyle = "#7c3aed"; g.lineWidth = 10; g.font = "900 150px system-ui"; g.textAlign = "center"; g.strokeText(s, LW / 2, LH / 2); g.fillText(s, LW / 2, LH / 2); }
}
function hud() {
  $("#hScore").textContent = G.score.toLocaleString(); $("#hTime").textContent = Math.ceil(G.time); $("#hChain").textContent = G.chain;
  $("#hHearts").textContent = "❤️".repeat(Math.max(0, G.hearts)) + "🤍".repeat(3 - Math.max(0, G.hearts));
}

/* ---------- UI ---------- */
function applyLang() {
  document.documentElement.lang = state.lang;
  $$("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $("#langBtn").textContent = state.lang === "ko" ? "EN" : "한국어";
  $("#soundBtn").textContent = state.sound ? "🔊" : "🔇";
  if (HT.on) $("#camBtn").textContent = t("camOff");
  renderMissions(); renderSkinPreview(); hud();
}
$("#playBtn").onclick = () => startRound(false);
$("#playCamBtn").onclick = () => startRound(true);
$("#againBtn").onclick = () => startRound(false);
$("#camBtn").onclick = startHands;
$("#missionForm").onsubmit = (e) => { e.preventDefault(); makeMissions($("#missionIn").value); };
$("#skinForm").onsubmit = (e) => { e.preventDefault(); drawSkin($("#skinIn").value); };
const MODELS = ["gemini-4-neon", "gemini-4-carbon", "gemini-helium"];
function openKey() {
  $("#keyIn").value = state.key; const known = MODELS.includes(state.model);
  $("#modelSel").value = known ? state.model : "custom"; $("#modelCustom").hidden = known; $("#modelCustom").value = known ? "" : state.model; $("#keyDlg").showModal();
}
$("#modelSel").onchange = () => { $("#modelCustom").hidden = $("#modelSel").value !== "custom"; };
$("#keyBtn").onclick = openKey;
$("#keySave").onclick = () => {
  state.key = $("#keyIn").value.trim();
  state.model = $("#modelSel").value === "custom" ? $("#modelCustom").value.trim() || "gemini-4-neon" : $("#modelSel").value;
  localStorage.setItem("sixseven.key", state.key); localStorage.setItem("sixseven.model", state.model); toast(t("saved"));
};
$("#langBtn").onclick = () => { state.lang = state.lang === "ko" ? "en" : "ko"; localStorage.setItem("sixseven.lang", state.lang); applyLang(); };
$("#soundBtn").onclick = () => { state.sound = !state.sound; localStorage.setItem("sixseven.sound", state.sound ? "on" : "off"); applyLang(); };
addEventListener("resize", resize);

let last = performance.now();
function loop(now) { const dt = Math.min(0.033, (now - last) / 1000); last = now; update(dt); render(); requestAnimationFrame(loop); }
// 스크린샷·녹화·테스트용 훅
window.__six = { G, hands, mouse, startRound, makeMissions, drawSkin, get LW() { return LW; }, get LH() { return LH; }, BR };

resize(); G.balls = [Object.assign(newBall(6, LW * 0.38), { y: LH * 0.45 }), Object.assign(newBall(7, LW * 0.62), { y: LH * 0.4 })];
applyLang();
if (DEMO) $("#demoBadge").hidden = false;
requestAnimationFrame(loop);
})();
