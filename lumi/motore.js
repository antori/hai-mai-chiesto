// motore.js · fa girare vero codice Lua nella pagina (fengari) e disegna su un canvas
// le funzioni di LÖVE che servono qui. Per i testi e i passi: vedi passi.js.
{
const PI = Math.PI;
const tela = { ctx: null, x: 90, y: 90, h: 280, giu: false, w: 360, colore: [0, 0, 0], log: null, sfondo: "", stampe: [], corpo: 16, inizio: performance.now(), orologio: null, risorse: {}, suoni: [] };
const quieta = new Proxy({}, { get: (o, k) => k === "measureText" ? t => ({ width: String(t).length * 9 }) : () => {}, set: () => true });
const c = () => tela.log ? quieta : tela.ctx || quieta;
const nota = o => { if (tela.log && tela.log.length < 5000) tela.log.push({ ...o, c: tela.colore }); };
const f255 = v => Math.round(Math.max(0, Math.min(1, +v || 0)) * 255);
const rgba = (r, g, b, a) => `rgba(${f255(r)},${f255(g)},${f255(b)},${a === undefined ? 1 : a})`;
const chiudi = m => m === "line" ? c().stroke() : c().fill();
window.TELA = {
  colore(r, g, b, a) { tela.colore = [r, g, b]; c().fillStyle = c().strokeStyle = rgba(r, g, b, a); },
  sfondo(r, g, b) { if (!tela.log) tela.sfondo = rgba(r, g, b); },
  cerchio(m, x, y, r) { nota({ k: "cerchio", x, y, r }); c().beginPath(); c().arc(x, y, Math.max(0, r), 0, 2 * PI); chiudi(m); },
  ellisse(m, x, y, a, b) { nota({ k: "ellisse", x, y }); c().beginPath(); c().ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 2 * PI); chiudi(m); },
  arco(m, t, x, y, r, a, b) { nota({ k: "arco", x, y }); c().beginPath(); if (t === "pie") c().moveTo(x, y); c().arc(x, y, Math.max(0, r), a, b, a > b); if (t !== "open") c().closePath(); chiudi(m); },
  rett(m, x, y, w, h, rx) { nota({ k: "rett", x, y, w, h }); c().beginPath(); c().roundRect(x, y, w, h, Math.max(0, Math.min(rx || 0, w / 2, h / 2))); chiudi(m); },
  poligono(m, s) { const p = s.split(",").map(Number); nota({ k: "poligono", p }); c().beginPath(); for (let i = 0; i + 1 < p.length; i += 2) i ? c().lineTo(p[i], p[i + 1]) : c().moveTo(p[0], p[1]); m === "linea" ? c().stroke() : (c().closePath(), chiudi(m)); },
  spessore(n) { c().lineWidth = n; },
  scritta(s, x, y) { nota({ k: "scritta", s, x, y }); c().fillText(s, x, y); },
  scrittaF(s, x, y, lim, come) { nota({ k: "scritta", s, x, y }); const righe = []; let r = ""; for (const p of s.split(" ")) { const t = r ? r + " " + p : p; if (r && c().measureText(t).width > lim) { righe.push(r); r = p; } else r = t; } righe.push(r); righe.forEach((t, i) => { const w = c().measureText(t).width; c().fillText(t, x + (come === "center" ? (lim - w) / 2 : come === "right" ? lim - w : 0), y + i * tela.corpo * 1.15); }); },
  carattere(n) { tela.corpo = n; c().font = `700 ${n}px Gabarito,sans-serif`; },
  scala(a, b) { c().scale(a, b); }, sposta(a, b) { c().translate(a, b); }, ruota(a) { c().rotate(a); }, salva() { c().save(); }, torna() { c().restore(); },
  cuore(x, y, l) { const s = (l || 40) / 40, q = c(); q.save(); q.translate(x, y); q.scale(s, s); q.beginPath(); q.moveTo(0, 16); q.bezierCurveTo(-34, -6, -18, -28, 0, -11); q.bezierCurveTo(18, -28, 34, -6, 0, 16); q.fill(); q.restore(); },
  pioggia(y) { const H = tela.h + 80; c().fillStyle = "#f2385a"; [[40, 0, 34], [110, .56, 46], [170, .24, 62], [245, .7, 40], [320, .36, 50], [75, .82, 26], [290, .06, 28], [205, .9, 30]].forEach(([x, d, l]) => TELA.cuore(x, (((y + d * H) % H) + H) % H - 40, l)); },
  stampa(s) { tela.stampe.push(s); },
  // immagini: tela.risorse["ale.png"] = canvas; suoni: tela.risorse["pop.wav"] = Float32Array
  misura(n) { const q = tela.risorse[n]; return q && q.width ? q.width + "," + q.height : ""; },
  disegna(n, filtro, qx, qy, qw, qh, x, y, a, sx, sy, ox, oy) { nota({ k: "immagine", n, filtro, qx, x, y, sx }); const q = c(); q.save(); q.translate(x, y); q.rotate(a); q.scale(sx, sy); q.imageSmoothingEnabled = filtro !== "nearest"; q.imageSmoothingQuality = "high"; q.drawImage(tela.risorse[n], qx, qy, qw, qh, -ox, -oy, qw, qh); q.restore(); },
  suono(n) { if (!tela.risorse[n] || tela.risorse[n].width) return -1; return tela.suoni.push({ n, ciclo: false, tono: 1, volume: 1, vivo: null, finta: !!tela.log }) - 1; },
  fai(i, che, v) { const x = tela.suoni[i]; if (!x) return; if (che === "ciclo") x.ciclo = !!v; if (che === "tono") { x.tono = v; if (x.vivo) x.vivo.tono(v); } if (che === "volume") { x.volume = v; if (x.vivo) x.vivo.volume(v); }
    if (che === "via") { nota({ k: "suona", n: x.n, ciclo: x.ciclo }); if (x.finta || tela.log) return; if (x.vivo && x.ciclo) return; x.vivo = Arte.suona(tela.risorse[x.n], { ciclo: x.ciclo, volume: x.volume }); x.vivo.tono(x.tono); } if (che === "ferma" && x.vivo) { x.vivo.ferma(); x.vivo = null; } },
  mx: () => tela.x, my: () => tela.y, giu: () => tela.giu, w: () => tela.w, h: () => tela.h, ora: () => tela.orologio !== null ? tela.orologio : (performance.now() - tela.inizio) / 1000,
};

