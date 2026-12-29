// officina.js · l'ambiente: progetti, editor di codice, sprite, musica, e la finestra di LÖVE
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const copia = o => JSON.parse(JSON.stringify(o)), enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => { let s = ""; for (let i = 0; i < u.length; i += 8000) s += String.fromCharCode(...u.subarray(i, i + 8000)); return btoa(s); };

// ───────── progetti: stanno nel browser
const leggi = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
let avvisato = false;
const scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (!avvisato) { avvisato = true; avvisa("Il browser non ha più posto, o non lascia salvare. Salva il progetto come file."); } return false; } };
let indice = leggi("officina-indice", []), P = null, aperto = "main.lua", ritardo = 0;
const salva = () => { clearTimeout(ritardo); ritardo = setTimeout(salvaOra, 350); };
function salvaOra() { if (!P) return; clearTimeout(ritardo); scrivi("officina-p-" + P.id, P); const v = indice.find(x => x.id === P.id); if (v) { v.nome = P.nome; v.quando = Date.now(); } else indice.push({ id: P.id, nome: P.nome, quando: Date.now() }); scrivi("officina-indice", indice); }
addEventListener("pagehide", salvaOra); document.addEventListener("visibilitychange", () => { if (document.hidden) salvaOra(); });
const nomeLibero = n => { let k = n, i = 2; while (indice.some(x => x.nome === k)) k = n + " " + i++; return k; };
function crea(nome, file) { salvaOra(); P = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: nomeLibero(nome || "Senza nome"), file: copia(file) }; aperto = "main.lua"; salvaOra(); mostra(); }
function apriProgetto(id) { salvaOra(); const x = leggi("officina-p-" + id, null); if (!x) { indice = indice.filter(v => v.id !== id); scrivi("officina-indice", indice); return inizio(); } P = x; aperto = P.file["main.lua"] ? "main.lua" : Object.keys(P.file)[0]; salvaOra(); ferma(); mostra(); }

// ───────── finestre di dialogo
function chiedi(html, dopo) {
  const d = $("dialogo"); d.innerHTML = `<form method="dialog">${html}</form>`; if (!d.open) d.showModal();
  return new Promise(r => { d.onclose = () => r(d.returnValue && d.returnValue !== "no" ? { v: d.returnValue, d } : null); d.returnValue = ""; d.focus(); dopo && dopo(d); });
}
const avvisa = t => chiedi(`<h2>${esc(t)}</h2><div class="fila"><button class="si" value="ok">Va bene</button></div>`);
async function nuovo() {
  const lumi = leggi("lumi-mia", null);
  const voci = Object.entries(Modelli).map(([k, m]) => `<button value="${k}">${esc(m.nome)}<small>${esc(m.cosa)}</small></button>`).join("") + (lumi ? `<button value="lumi">La mia Lumi<small>Quella che hai rimontato</small></button>` : "");
  const r = await chiedi(`<h2>Da dove parti?</h2><p>Qui ti eserciti e provi idee. Il gioco della squadra si fa sul pc, con LÖVE.</p><div class="voci">${voci}</div><div class="fila"><button class="piatto" value="no">Chiudi</button></div>`);
  if (!r) return P || crea("Pagina vuota", Modelli.vuoto.file);
  r.v === "lumi" ? crea("La mia Lumi", lumi) : crea(Modelli[r.v].nome, Modelli[r.v].file);
}
async function menu() {
  salvaOra();
  const r = await chiedi(`<h2>${esc(P.nome)}</h2><p>I progetti stanno solo in questo browser. Se il computer non è tuo, salvali come file.</p>${indice.length > 1 ? `<label class="fila" style="justify-content:start;margin:0 0 12px">Passa a <select id="altri" style="background:var(--alone);color:var(--dentro);min-height:44px;border-radius:12px;padding:0 10px;flex:1">${[...indice].sort((a, b) => b.quando - a.quando).map(x => `<option value="${esc(x.id)}"${x.id === P.id ? " selected" : ""}>${esc(x.nome)}</option>`).join("")}</select></label>` : ""}<div class="voci"><button value="salva">Salva come file<small>Una cartella .zip: dentro c'è un gioco LÖVE vero</small></button><button value="apri">Apri da file<small>Uno .zip salvato qui, oppure Lua, PNG, WAV</small></button><button value="nuovo">Nuovo progetto</button><button value="nome">Cambia nome</button><button value="butta">Elimina questo progetto</button></div><div class="fila"><button class="piatto" value="no">Chiudi</button></div>`, d => { const s = d.querySelector("#altri"); if (s) s.onchange = () => { d.close("no"); apriProgetto(s.value); }; });
  if (!r) return;
  if (r.v === "salva") esporta(); if (r.v === "apri") $("apri").click(); if (r.v === "nuovo") nuovo();
  if (r.v === "nome") { const n = await nome("Come si chiama?", P.nome); if (n) { P.nome = n; salvaOra(); elenco(); } }
  if (r.v === "butta") { const s = await chiedi(`<h2>Elimino «${esc(P.nome)}»?</h2><p>Non si torna indietro.</p><div class="fila"><button class="piatto" value="no">No</button><button class="si" value="si">Elimina</button></div>`); if (s) { try { localStorage.removeItem("officina-p-" + P.id); } catch (e) {} indice = indice.filter(x => x.id !== P.id); scrivi("officina-indice", indice); P = null; inizio(); } }
}
const nome = async (titolo, v = "") => { const r = await chiedi(`<h2>${esc(titolo)}</h2><input id="nomeNuovo" value="${esc(v)}" maxlength="40" autocomplete="off"><div class="fila"><button class="piatto" value="no" formnovalidate>Annulla</button><button class="si" value="ok">Va bene</button></div>`, d => { const i = d.querySelector("input"); i.focus(); i.select(); i.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); d.close("ok"); } }; }); return r ? $("nomeNuovo").value.trim() : ""; };

