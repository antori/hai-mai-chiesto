// app.js · la pagina: mappa, passi, editor, finestra di LÖVE. I contenuti stanno in passi.js
{
const { PARTI, RIMONTA, VITA, SISTEMI, GUAI, ESPERIMENTI, programma, LUMI, dice, esc } = Passi, M = Motore, tela = M.tela;
const $ = id => document.getElementById(id);
const OFFICINA = "officina.html", LAB = "https://antori.github.io/hai-mai-chiesto/";
const BATTE = '<path class="batte" d="M180 246c-40-24-20-50 0-31 20-19 40 7 0 31z" fill="#f2385a"/>';

// ───────── stato: resta in questo browser
const CHIAVE = "smonta-lumi-2";
let S = { parte: "", passo: 0, fatti: {}, codici: {}, buoni: {}, sprite: null, so: "" };
const prendi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const metti = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
{ const s = prendi(CHIAVE), v = !s && prendi("smonta-lumi-1");
  if (s && s.fatti && s.codici) for (const k in S) if (typeof s[k] === typeof S[k] || k === "sprite") S[k] = s[k];
  if (v && v.fatti && v.codici) { S.fatti.smonta = {}; S.codici.smonta = {}; for (let i = 0; i < 7; i++) { if (v.fatti[i]) S.fatti.smonta[i] = 1; if (v.codici[i]) S.codici.smonta[i] = v.codici[i]; } }
  if (!(Array.isArray(S.sprite) && S.sprite.length === 16 && S.sprite.every(r => typeof r === "string" && r.length === 16))) S.sprite = null; }
const salva = () => { const { parte, passo, fatti, codici, buoni, sprite, so } = S; metti(CHIAVE, { parte, passo, fatti, codici, buoni, sprite, so }); };

const parte = () => PARTI.find(p => p.id === S.parte);
const passi = id => id === "installa" ? (SISTEMI[S.so] || { passi: [] }).passi : PARTI.find(p => p.id === id).passi;
const quanti = id => passi(id).filter((_, i) => (S.fatti[id] || {})[i]).length;
const finita = id => passi(id).length > 0 && quanti(id) === passi(id).length;
const P = () => S.parte ? passi(S.parte)[S.passo] : null;
const segna = () => { const f = S.fatti[S.parte] = S.fatti[S.parte] || {}; if (!f[S.passo]) { f[S.passo] = 1; viti(); } salva(); };

// ───────── codice: suggerimenti, soluzioni, programma intero
const caldo = (src, p) => { const m = p.caldo && !p.aggiunge && src.match(p.caldo); return m ? [m.index + m[1].length, m.index + m[1].length + m[2].length] : null; };
const etichetta = t => t.t || t;
function applica(p, k, v) {
  const t = p.pezzi[k];
  if (t.fa) return t.fa(v) || t.fa(p.codice);
  if (p.chiude) return v.replace(/^(lumi\s*=\s*"[^"\n]*)$/m, "$1" + t);
  if (p.aggiunge) return /\n\s*\}\s*$/.test(v) ? v.replace(/,?\s*\n\s*\}\s*$/, () => ",\n  " + t + "\n}") : p.codice.replace(/\n\}$/, () => "\n  " + t + "\n}");
  const h = caldo(v, p); return h ? v.slice(0, h[0]) + t + v.slice(h[1]) : p.codice.replace(p.caldo, (m, a) => a + t);
}
const codiciLumi = () => RIMONTA.map((p, i) => S.buoni[i] || applica(p, p.sol, p.codice));
const intero = () => programma(codiciLumi()).join("\n\n") + "\n";
const perOfficina = () => { metti("lumi-mia", { "main.lua": { t: "lua", s: intero() }, "lumi.png": { t: "sprite", w: 16, h: 16, disegni: fila().disegni } }); };
function fila() { const base = Arte.LUMI.disegni, s = S.sprite || base[0]; return { w: 16, h: 16, disegni: base.map(d => d.map((r, y) => [...r].map((c, x) => s[y][x] !== base[0][y][x] ? s[y][x] : c).join(""))) }; }
function risorse() {
  const f = fila(), r = tela.risorse; r["lumi.png"] = Arte.tela({ ...f, disegni: [f.disegni[0]] }); r["lumi_fila.png"] = Arte.tela(f);
  if (!r["ale.png"]) { r["ale.png"] = Arte.tela(Arte.ALE); r["pianta.png"] = Arte.tela(Arte.PIANTA); r["pop.wav"] = Arte.effetto({ tipo: "pop", altezza: 0, lungo: 1.4 }); r["allegra.wav"] = Arte.musica(Arte.allegra); r["triste.wav"] = Arte.musica(Arte.triste); }
}
function pezzi(src) {
  const p = P(), qui = { nome: "riga", src };
  if (S.parte === "rimonta") { const c = codiciLumi(); return programma(c, S.passo, "").map((s, i) => ({ nome: "pezzo" + i, src: s })).concat(qui, p.disegna ? { nome: "pezzo99", src: `function love.draw() ${p.disegna} end` } : []); }
  if (S.parte === "vita") return [{ nome: "pezzo0", src: p.prima || "" }, qui, { nome: "pezzo1", src: p.dopo || "" }];
  return [qui];
}