const lua = fengari.load(`
local js = require "js"
local T = js.global.TELA
local mondi = {}
local function custodisci(f, ...)
  debug.sethook(function() error("questo ciclo non finisce mai", 0) end, "", 400000)
  local ok, e = pcall(f, ...)
  debug.sethook()
  return ok, e
end
local function testo(v, dove)
  if type(v) == "number" then if v == math.floor(v) and v < 1e15 and v > -1e15 then return string.format("%d", v) end return tostring(v) end
  if type(v) == "string" then return v end
  error("bad argument #1 to '" .. dove .. "' (string expected, got " .. type(v) .. ")", 3)
end
local function numeri(dove, ...)
  for i = 1, select("#", ...) do local v = select(i, ...) if type(v) ~= "number" then error("bad argument #" .. i .. " to '" .. dove .. "' (number expected, got " .. type(v) .. ")", 3) end end
end
local function nuovo(like)
  local g, filtro = {}, "linear"
  function g.setColor(r, gg, b, al) if type(r) == "table" then r, gg, b, al = r[1], r[2], r[3], r[4] end numeri("setColor", r, gg, b) T:colore(r, gg, b, al) end
  function g.setBackgroundColor(r, gg, b) if type(r) == "table" then r, gg, b = r[1], r[2], r[3] end T:sfondo(r, gg, b) end
  function g.circle(m, x, y, r) numeri("circle", x, y, r) T:cerchio(m, x, y, r) end
  function g.ellipse(m, x, y, a, b) numeri("ellipse", x, y, a) T:ellisse(m, x, y, a, b or a) end
  function g.arc(m, t, x, y, r, a, b) if type(t) == "number" then t, x, y, r, a, b = "pie", t, x, y, r, a end numeri("arc", x, y, r, a, b) T:arco(m, t, x, y, r, a, b) end
  function g.rectangle(m, x, y, w, h, rx) numeri("rectangle", x, y, w, h) T:rett(m, x, y, w, h, rx) end
  function g.line(...) numeri("line", ...) T:poligono("linea", table.concat({...}, ",")) end
  function g.polygon(m, ...) numeri("polygon", ...) T:poligono(m, table.concat({...}, ",")) end
  function g.print(s, x, y) T:scritta(testo(s, "print"), x or 0, y or 0) end
  function g.printf(s, x, y, l, a) T:scrittaF(testo(s, "printf"), x, y, l, a or "left") end
  function g.setNewFont(n) T:carattere(n or 12) return {} end
  function g.newFont(n) return { n = n or 12 } end
  function g.setFont(f) T:carattere(f.n or 12) end
  function g.setLineWidth(n) T:spessore(n) end
  function g.scale(a, b) T:scala(a, b or a) end
  function g.translate(a, b) T:sposta(a, b) end
  function g.rotate(a) T:ruota(a) end
  function g.setDefaultFilter(a) filtro = a end
  function g.newImage(n)
    local m = T:misura(tostring(n))
    if m == "" then error("Could not open file " .. tostring(n) .. ". Does not exist.", 2) end
    local w, h = m:match("(%d+),(%d+)") w, h = tonumber(w), tonumber(h)
    local i = { filtro = filtro }
    function i:setFilter(a) if a ~= "nearest" and a ~= "linear" then error("Invalid filter mode: " .. tostring(a), 2) end self.filtro = a end
    function i:getWidth() return w end function i:getHeight() return h end function i:getDimensions() return w, h end
    i.nome = n return i
  end
  function g.newQuad(x, y, w, h) numeri("newQuad", x, y, w, h) return { quad = true, x, y, w, h } end
  function g.draw(i, q, x, y, a, sx, sy, ox, oy)
    if type(i) ~= "table" or not i.nome then error("bad argument #1 to 'draw' (Drawable expected, got " .. type(i) .. ")", 2) end
    if type(q) ~= "table" then if q == nil and x ~= nil then error("bad argument #2 to 'draw' (Quad expected, got nil)", 2) end q, x, y, a, sx, sy, ox, oy = { 0, 0, i:getWidth(), i:getHeight() }, q, x, y, a, sx, sy, ox end
    a, sx = a or 0, sx or 1 sy = sy or sx
    numeri("draw", x or 0, y or 0, a, sx, sy)
    T:disegna(i.nome, i.filtro, q[1], q[2], q[3], q[4], x or 0, y or 0, a, sx, sy, ox or 0, oy or 0)
  end
  function g.push() T:salva() end
  function g.pop() T:torna() end
  function g.getWidth() return T:w() end
  function g.getHeight() return T:h() end
  function g.getDimensions() return T:w(), T:h() end
  local niente = function() end
  local audio = {}
  function audio.newSource(n)
    local id = T:suono(tostring(n))
    if id < 0 then error("Could not open file " .. tostring(n) .. ". Does not exist.", 2) end
    local s = {}
    function s:play() T:fai(id, "via") return true end
    function s:stop() T:fai(id, "ferma") end
    function s:pause() T:fai(id, "ferma") end
    function s:setLooping(v) T:fai(id, "ciclo", v) end
    function s:setPitch(v) T:fai(id, "tono", v) end
    function s:setVolume(v) T:fai(id, "volume", v) end
    return s
  end
  local env = { math = math, string = string, table = table, ipairs = ipairs, pairs = pairs, tostring = tostring, tonumber = tonumber, type = type, like = like,
    print = function(...) local r = {} for i = 1, select("#", ...) do local v = select(i, ...) r[i] = type(v) == "number" and testo(v, "print") or tostring(v) end T:stampa(table.concat(r, " ")) end,
    love = { graphics = g, audio = audio, window = { setMode = niente, setTitle = niente }, event = { quit = niente }, timer = { getTime = function() return T:ora() end }, math = { random = math.random },
      keyboard = { isDown = function() return false end },
      mouse = { getPosition = function() return T:mx(), T:my() end, getX = function() return T:mx() end, getY = function() return T:my() end, isDown = function() return T:giu() end } },
    cuori = function(y) T:pioggia(y) end }
  return env
end
return function(_, cosa, chi, a, out)
  if cosa == "nuovo" then mondi[chi] = nuovo(out.like)
  elseif cosa == "promuovi" then mondi[a] = mondi[chi]
  elseif cosa == "cuore" then mondi[chi].cuore = function(x, y, l) T:cuore(x, y, l) end
  elseif cosa == "leggi" then
    local f, err = load(a, "=" .. out.nome, "t", mondi[chi])
    if not f then out.err = err return end
    local ok, e = custodisci(f)
    if not ok then out.err = tostring(e) end
  elseif cosa == "chiama" then
    local w = mondi[chi]
    local f = w and w.love[a]
    if f then local ok, e = custodisci(f, out.a1, out.a2, out.a3) if not ok then out.err = tostring(e) end out.fatto = true end
  elseif cosa == "valori" then
    local env = mondi[chi]
    for _, k in ipairs { "lumi", "battiti", "sente", "mostra", "umore", "faccia", "y", "tocchi", "t" } do
      local v = env[k]
      if type(v) == "string" or type(v) == "number" then out[k] = v end
    end
    if type(env.risposte) == "table" then
      out.quante = #env.risposte
      for i, v in ipairs(env.risposte) do out["r" .. i] = tostring(v) end
    end
  end
end`)();