// ───────── file del progetto
const TIPI = { lua: ".lua", sprite: ".png", musica: ".wav", effetto: ".wav" };
function byte(f) { return f.t === "lua" ? enc.encode(f.s) : f.t === "sprite" ? Arte.png(f) : f.t === "musica" ? Arte.wav(Arte.musica(f)) : f.t === "effetto" ? Arte.wav(Arte.effetto(f)) : Arte.daBase64(f.b); }
const pulito = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "_").replace(/[^\w.-]/g, "");
async function aggiungi() {
  const r = await chiedi(`<h2>Che cosa aggiungi?</h2><div class="voci"><button value="sprite">Uno sprite<small>Lo disegni quadretto per quadretto</small></button><button value="musica">Una musica<small>La componi su una griglia</small></button><button value="effetto">Un suono<small>Pop, salto, porta, passo</small></button><button value="lua">Un file Lua<small>Per dividere il codice</small></button><button value="pc">Un file dal computer<small>PNG, WAV, OGG, MP3, oppure un altro progetto</small></button></div><div class="fila"><button class="piatto" value="no">Chiudi</button></div>`);
  if (!r) return; if (r.v === "pc") return $("apri").click();
  let n = pulito(await nome("Come si chiama?", { sprite: "disegno", musica: "musica2", effetto: "suono", lua: "altro" }[r.v])); if (!n) return;
  if (!n.endsWith(TIPI[r.v])) n = n.replace(/\.\w+$/, "") + TIPI[r.v]; if (P.file[n]) return avvisa(`${n} c'è già.`);
  P.file[n] = { sprite: { t: "sprite", w: 16, h: 16, disegni: [Array(16).fill(".".repeat(16))] }, musica: { ...copia(Arte.MELODIA), note: Array.from({ length: 16 }, () => []) }, effetto: { t: "effetto", tipo: "pop", altezza: 0, lungo: 1 }, lua: { t: "lua", s: "-- " + n + "\n" } }[r.v];
  aperto = n; salva(); mostra();
}
async function cambiaFile() {
  const r = await chiedi(`<h2>${esc(aperto)}</h2><div class="voci">${aperto === "main.lua" ? "<p>LÖVE parte sempre da main.lua: questo nome non si cambia.</p>" : '<button value="nome">Cambia nome</button><button value="butta">Elimina il file</button>'}<button value="doppio">Fanne una copia</button></div><div class="fila"><button class="piatto" value="no">Chiudi</button></div>`);
  if (!r) return; const f = P.file[aperto], est = aperto.slice(aperto.lastIndexOf("."));
  if (r.v === "butta") { delete P.file[aperto]; aperto = "main.lua"; } else {
    let n = pulito(await nome("Nuovo nome", r.v === "doppio" ? aperto.replace(est, "_2" + est) : aperto)); if (!n) return; if (!n.endsWith(est)) n = n.replace(/\.\w+$/, "") + est; if (n === aperto) return; if (P.file[n]) return avvisa(`${n} c'è già.`);
    P.file = r.v === "doppio" ? { ...P.file, [n]: copia(f) } : Object.fromEntries(Object.entries(P.file).map(([k, v]) => [k === aperto ? n : k, v])); aperto = n; }
  salva(); mostra();
}