// ───────── in alto: viti, buchi o puntini
function viti() {
  const id = S.parte, n = id ? passi(id) : [], f = S.fatti[id] || {}, chi = id === "smonta" ? "vite" : id === "rimonta" ? "pezzo" : "passo";
  $("viti").className = id === "smonta" ? "svita" : id === "rimonta" ? "avvita" : "punti";
  $("viti").innerHTML = S.passo > n.length ? "" : n.map((p, i) => `<li><button type="button" data-i="${i}" class="${f[i] ? "via" : ""} ${i === S.passo ? "ora" : ""}" aria-label="${chi} ${i + 1}${p.nome ? ": " + esc(p.nome) : ""}${f[i] ? ", fatto" : ""}"${i === S.passo ? ' aria-current="step"' : ""}><svg viewBox="0 0 24 24"><circle class="buco" cx="12" cy="12" r="8" fill="#e88aa5"/><circle class="buco" cx="12" cy="12" r="4.5" fill="#b9486b"/><g class="testa"><circle cx="12" cy="12" r="11" fill="var(--guscio)" stroke="var(--dentro)" stroke-width="2"/><path d="M12 6.5v11M6.5 12h11" stroke="var(--dentro)" stroke-width="2.6" stroke-linecap="round"/></g></svg></button></li>`).join("");
}