const chiama = (mondo, f, a1, a2, a3) => { const o = { a1, a2, a3 }; lua("chiama", mondo, f, o); return o.err; };
// carica una lista di pezzi [{nome, src}] in un mondo; torna l'errore del primo che non va
function carica(mondo, pezzi, extra = {}) {
  lua("nuovo", mondo, "", { like: extra.like }); if (extra.cuore) lua("cuore", mondo, "", {});
  for (const p of pezzi) { const o = { nome: p.nome }; lua("leggi", mondo, p.src, o); if (o.err) return o.err; }
}
const zitti = () => { tela.suoni.forEach(x => x.vivo && x.vivo.ferma()); tela.suoni = []; };
window.Motore = {
  tela, zitti,
  valori(mondo) { const o = {}; lua("valori", mondo, "", o); return o; },
  // prova i pezzi di nascosto: azioni = "disegna" | "tocca" | secondi
  simula(pezzi, azioni = [], extra) {
    tela.stampe = []; tela.log = []; tela.orologio = 0; const veri = tela.suoni; tela.suoni = []; const suonati = [];
    const r = { quadri: [], err: carica("sim", pezzi, extra) };
    if (!r.err) r.err = chiama("sim", "load") || chiama("sim", "update", .001);   // come LÖVE: prima un update, poi draw
    suonati.push(...tela.log.filter(x => x.k === "suona")); tela.log = [];
    for (const a of azioni) {
      if (r.err) break;
      if (a === "tocca") r.err = chiama("sim", "mousepressed", 180, 140, 1);
      else if (a === "disegna") { tela.log = []; r.err = chiama("sim", "draw"); r.quadri.push(tela.log); }
      else for (let t = 0; t < a && !r.err; t += .05) { tela.orologio += .05; r.err = chiama("sim", "update", .05); }
      suonati.push(...tela.log.filter(x => x.k === "suona")); if (a !== "disegna") tela.log = [];
    }
    tela.log = null; tela.orologio = null; tela.suoni = veri; r.suonati = suonati; r.stampe = tela.stampe; r.v = this.valori("sim"); return r;
  },
  // accende i pezzi nella finestra che si vede
  accendi(pezzi, extra) { tela.sfondo = ""; zitti(); const e = carica("bozza", pezzi, extra); if (e) return e; lua("promuovi", "bozza", "vivo", {}); return chiama("vivo", "load"); },
  passo(dt) { return chiama("vivo", "update", dt) || chiama("vivo", "draw"); },
  tocca() { return chiama("vivo", "mousepressed", tela.x, tela.y, 1); },
  tasto(k) { return chiama("vivo", "keypressed", k); },
};
}