// ───────── salvare e aprire file
const scarica = window.claude && claude.use ? claude.use("downloads").catch(() => null) : null;
async function esporta() {
  const file = Object.entries(P.file).map(([nome, f]) => ({ nome, dati: byte(f) })), fonti = Object.fromEntries(Object.entries(P.file).filter(([, f]) => ["sprite", "musica", "effetto"].includes(f.t)));
  file.push({ nome: "officina.json", dati: enc.encode(JSON.stringify({ nome: P.nome, fonti })) });
  const blob = Zip.scrivi(file), n = (pulito(P.nome) || "gioco") + ".zip", d = scarica && await Promise.race([scarica, new Promise(r => setTimeout(r, 8000, null))]);
  if (d) { try { await d.save({ filename: n, data: blob }); } catch (e) {} return; }
  if (window.claude) return avvisa("Da questa pagina non si può salvare un file. Il progetto resta comunque in questo browser.");
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$("apri").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (f.size > 6e6) return avvisa("Il file è troppo grande: al massimo 6 MB.");
  const buf = await f.arrayBuffer(), nomeF = pulito(f.name);
  if (/\.(zip|love)$/i.test(f.name)) {
    let l; try { l = await Zip.leggi(buf); } catch (x) { return avvisa("Non riesco ad aprire questo zip."); }
    const m = l.find(x => /(^|\/)main\.lua$/.test(x.nome)), base = m ? m.nome.slice(0, -8) : ""; const j = l.find(x => x.nome === base + "officina.json"); let info = { fonti: {} }; try { if (j) info = JSON.parse(dec.decode(j.dati)); } catch (x) {}
    const nuovi = {}; for (const x of l) { if (!x.nome.startsWith(base) || x === j) continue; const n = x.nome.slice(base.length); if (/\.lua$/.test(n)) nuovi[n] = { t: "lua", s: dec.decode(x.dati) }; else if (info.fonti && valido(info.fonti[n])) nuovi[n] = info.fonti[n]; else if (/\.(png|jpe?g|wav|ogg|mp3)$/i.test(n)) nuovi[n] = { t: "bin", b: b64(x.dati) }; }
    if (!Object.keys(nuovi).length) return avvisa("In questo zip non c'è un gioco.");
    const r = await chiedi(`<h2>${esc(info.nome || f.name)}</h2><div class="voci"><button value="nuovo">Aprilo come progetto<small>Quello che hai adesso resta salvato</small></button></div><p style="margin-top:14px">Oppure prendi solo alcuni file e mettili in «${esc(P.nome)}»:</p>${Object.keys(nuovi).map(n => `<label style="display:flex;gap:10px;min-height:36px;align-items:center"><input type="checkbox" style="width:22px;min-height:22px;box-shadow:none" name="f" value="${esc(n)}">${esc(n)}${P.file[n] ? " <small>(sostituisce il tuo)</small>" : ""}</label>`).join("")}<div class="fila"><button class="piatto" value="no">Annulla</button><button class="si" value="prendi">Prendi i file scelti</button></div>`);
    if (!r) return; if (r.v === "nuovo") return nuovi["main.lua"] ? crea(info.nome || f.name.replace(/\.\w+$/, ""), nuovi) : avvisa("Non c'è main.lua: prendi solo i file che ti servono.");
    const scelti = [...$("dialogo").querySelectorAll("input[name=f]:checked")].map(x => x.value); scelti.forEach(n => { P.file[n] = nuovi[n]; }); if (scelti[0]) aperto = scelti[0]; salva(); return mostra();
  }
  if (!/\.(lua|png|jpe?g|wav|ogg|mp3)$/.test(nomeF)) return avvisa("Questo tipo di file qui non serve.");
  if (P.file[nomeF] && !await chiedi(`<h2>${esc(nomeF)} c'è già. Lo sostituisco?</h2><div class="fila"><button class="piatto" value="no">No</button><button class="si" value="si">Sostituisci</button></div>`)) return;
  P.file[nomeF] = /\.lua$/.test(nomeF) ? { t: "lua", s: dec.decode(buf) } : { t: "bin", b: b64(new Uint8Array(buf)) }; aperto = nomeF; salva(); mostra();
});
function valido(f) { return !!f && ((f.t === "sprite" && f.w > 0 && f.w <= 64 && f.h > 0 && f.h <= 64 && Array.isArray(f.disegni) && f.disegni.length > 0 && f.disegni.every(d => Array.isArray(d) && d.length === f.h && d.every(r => typeof r === "string" && r.length === f.w))) || (f.t === "musica" && [16, 32].includes(f.passi) && f.bpm >= 40 && f.bpm <= 240 && Array.isArray(f.note) && f.note.length === f.passi && f.note.every(n => Array.isArray(n) && n.every(k => k >= 0 && k < 10)) && Array.isArray(f.batteria)) || (f.t === "effetto" && Arte.EFFETTI[f.tipo] && f.lungo > 0 && f.lungo <= 4)); }