// ───────── editor
const colora = s => s.replace(/(--[^\n]*)|("[^"\n]*"?)|\b(if|then|else|elseif|end|function|local|return|for|do|while|and|or|not|true|false|nil)\b|(\b\d+(?:\.\d+)?)|[&<>]/g, (t, c, a, k, n) => c ? `<span class="c">${esc(c)}</span>` : a ? `<span class="t">${esc(a)}</span>` : k ? `<span class="k">${k}</span>` : n ? `<span class="n">${n}</span>` : esc(t));
let rotta = 0, buono = false, attesa = 0, morto = "";
function dipingi() {
  const p = P(), src = p && p.tipo ? p.codice || "" : $("codice").value, h = p && (!p.tipo || p.tipo === "guida") && caldo(src, p);
  $("colori").innerHTML = (h && !rotta ? colora(src.slice(0, h[0])) + `<span class="caldo">${esc(src.slice(...h))}</span>` + colora(src.slice(h[1])) : src.split("\n").map((l, i) => i + 1 === rotta ? `<span class="rotta">${colora(l) || " "}</span>` : colora(l)).join("\n")) + "\n";
}
function parla(t, n) { $("dico").textContent = t; $("dico").hidden = !t; $("nota").textContent = n || ""; $("nota").hidden = !n; }
const inItaliano = e => { const t = Errori(e); return t.file === "riga" ? `Riga ${t.riga}: ${t.testo}.` : !t.file ? t.testo[0].toUpperCase() + t.testo.slice(1) + "." : "Un altro pezzo si lamenta: " + t.testo + "."; };

// ───────── un giro: prova di nascosto, mostra, controlla
let ultimo = {};
function gira(dolce) {
  const p = P(), src = $("codice").value, r = M.simula(pezzi(src), p.azioni || ["disegna"], { like: S.like, ...p.extra }), o = { ...r.v, err: r.err };
  (S.codici[S.parte] = S.codici[S.parte] || {})[S.passo] = src; ultimo = r; clearTimeout(attesa); morto = "";
  const dove = r.err ? Errori(r.err) : {}, mio = (p.errore && r.err && p.errore(r)) || "";
  const mostraErrore = () => { rotta = dove.file === "riga" ? dove.riga : 0; dipingi(); parla(p.chiede, mio || inItaliano(r.err)); };
  if (p.tela) { const parti = () => { if (P() === p) { const e = M.accendi(pezzi(src), { like: S.like, ...p.extra }); morto = e || ""; } }; clearTimeout(ritardo); if (p.suona && dolce) ritardo = setTimeout(parti, 500); else parti(); }
  if (r.err && !p.chiude) { buono = false; rotta = 0; if (dolce) attesa = setTimeout(mostraErrore, 1100); else mostraErrore(); bottoni(); if (dolce) dipingi(); return salva(); }
  if (p.scena) $("scena").innerHTML = p.scena(o, S);
  rotta = dove.file === "riga" ? dove.riga : 0; verifica(o, r); dipingi(); salva();
}
let ritardo = 0;
function verifica(o = ultimo.v, r = ultimo) {
  const p = P(), si = !(r.err && !p.chiude) && p.fatto(o, S, r);
  if (si) { if (S.parte === "rimonta") S.buoni[S.passo] = $("codice").value; parla(p.dice, p.nota); segna(); }
  else { const q = p.quasi && !o.err && p.quasi(o, S, r); parla(q || p.chiede, p.chiude && o.err ? inItaliano(o.err) : q ? "" : p.nota0); }
  const era = buono; buono = si; bottoni(); if (si && !era && document.activeElement !== $("codice")) $("sotto").scrollIntoView({ block: "nearest" });
}
function bottoni() {
  const p = P(); $("avanti").hidden = !buono; $("salta").hidden = buono; $("avanti").textContent = S.passo === passi(S.parte).length - 1 ? "Finito" : parte().dopo; $("salta").textContent = "Salta";
  $("pezzi").hidden = !p.pezzi || !p.pezzi.length || (buono && !p.restano && S.parte !== "smonta") || (buono && S.parte === "smonta" && S.passo > 2);
}

// ───────── la finestra di LÖVE. «tutta» riempie lo spazio, «finestra» è 360 x 280
let giro = 0;
addEventListener("pointerup", () => { tela.giu = false; });
function anima(come, tocca) {
  const io = ++giro, c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "La finestra di LÖVE"); if (tocca) c.style.cursor = "pointer";
  $("scena").innerHTML = ""; $("scena").append(c); let k = 1, ox = 0, oy = 0, t0 = 0;
  const muovi = e => { const r = c.getBoundingClientRect(); tela.x = Math.round((e.clientX - r.left - ox) / k); tela.y = Math.round((e.clientY - r.top - oy) / k); };
  c.addEventListener("pointermove", muovi);
  c.addEventListener("pointerdown", e => { tela.giu = true; muovi(e); if (!tocca) return; S.toccata = true; const err = morto ? "" : M.tocca(); if (err) cade(err); else if (S.parte && P() && P().fatto && !ultimo.err) verifica(); });
  const cade = e => { morto = e; const p = P(); if (p && !p.tipo && !ultimo.err) parla(p.chiede, inItaliano(e)); };
  const passo = t => {
    if (io !== giro) return; const dt = Math.min(.05, t0 ? (t - t0) / 1000 : 0); t0 = t;
    const d = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const x = tela.ctx = c.getContext("2d"), fin = come === "finestra"; k = fin ? Math.min((w - 24) / 360, (h - 16) / 280) : w / 360; ox = fin ? (w - 360 * k) / 2 : 0; oy = fin ? (h - 280 * k) / 2 - 2 : 0; tela.h = fin ? 280 : h / k;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.save(); x.translate(ox, oy); x.scale(k, k);
    if (fin) { x.beginPath(); x.roundRect(0, 0, 360, 280, 14); x.clip(); x.fillStyle = tela.sfondo || "#ffd0dd"; x.fillRect(0, 0, 360, 280); }
    x.fillStyle = x.strokeStyle = fin ? "#fff" : "#3a0b2b"; x.lineWidth = fin ? 1 : 3; x.lineCap = "round"; x.textBaseline = "top"; tela.corpo = fin ? 20 : 24; x.font = `700 ${tela.corpo}px Gabarito,sans-serif`;
    if (!morto) { const e = M.passo(dt); if (e) cade(e); }
    x.restore(); if (c.isConnected) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

// ───────── disegnare lo sprite
let colore = "6";
function griglia() {
  giro++; const c = document.createElement("canvas"); c.className = "quadretti"; c.width = c.height = 256; c.setAttribute("aria-label", "Lumi a quadretti: tocca per colorare"); $("scena").innerHTML = ""; $("scena").append(c);
  S.sprite = S.sprite || [...Arte.LUMI.disegni[0]]; const f = () => ({ w: 16, h: 16, disegni: [S.sprite] });
  const disegna = () => { const x = c.getContext("2d"); x.fillStyle = "#ffd0dd"; x.fillRect(0, 0, 256, 256); Arte.dipingi(f(), x, 0, 0, 16, 0); x.strokeStyle = "#3a0b2b22"; x.beginPath(); for (let i = 1; i < 16; i++) { x.moveTo(i * 16, 0); x.lineTo(i * 16, 256); x.moveTo(0, i * 16); x.lineTo(256, i * 16); } x.stroke(); };
  const cambiati = () => S.sprite.join("").split("").filter((p, i) => p !== Arte.LUMI.disegni[0].join("")[i]).length;
  const controlla = () => { const p = P(); buono = cambiati() > 2; if (buono) { parla(p.dice, p.nota); segna(); } bottoni(); };
  let giu = false; const tocca = e => { const r = c.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 16), y = Math.floor((e.clientY - r.top) / r.height * 16); if (x < 0 || y < 0 || x > 15 || y > 15) return; S.sprite[y] = S.sprite[y].slice(0, x) + colore + S.sprite[y].slice(x + 1); disegna(); };
  c.addEventListener("pointerdown", e => { e.preventDefault(); c.setPointerCapture(e.pointerId); giu = true; tocca(e); }); c.addEventListener("pointermove", e => { if (giu) tocca(e); }); const su = () => { if (giu) { giu = false; risorse(); controlla(); salva(); } }; c.addEventListener("pointerup", su); c.addEventListener("pointercancel", su);
  const tav = () => { $("extra").innerHTML = `<div class="tavolozza">${"6374ca1.".split("").map(k => `<button type="button" data-c="${k}" style="background:${Arte.COLORI[k] || "#ffd0dd"}" aria-label="${k === "." ? "Gomma" : "Colore " + Arte.COLORI[k]}" aria-pressed="${k === colore}">${k === "." ? '<svg viewBox="0 0 24 24" width="26" fill="none" stroke="#3a0b2b" stroke-width="2.4" stroke-linejoin="round"><path d="M9 19l-5-5L14 4l6 6-9 9zM8 10l6 6M11 19h9"/></svg>' : ""}</button>`).join("")}</div>`; };
  $("extra").onclick = e => { const b = e.target.closest("[data-c]"); if (b) { colore = b.dataset.c; tav(); } }; tav(); disegna(); controlla(); if (!buono) parla(P().chiede, "");
}

// ───────── indovina
function domanda() {
  const p = P(); $("scena").innerHTML = dice("?") + LUMI({}); parla("Che cosa scrive?", "");
  $("extra").innerHTML = `<div class="scelte">${p.scelte.map((t, i) => `<button type="button" data-r="${i}">${esc(t)}</button>`).join("")}</div>`;
  $("extra").onclick = e => { const b = e.target.closest("[data-r]"); if (!b || buono) return; const k = +b.dataset.r, r = M.simula([{ nome: "riga", src: p.codice }], []); buono = true;
    $("scena").innerHTML = `<div class="dice">${r.stampe.map(esc).join("<br>")}</div>` + LUMI({ bocca: k === p.giusta ? 20 : 8 });
    $("extra").querySelectorAll("button").forEach((x, i) => { x.disabled = true; x.className = i === p.giusta ? "giusta" : i === k ? "sbagliata" : ""; }); parla(p.dice, p.nota); segna(); bottoni(); };
  bottoni();
}

// ───────── installa
function guida() {
  giro++;
  if (!SISTEMI[S.so]) {
    $("scena").innerHTML = dice("Tirami fuori da qui.") + LUMI({}); parla("Dove la metti?", "");
    $("extra").innerHTML = `<div class="voci">${Object.entries(SISTEMI).map(([k, x]) => `<button type="button" data-so="${k}">${x.nome}</button>`).join("")}<button type="button" data-so="web">Tablet, telefono, Chromebook</button></div>`;
    $("extra").onclick = e => { const b = e.target.closest("[data-so]"); if (!b) return; if (b.dataset.so === "web") { $("scena").innerHTML = dice("Va bene anche qui.") + LUMI({ bocca: 18 }); parla("Lì LÖVE non si installa facilmente. Esercitati nell'Officina.", "È lo stesso LÖVE, dentro il browser. Il gioco della squadra si fa su un pc."); $("extra").innerHTML = `<a class="btn si" href="${OFFICINA}#lumi" data-officina>Apri l'Officina</a>`; return; } if (S.so !== b.dataset.so) S.fatti.installa = {}; S.so = b.dataset.so; vai("installa", 0); };
    $("avanti").hidden = $("salta").hidden = true; return;
  }
  const p = P(); $("scena").innerHTML = p.scena; parla(p.chiede, p.nota + (p.bivio && SISTEMI[S.so].altro ? " " + SISTEMI[S.so].altro : ""));
  $("extra").innerHTML = (p.link ? `<a class="btn bordo" href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>` : "") + (p.copia ? (p.copia[1] === "lumi" ? "" : `<pre class="comando">${esc(p.copia[1])}</pre>`) + `<button type="button" class="btn bordo" data-copia>${esc(p.copia[0])}</button>` : "");
  $("extra").onclick = e => { const b = e.target.closest("[data-copia]"); if (b) copia(b, p.copia[1] === "lumi" ? intero() : p.copia[1]); };
  $("avanti").hidden = false; $("avanti").textContent = p.bivio ? "Sì" : "Fatto"; $("salta").hidden = false; $("salta").textContent = p.bivio ? "No, vedo altro" : S.passo ? "Indietro" : "Cambia computer";
}
function passoStanza() {
  const p = P(); giro++; if (p.codice) dipingi(); $("scena").innerHTML = p.scena; parla(p.chiede, p.nota);
  $("extra").innerHTML = (p.scarica ? `<button type="button" class="btn bordo" data-scarica>Scarica la cartella</button>` : "") + (p.link ? `<a class="btn bordo" href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a>` : "");
  $("extra").onclick = async e => { const b = e.target.closest("[data-scarica]"); if (!b) return; const si = await Cartella.scarica(); if (!si) $("nota").textContent = "Da questa pagina non si può scaricare. Chiedi la cartella al docente."; };
  $("avanti").hidden = false; $("avanti").textContent = "Fatto"; $("salta").hidden = S.passo === 0; $("salta").textContent = "Indietro";
}
function guai() {
  $("scena").innerHTML = dice("Che cosa vedi?") + LUMI({ occhi: "rotti", bocca: -8, guance: 0 }); parla("Scegli quello che vedi.", "");
  $("extra").innerHTML = `<div class="voci">${GUAI.map((g, i) => `<button type="button" data-g="${i}">${esc(g.t)}</button>`).join("")}</div>`; $("avanti").hidden = true; $("salta").hidden = false; $("salta").textContent = "Indietro"; S.guaio = true;
  $("extra").onclick = e => { const b = e.target.closest("[data-g]"); if (!b) return; const g = GUAI[+b.dataset.g]; $("scena").innerHTML = g.scena; parla(g.chiede, g.nota); $("extra").innerHTML = ""; $("avanti").hidden = false; $("avanti").textContent = "Riprovo"; $("salta").textContent = "Non è questo"; S.guaio = "uno"; };
}
async function copia(b, testo) {
  let si = false; try { await navigator.clipboard.writeText(testo); si = true; } catch (e) {}
  if (!si) { const t = document.createElement("textarea"); t.value = testo; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select(); try { si = document.execCommand("copy"); } catch (e) {} t.remove(); }
  if (si) { const era = b.textContent; b.textContent = "Copiato"; setTimeout(() => { b.textContent = era; }, 1800); return; }
  b.insertAdjacentHTML("beforebegin", `<textarea class="acopia" readonly aria-label="Testo da copiare">${esc(testo)}</textarea>`); const t = b.previousElementSibling; t.focus(); t.select(); b.textContent = "Tieni premuto e copia"; b.disabled = true;
}

// ───────── esperimenti
function prova() {
  const p = P(); parla(p.chiede, p.nota); tela.x = 180; morto = "";
  if (p.scena) { giro++; $("scena").innerHTML = p.scena; } else { morto = M.accendi([...programma(codiciLumi()), p.prova || p.codice].map((src, i) => ({ nome: "pezzo" + i, src }))) || ""; anima("finestra", true); }
  $("extra").innerHTML = p.codice ? `<button type="button" class="btn bordo" data-copia>Copia</button>` : ""; $("extra").onclick = e => { const b = e.target.closest("[data-copia]"); if (b) copia(b, p.codice); };
  $("avanti").hidden = false; $("avanti").textContent = "Fatto"; $("salta").hidden = S.passo === 0; $("salta").textContent = "Indietro";
}

// ───────── navigazione
function vai(id, i = 0) {
  giro++; clearTimeout(attesa); clearTimeout(ritardo); M.zitti(); morto = ""; rotta = 0; buono = false; S.guaio = S.toccata = false; S.parte = id; S.passo = i; salva();
  try { history.replaceState(null, "", id ? "#" + id : location.pathname + location.search); } catch (e) {}
  const p = P(), codice = !!p && !p.tipo && id !== "installa", mostraCodice = codice || (p && p.codice);
  document.body.classList.toggle("tela", !!p && !!(p.tela || id === "rimonta" || p.tipo === "prova" && !p.scena || p.tipo === "griglia"));
  document.body.dataset.parte = id;
  $("casa").hidden = !id; $("titolo").hidden = !!p || id === "installa"; $("mappa").hidden = !!id; $("editor").hidden = !mostraCodice; $("codice").hidden = !codice; $("pezzi").hidden = true; $("pezzi").innerHTML = $("extra").innerHTML = ""; $("extra").onclick = null; $("sotto").hidden = false; $("avanti").hidden = $("salta").hidden = true; parla("", "");
  viti(); scrollTo(0, 0); $("dentro").scrollTop = 0;
  if (!id) return casa();
  if (id === "installa" && (!p || !SISTEMI[S.so]) && !(SISTEMI[S.so] && i >= passi(id).length)) return guida();
  if (!p) return fine();
  if (id === "installa") return guida(); if (id === "stanza") return passoStanza(); if (p.tipo === "prova") { dipingi(); return prova(); } if (p.tipo === "scelta") { dipingi(); return domanda(); }
  risorse(); if (p.tipo === "griglia") return griglia();
  S.like = p.like; if (id === "rimonta") p.tela = "finestra";
  $("codice").value = (S.codici[id] || {})[i] || p.codice; $("pezzi").innerHTML = p.pezzi.map((t, k) => `<button type="button" data-k="${k}">${esc((p.aggiunge ? "+ " : "") + etichetta(t))}</button>`).join("");
  if (p.tela) anima(p.tela, p.tocca); gira();
}
function casa() {
  const iniziato = PARTI.some(p => quanti(p.id)), viva = finita("rimonta"); $("titolo").textContent = viva ? "Lumi adesso è tua." : iniziato ? "Lumi è un programma. Si smonta." : "Lumi dice che le manchi. Smontala.";
  if (viva) { morto = M.accendi(programma(codiciLumi()).map((src, i) => ({ nome: "pezzo" + i, src }))) || ""; document.body.classList.add("tela"); anima("finestra", true); } else $("scena").innerHTML = dice("Mi manchi.") + LUMI({ cuore: BATTE });
  $("mappa").innerHTML = PARTI.map(p => { const n = quanti(p.id), t = passi(p.id).length; return `<li><button type="button" data-p="${p.id}"><strong>${p.nome}</strong><span>${p.cosa}</span><em>${t && n === t ? "fatto" : n ? n + " di " + t : ""}</em></button></li>`; }).join("") + `<li><a href="${OFFICINA}" data-officina><strong>Officina</strong><span>Per provare idee qui, nel browser</span><em></em></a></li>`;
  const pros = PARTI.find(p => !finita(p.id)); $("avanti").hidden = !pros; if (pros) { $("avanti").textContent = !iniziato ? "Apri" : quanti(pros.id) ? "Continua: " + pros.nome : pros.nome; $("avanti").dataset.verso = pros.id; }
}
function fine() {
  const id = S.parte, i = PARTI.findIndex(p => p.id === id), pros = PARTI[i + 1]; let extra = "", titolo = "", nota = "";
  if (id === "smonta") { titolo = "Smontata. Questi pezzi adesso sono tuoi."; $("scena").innerHTML = dice("…") + LUMI({ occhi: "spenti", bocca: 0, guance: 0, antenna: "#b98b95" });
    extra = `<ul id="mie">${passi(id).map((p, k) => { const m = ((S.codici.smonta || {})[k] || p.codice).match(p.mia); return `<li><code>${esc((m && (m[1] || m[0]) || p.codice.split("\n")[0]).trim())}</code><span>${esc(p.nota)}</span></li>`; }).join("")}</ul>`; }
  if (id === "rimonta") { titolo = `È tua: ${intero().trim().split("\n").length} righe di Lua.`; document.body.classList.add("tela"); morto = M.accendi(programma(codiciLumi()).map((src, k) => ({ nome: "pezzo" + k, src }))) || ""; anima("finestra", true); perOfficina();
    extra = `<pre class="tutto" tabindex="0" aria-label="Il file main.lua">${colora(intero())}</pre><div class="due"><button type="button" class="btn bordo" data-copia>Copia</button><a class="btn bordo" href="${OFFICINA}#lumi" data-officina>Aprila nell'Officina</a></div>`; }
  if (id === "vita") { titolo = "Adesso disegna qualcuno che non c'era."; $("scena").innerHTML = `<div class="due-pix"></div>`; const c = Arte.tela(fila()), a = Arte.tela(Arte.ALE); [c, a].forEach(x => { const t = document.createElement("canvas"); t.width = t.height = 16; t.getContext("2d").drawImage(x, 0, 0); $("scena").firstChild.append(t); });
    nota = "Nell'Officina trovi i quadretti, una griglia per comporre la musica, e Ale che cammina."; extra = `<a class="btn bordo" href="${OFFICINA}#cammina" data-officina>Vai all'Officina</a>`; }
  if (id === "indovina") { titolo = "Adesso il codice lo leggi."; $("scena").innerHTML = dice("Mi leggi dentro.") + LUMI({ occhi: "cuori" }); nota = "Più o meno come una lingua: prima capisci, poi parli."; }
  if (id === "installa") { titolo = "È uscita dal browser. Adesso è sul tuo pc."; $("scena").innerHTML = dice("Che aria.") + LUMI({ bocca: 20, cuore: BATTE }); nota = "Da qui in poi LÖVE funziona anche senza rete."; extra = `<button type="button" class="btn bordo" data-altro>Un altro computer</button>`; }
  if (id === "esperimenti") { titolo = "Lumi l'hai capita. Adesso un gioco intero."; $("scena").innerHTML = dice("Ciao.") + LUMI({ bocca: 18 }); }
  if (id === "stanza") { titolo = "Adesso il messaggio mettetelo voi."; $("scena").innerHTML = Passi.STANZA[0].scena; nota = "Un gioco parte da una cosa da dire. Cambiate quella, e cambia tutto il resto."; extra = `<a class="btn bordo" href="${LAB}" target="_blank" rel="noopener">Cercate la vostra</a>`; }
  $("titolo").hidden = false; $("titolo").textContent = titolo; $("extra").innerHTML = extra; if (nota) { $("nota").textContent = nota; $("nota").hidden = false; }
  $("extra").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.copia !== undefined) copia(b, intero()); if (b.dataset.altro !== undefined) { S.so = ""; vai("installa", 0); } };
  $("avanti").hidden = false; $("avanti").textContent = pros ? pros.nome : "Torna all'inizio"; $("avanti").dataset.verso = pros ? pros.id : "";
}
const primo = id => { const n = passi(id).findIndex((_, i) => !(S.fatti[id] || {})[i]); return n < 0 ? (passi(id).length ? 0 : 0) : n; };