// ───────── schede e pannelli
let cm = null, smonta = () => {};
function elenco() { $("progetto").innerHTML = [...indice].sort((a, b) => b.quando - a.quando).map(x => `<option value="${esc(x.id)}"${x.id === P.id ? " selected" : ""}>${esc(x.nome)}</option>`).join(""); }
function mostra() {
  elenco(); smonta(); smonta = () => {};
  if (!P.file[aperto]) aperto = Object.keys(P.file)[0];
  $("file").innerHTML = Object.keys(P.file).map(n => `<button role="tab" aria-selected="${n === aperto}" data-n="${esc(n)}">${esc(n)}</button>`).join("");
  $("file").querySelector("[aria-selected=true]").scrollIntoView({ block: "nearest", inline: "nearest" });
  const f = P.file[aperto], a = $("area"); a.innerHTML = ""; cm = null;
  if (f.t === "lua") {
    cm = CodeMirror(a, { value: f.s, mode: "lua", lineNumbers: true, indentUnit: 2, tabSize: 2, lineWrapping: true, matchBrackets: true, autoCloseBrackets: true, styleActiveLine: true, inputStyle: "contenteditable", extraKeys: { "Ctrl-Enter": avvia, "Cmd-Enter": avvia, F5: avvia, Tab: c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("  ") } });
    cm.getInputField().setAttribute("aria-label", "Codice di " + aperto);
    cm.on("change", (c, m) => { if (m.origin !== "setValue" && m.text.some(t => /[“”]/.test(t))) { const q = c.getCursor(); c.setValue(c.getValue().replace(/[“”]/g, '"')); c.setCursor(q); } f.s = c.getValue(); c.eachLine(l => { c.removeLineClass(l, "background", "riga-rotta"); }); salva(); });
  } else ({ sprite: pannelloSprite, musica: pannelloMusica, effetto: pannelloEffetto, bin: pannelloBin })[f.t](a, f, aperto);
}
$("file").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; aperto = b.dataset.n; mostra(); });
$("piu").addEventListener("click", aggiungi); $("cambia").addEventListener("click", cambiaFile);
$("progetto").addEventListener("change", e => apriProgetto(e.target.value)); $("menu").addEventListener("click", menu);
const pannello = (a, html) => { a.innerHTML = `<div class="pann">${html}</div>`; };
const usa = codice => `<div class="usa"><pre>${esc(codice)}</pre><button data-copia>Copia</button></div>`;
$("area").addEventListener("click", async e => { const b = e.target.closest("[data-copia]"); if (!b) return; const p = b.previousElementSibling; try { await navigator.clipboard.writeText(p.textContent); b.textContent = "Copiato: incollalo nel codice"; } catch (x) { getSelection().selectAllChildren(p); b.textContent = "Selezionato: premi Ctrl+C"; } setTimeout(() => { b.textContent = "Copia"; }, 2500); });

// ───────── sprite
let colore = "3", attrezzo = "matita", quale = 0, ritmo = 8;
function pannelloSprite(a, f, n) {
  const v = n.replace(/\.\w+$/, "").replace(/\W/g, "_"), indietro = []; quale = Math.min(quale, f.disegni.length - 1); let ombra = true, giu = false, vivo = true;
  pannello(a, `<div class="fila"><button data-a="matita">Matita</button><button data-a="gomma">Gomma</button><button data-a="secchio">Riempi</button><button id="annulla" class="piatto">Annulla</button></div>
  <canvas id="quadro" class="pix" aria-label="Il disegno, a quadretti"></canvas><div id="tavolozza" aria-label="Colori"></div>
  <div class="fila"><strong>Disegni</strong><span id="strisce" class="fila"></span><button id="altro">+ Copia</button><button id="via" class="piatto">Togli</button></div>
  <div class="fila"><canvas id="anteprima" class="pix" style="width:96px;height:96px;background:var(--fuori);border-radius:12px"></canvas><label>Velocità <input type="range" id="ritmo" min="1" max="16" value="${ritmo}"><span id="ritmoN"></span></label><label>Misura <select id="misura">${[8, 16, 24, 32].map(x => `<option${x === f.w ? " selected" : ""}>${x}</option>`).join("")}</select></label></div>${usa("")}`);
  const q = $("quadro"), z = Math.floor(416 / f.w); q.width = f.w * z; q.height = f.h * z;
  const disegna = () => {
    const x = q.getContext("2d"); x.clearRect(0, 0, q.width, q.height);
    if (ombra && quale > 0) { x.globalAlpha = .22; Arte.dipingi(f, x, 0, 0, z, quale - 1); x.globalAlpha = 1; }
    Arte.dipingi(f, x, 0, 0, z, quale); x.strokeStyle = "#ffffff14"; x.beginPath(); for (let i = 1; i < f.w; i++) { x.moveTo(i * z + .5, 0); x.lineTo(i * z + .5, q.height); x.moveTo(0, i * z + .5); x.lineTo(q.width, i * z + .5); } x.stroke();
  };
  const strisce = () => { $("strisce").innerHTML = f.disegni.map((_, i) => `<button data-i="${i}" aria-pressed="${i === quale}" aria-label="Disegno ${i + 1}"><canvas class="pix" width="${f.w}" height="${f.h}" style="width:40px;height:40px"></canvas></button>`).join(""); $("strisce").querySelectorAll("canvas").forEach((c, i) => Arte.dipingi(f, c.getContext("2d"), 0, 0, 1, i)); const k = f.disegni.length; a.querySelector(".usa pre").textContent = k > 1 ? `-- in love.load\n${v} = love.graphics.newImage("${n}")\n${v}_disegni = {}\nfor i = 1, ${k} do\n  ${v}_disegni[i] = love.graphics.newQuad((i - 1) * ${f.w}, 0, ${f.w}, ${f.h}, ${v})\nend\n\n-- in love.draw\nn = math.floor(love.timer.getTime() * ${ritmo}) % ${k} + 1\nlove.graphics.draw(${v}, ${v}_disegni[n], 100, 100, 0, 6)` : `-- in love.load\n${v} = love.graphics.newImage("${n}")\n\n-- in love.draw\nlove.graphics.draw(${v}, 100, 100, 0, 6)   -- 6 volte più grande`; };
  const attrezzi = () => { a.querySelectorAll("[data-a]").forEach(b => { b.classList.toggle("scelto", b.dataset.a === attrezzo); b.setAttribute("aria-pressed", b.dataset.a === attrezzo); }); $("tavolozza").innerHTML = Object.entries(Arte.COLORI).filter(([k]) => k !== ".").map(([k, c]) => `<button data-c="${k}" style="background:${c}" aria-label="Colore ${c}" aria-pressed="${k === colore && attrezzo !== "gomma"}"></button>`).join(""); };
  const tutto = () => { disegna(); strisce(); $("ritmoN").textContent = ritmo + " al secondo"; };
  const ricorda = () => { indietro.push(JSON.stringify(f.disegni)); if (indietro.length > 60) indietro.shift(); };
  const metti = (d, x, y, c) => { if (x >= 0 && y >= 0 && x < f.w && y < f.h) d[y] = d[y].slice(0, x) + c + d[y].slice(x + 1); };
  const punto = e => { const r = q.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * f.w), Math.floor((e.clientY - r.top) / r.height * f.h)]; };
  let ultimo = null;
  const tocca = e => { const d = f.disegni[quale], [x, y] = punto(e), c = attrezzo === "gomma" ? "." : colore;
    if (attrezzo === "secchio") { const era = d[y] && d[y][x]; if (era === undefined || era === c) return; const pila = [[x, y]]; while (pila.length) { const [i, j] = pila.pop(); if (i < 0 || j < 0 || i >= f.w || j >= f.h || d[j][i] !== era) continue; metti(d, i, j, c); pila.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } }
    else { const [a0, b0] = ultimo || [x, y], k = Math.max(Math.abs(x - a0), Math.abs(y - b0), 1); for (let i = 0; i <= k; i++) metti(d, Math.round(a0 + (x - a0) * i / k), Math.round(b0 + (y - b0) * i / k), c); ultimo = [x, y]; }
    disegna(); };
  q.addEventListener("pointerdown", e => { e.preventDefault(); q.setPointerCapture(e.pointerId); ricorda(); giu = true; ultimo = null; tocca(e); }); q.addEventListener("pointermove", e => { if (giu && attrezzo !== "secchio") tocca(e); }); const su = () => { if (giu) { giu = false; strisce(); salva(); } }; q.addEventListener("pointerup", su); q.addEventListener("pointercancel", su);
  a.querySelector(".pann").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.a) { attrezzo = b.dataset.a; attrezzi(); } else if (b.dataset.c) { colore = b.dataset.c; if (attrezzo === "gomma") attrezzo = "matita"; attrezzi(); } else if (b.dataset.i) { quale = +b.dataset.i; tutto(); }
    else if (b.id === "altro") { if (f.disegni.length >= 16) return; ricorda(); f.disegni.splice(quale + 1, 0, [...f.disegni[quale]]); quale++; tutto(); salva(); } else if (b.id === "via") { if (f.disegni.length < 2) return; ricorda(); f.disegni.splice(quale, 1); quale = Math.min(quale, f.disegni.length - 1); tutto(); salva(); }
    else if (b.id === "annulla" && indietro.length) { f.disegni = JSON.parse(indietro.pop()); quale = Math.min(quale, f.disegni.length - 1); tutto(); salva(); } });
  $("ritmo").addEventListener("input", e => { ritmo = +e.target.value; tutto(); });
  $("misura").addEventListener("change", e => { const m = +e.target.value; f.disegni = f.disegni.map(d => Array.from({ length: m }, (_, j) => ((d[j] || "") + ".".repeat(m)).slice(0, m))); f.w = f.h = m; salva(); mostra(); });
  const an = $("anteprima"); an.width = f.w; an.height = f.h; const gira = t => { if (!vivo) return; const x = an.getContext("2d"); x.clearRect(0, 0, f.w, f.h); Arte.dipingi(f, x, 0, 0, 1, Math.floor(t / 1000 * ritmo) % f.disegni.length); requestAnimationFrame(gira); }; requestAnimationFrame(gira);
  smonta = () => { vivo = false; }; attrezzi(); tutto();
}