$("casa").addEventListener("click", () => vai("", 0));
$("viti").addEventListener("click", e => { const b = e.target.closest("button"); if (b) vai(S.parte, +b.dataset.i); });
$("mappa").addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (b) vai(b.dataset.p, primo(b.dataset.p)); });
$("avanti").addEventListener("click", () => {
  if (S.guaio) return vai("installa", S.passo);
  if (!S.parte || S.passo >= passi(S.parte).length) { if (!S.parte) { document.body.classList.remove("apre"); void document.body.offsetWidth; document.body.classList.add("apre"); } const v = $("avanti").dataset.verso; return vai(v, v ? primo(v) : 0); }
  if (["installa", "esperimenti", "stanza"].includes(S.parte)) segna(); vai(S.parte, S.passo + 1);
});
$("salta").addEventListener("click", () => {
  if (S.parte === "installa") { if (S.guaio === "uno") return guai(); if (S.guaio) return vai("installa", S.passo); if (P().bivio) return guai(); if (!S.passo) { S.so = ""; return vai("installa", 0); } return vai("installa", S.passo - 1); }
  if (S.parte === "esperimenti" || S.parte === "stanza") return vai(S.parte, S.passo - 1); vai(S.parte, S.passo + 1);
});
$("pezzi").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("codice").value = applica(P(), +b.dataset.k, $("codice").value); gira(); });
$("codice").addEventListener("input", e => { const c = e.target, a = c.selectionStart, v = c.value.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'"); if (v !== c.value) { c.value = v; c.setSelectionRange(a, a); } gira(true); });
$("codice").addEventListener("click", e => { const c = e.target; if (c.selectionStart !== c.selectionEnd || c.dataset.scelto === c.value) return; const h = caldo(c.value, P()); if (h && c.selectionStart >= h[0] && c.selectionStart <= h[1]) { const q = c.value[h[0]] === '"' ? 1 : 0; c.setSelectionRange(h[0] + q, h[1] - q); c.dataset.scelto = c.value; } });
const like = () => { S.like += 10; if (S.like > 142) S.like = 12; gira(); };
$("scena").addEventListener("click", e => { if (e.target.closest("#cuorelike")) like(); });
$("scena").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest("#cuorelike")) { e.preventDefault(); like(); $("cuorelike").focus(); } });
document.addEventListener("click", e => { const a = e.target.closest("[data-officina]"); if (a && (quanti("rimonta") || /#lumi$/.test(a.href))) perOfficina(); }, true);
document.addEventListener("visibilitychange", () => { if (document.hidden) M.zitti(); });

const h = location.hash.slice(1);
if (PARTI.some(p => p.id === h) && h !== S.parte) vai(h, primo(h)); else if (S.parte && PARTI.some(p => p.id === S.parte)) vai(S.parte, Math.max(0, Math.min(S.passo | 0, passi(S.parte).length))); else vai("", 0);
}