// ───────── musica
function pannelloMusica(a, f, n) {
  const v = n.replace(/\.\w+$/, "").replace(/\W/g, "_"), BAT = ["cassa", "rullante", "piatti"]; let suono = null, vivo = true, pennello = 1, giu = false, rif = 0;
  pannello(a, `<div class="fila"><button class="si" id="suona">Ascolta</button><button data-s="allegra">Allegra</button><button data-s="triste">Triste</button><label>Velocità <input type="range" id="bpm" min="50" max="180" value="${f.bpm}"></label></div>
  <div style="overflow-x:auto"><div id="griglia" style="grid-template-columns:auto repeat(${f.passi},minmax(17px,1fr));min-width:${f.passi * 21 + 64}px"></div></div>
  <div class="fila"><label>Voce <select id="voce"><option value="quadra">videogioco</option><option value="triangolo">flauto</option><option value="dolce">organetto</option></select></label><label><input type="checkbox" id="basso"${f.basso ? " checked" : ""} style="width:22px;height:22px"> Basso</label><label>Lunga <select id="passi"><option value="16">una battuta</option><option value="32">due battute</option></select></label><button id="sorpresa">Sorprendimi</button><button id="vuota" class="piatto">Svuota</button></div>
  <p style="margin:0;color:var(--rosa)">Prova la stessa melodia allegra e poi triste: le note che tocchi restano al loro posto.</p>${usa(`-- in love.load\n${v} = love.audio.newSource("${n}", "static")\n${v}:setLooping(true)      -- ricomincia da capo\n${v}:play()\n\n-- quando vuoi\n${v}:setVolume(0.5)          -- da 0 a 1\n${v}:setPitch(0.8)           -- più lenta e più bassa`)}`);
  $("voce").value = f.voce; $("passi").value = f.passi;
  const acceso = (r, c) => r < 10 ? f.note[c].includes(9 - r) : !!(f.batteria[r - 10] || [])[c];
  const metti = (r, c, si) => { if (r < 10) { const k = 9 - r, i = f.note[c].indexOf(k); if (si && i < 0) f.note[c].push(k); if (!si && i >= 0) f.note[c].splice(i, 1); } else { f.batteria[r - 10] = f.batteria[r - 10] || Array(f.passi).fill(0); f.batteria[r - 10][c] = si ? 1 : 0; } };
  const griglia = () => { let h = ""; for (let r = 0; r < 13; r++) { h += `<span>${r < 10 ? (r === 0 ? "acuto" : r === 9 ? "grave" : "") : BAT[r - 10]}</span>`; for (let c = 0; c < f.passi; c++) h += `<button data-r="${r}" data-q="${c}" class="${r > 9 ? "bat " : ""}${c % 4 === 0 ? "q " : ""}${acceso(r, c) ? "su" : ""}" aria-pressed="${acceso(r, c)}" aria-label="${r < 10 ? "nota " + (10 - r) : BAT[r - 10]}, passo ${c + 1}"></button>`; } $("griglia").innerHTML = h; };
  const modi = () => a.querySelectorAll("[data-s]").forEach(b => { b.classList.toggle("scelto", b.dataset.s === f.scala); b.setAttribute("aria-pressed", b.dataset.s === f.scala); });
  const cambiato = () => { salva(); if (suono) { clearTimeout(rif); rif = setTimeout(() => { if (suono) parti((suono.ac.currentTime - suono.inizio) % suono.durata / suono.durata); }, 120); } };
  const parti = (da = 0) => { if (suono) suono.ferma(); const b = Arte.musica(f), k = Math.floor(da * b.length), g = new Float32Array(b.length); g.set(b.subarray(k)); g.set(b.subarray(0, k), b.length - k); suono = Arte.suona(g, { ciclo: true, volume: .8 }); suono.inizio -= da * suono.durata; $("suona").textContent = "Ferma"; };
  const zitto = () => { if (suono) suono.ferma(); suono = null; if ($("suona")) $("suona").textContent = "Ascolta"; };
  const passa = e => { const b = document.elementFromPoint(e.clientX, e.clientY); if (!b || !b.dataset || b.dataset.r === undefined || !$("griglia").contains(b)) return; const r = +b.dataset.r, c = +b.dataset.q; if (acceso(r, c) === !!pennello) return; metti(r, c, pennello); b.classList.toggle("su", !!pennello); b.setAttribute("aria-pressed", !!pennello); if (pennello && !suono) { const solo = { ...f, passi: 16, basso: false, note: Array.from({ length: 16 }, () => []), batteria: [Array(16).fill(0), Array(16).fill(0), Array(16).fill(0)] }; if (r < 10) solo.note[0] = [9 - r]; else solo.batteria[r - 10][0] = 1; Arte.suona(Arte.musica(solo).subarray(0, Arte.SR * .5), { volume: .8 }); } cambiato(); };
  $("griglia").addEventListener("pointerdown", e => { const b = e.target.closest("button"); if (!b) return; e.preventDefault(); giu = true; pennello = acceso(+b.dataset.r, +b.dataset.q) ? 0 : 1; passa(e); }); const muovi = e => { if (giu) passa(e); }, su = () => { giu = false; }; addEventListener("pointermove", muovi); addEventListener("pointerup", su);
  $("griglia").addEventListener("keydown", e => { const b = e.target.closest("button"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); const r = +b.dataset.r, c = +b.dataset.q, s = !acceso(r, c); metti(r, c, s); b.classList.toggle("su", s); b.setAttribute("aria-pressed", s); cambiato(); } });
  a.querySelector(".pann").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.id === "suona") suono ? zitto() : parti(); if (b.dataset.s) { f.scala = b.dataset.s; modi(); cambiato(); if (!suono) parti(); }
    if (b.id === "vuota") { f.note = Array.from({ length: f.passi }, () => []); f.batteria = [0, 0, 0].map(() => Array(f.passi).fill(0)); griglia(); cambiato(); }
    if (b.id === "sorpresa") { let k = 4; f.note = Array.from({ length: f.passi }, (_, i) => { if (i % 2 && Math.random() < .6) return []; k = Math.max(0, Math.min(9, k + Math.round(Math.random() * 4 - 2))); return [k]; }); griglia(); cambiato(); if (!suono) parti(); } });
  $("bpm").addEventListener("input", e => { f.bpm = +e.target.value; cambiato(); }); $("voce").addEventListener("change", e => { f.voce = e.target.value; cambiato(); }); $("basso").addEventListener("change", e => { f.basso = e.target.checked; cambiato(); });
  $("passi").addEventListener("change", e => { const p = +e.target.value; f.note = Array.from({ length: p }, (_, i) => [...(f.note[i % f.passi] || [])]); f.batteria = [0, 1, 2].map(k => Array.from({ length: p }, (_, i) => (f.batteria[k] || [])[i % f.passi] || 0)); f.passi = p; salva(); mostra(); });
  let era = -1; const testina = () => { if (!vivo) return; const c = suono ? Math.floor((suono.ac.currentTime - suono.inizio) % suono.durata / suono.durata * f.passi) : -1; if (c !== era) { a.querySelectorAll(".ora").forEach(b => b.classList.remove("ora")); if (c >= 0) a.querySelectorAll(`[data-q="${c}"]`).forEach(b => b.classList.add("ora")); era = c; } requestAnimationFrame(testina); }; requestAnimationFrame(testina);
  smonta = () => { vivo = false; zitto(); removeEventListener("pointermove", muovi); removeEventListener("pointerup", su); }; griglia(); modi();
}

function pannelloEffetto(a, f, n) {
  const v = n.replace(/\.\w+$/, "").replace(/\W/g, "_");
  pannello(a, `<div class="fila">${Object.keys(Arte.EFFETTI).map(k => `<button data-e="${k}">${k}</button>`).join("")}</div><div class="fila"><label>Altezza <input type="range" id="alt" min="-18" max="18" value="${f.altezza}"></label><label>Durata <input type="range" id="lun" min="0.4" max="3" step="0.1" value="${f.lungo}"></label><button class="si" id="senti">Ascolta</button></div>${usa(`-- in love.load\n${v} = love.audio.newSource("${n}", "static")\n\n-- quando succede qualcosa\n${v}:stop()\n${v}:play()`)}`);
  const via = () => Arte.suona(Arte.effetto(f)), modi = () => a.querySelectorAll("[data-e]").forEach(b => { b.classList.toggle("scelto", b.dataset.e === f.tipo); });
  a.querySelector(".pann").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.e) { f.tipo = b.dataset.e; salva(); modi(); via(); } if (b.id === "senti") via(); });
  $("alt").addEventListener("change", e => { f.altezza = +e.target.value; salva(); via(); }); $("lun").addEventListener("change", e => { f.lungo = +e.target.value; salva(); via(); }); modi();
}
function pannelloBin(a, f, n) {
  const img = /\.(png|jpe?g)$/i.test(n), url = URL.createObjectURL(new Blob([Arte.daBase64(f.b)], { type: img ? "image/png" : "audio/" + n.split(".").pop() })), v = n.replace(/\.\w+$/, "").replace(/\W/g, "_");
  pannello(a, (img ? `<img src="${url}" alt="" style="max-width:100%;max-height:50vh;background:var(--fuori);border-radius:12px;image-rendering:pixelated">` : `<audio controls src="${url}"></audio>`) + usa(img ? `-- in love.load\n${v} = love.graphics.newImage("${n}")\n\n-- in love.draw\nlove.graphics.draw(${v}, 100, 100)` : `-- in love.load\n${v} = love.audio.newSource("${n}", "stream")\n${v}:play()`));
  smonta = () => URL.revokeObjectURL(url);
}

// ───────── la finestra di LÖVE
let cornice = null, righe = [], errore = null, attesa = 0;
function vista(v) { document.body.dataset.vista = v; $("viste").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); if (v === "scrivi" && cm) cm.refresh(); }
$("viste").addEventListener("click", e => { const b = e.target.closest("button"); if (b) vista(b.dataset.v); });
function ferma() { if (cornice) cornice.remove(); cornice = null; $("invito").hidden = false; righe = []; errore = null; $("console").hidden = true; $("avvia").textContent = "Avvia"; }
function avvia() {
  if (!P) return; salvaOra(); smonta === null || (cm || mostra()); if (cornice) cornice.remove(); righe = []; errore = null; $("console").hidden = true; $("invito").hidden = true; $("avvia").textContent = "Avvia"; vista("gioca"); if (innerWidth > 820) document.body.dataset.vista = "scrivi";
  cornice = document.createElement("iframe"); cornice.title = "Il gioco"; cornice.allow = "autoplay; fullscreen; gamepad"; cornice.src = "gioca.html"; $("schermo").append(cornice);
}
addEventListener("message", e => {
  if (!cornice || e.source !== cornice.contentWindow || !e.data || e.data.da !== "love") return; const { tipo, x } = e.data;
  if (tipo === "pronto") { try { cornice.contentWindow.postMessage({ file: Object.entries(P.file).map(([nome, f]) => ({ nome, dati: byte(f) })) }, "*"); } catch (err) { avvisa("Un file del progetto è rovinato."); } }
  if (tipo === "partito") cornice.focus(); if (tipo === "rilancia") avvia(); if (tipo === "rotto") { errore = "Error: " + x; stampa(); }
  if (tipo === "riga") { if (/^Error: /.test(x) && !errore) errore = x; else if (!errore) { righe.push(x); if (righe.length > 80) righe.splice(0, 40); } if (!attesa) attesa = setTimeout(() => { attesa = 0; stampa(); }, 120); }
});
function stampa() {
  const c = $("console"); if (!errore && !righe.length) return; c.hidden = false;
  if (errore) { const t = Errori(errore); c.innerHTML = `<p class="e">${t.riga && P.file[t.file] ? `${esc(t.file)}, riga ${t.riga}: ${esc(t.testo)}` : esc(t.testo[0].toUpperCase() + t.testo.slice(1))}.</p><p class="o">${esc(errore.replace(/^Error: (Syntax error: )?/, ""))}</p>${t.riga && P.file[t.file] ? "<button>Portami lì</button>" : ""}` + (righe.length ? `<div style="margin-top:10px">${righe.slice(-8).map(r => `<p class="r">${esc(r)}</p>`).join("")}</div>` : ""); const b = c.querySelector("button"); if (b) b.onclick = () => { aperto = t.file; mostra(); vista("scrivi"); if (cm) { const l = Math.min(t.riga, cm.lineCount()) - 1; cm.addLineClass(l, "background", "riga-rotta"); cm.setCursor(l, 0); cm.scrollIntoView({ line: l, ch: 0 }, 120); cm.focus(); } }; }
  else { c.innerHTML = righe.slice(-30).map(r => `<p class="r">${esc(r)}</p>`).join(""); c.scrollTop = c.scrollHeight; }
}
$("avvia").addEventListener("click", avvia);
addEventListener("keydown", e => { if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key === "Enter")) { e.preventDefault(); avvia(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); salvaOra(); } });

// ───────── si comincia
function inizio() { const u = [...indice].sort((a, b) => b.quando - a.quando)[0]; if (u) return apriProgetto(u.id); $("area").innerHTML = ""; $("file").innerHTML = ""; $("progetto").innerHTML = ""; ferma(); nuovo(); }
inizio();
const h = location.hash.slice(1); if (h === "lumi" && leggi("lumi-mia", null)) { const v = indice.find(x => x.nome === "La mia Lumi"); v ? (apriProgetto(v.id)) : crea("La mia Lumi", leggi("lumi-mia")); $("dialogo").open && $("dialogo").close("no"); } else if (Modelli[h] && !indice.some(x => x.nome === Modelli[h].nome)) { crea(Modelli[h].nome, Modelli[h].file); $("dialogo").open && $("dialogo").close("no"); }
}
