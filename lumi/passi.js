// passi.js · tutto quello che si legge e si fa in «Smonta Lumi»: testi, codice, disegni, controlli
window.Passi = (() => {
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ───────────────────────── disegni
const LUMI = ({ occhi = "aperti", bocca = 14, guance = .45, cuore = "", antenna = "#ffe03d", trema = false } = {}) => {
  const o = { aperti: '<ellipse cx="152" cy="118" rx="9" ry="13"/><ellipse cx="208" cy="118" rx="9" ry="13"/>',
    cuori: '<path id="oc" d="M152 132c-22-14-12-29 0-18 12-11 22 4 0 18z"/><path d="M208 132c-22-14-12-29 0-18 12-11 22 4 0 18z"/>',
    spenti: '<path d="M143 118h18M199 118h18" stroke="#ffe03d" stroke-width="5" stroke-linecap="round"/>',
    rotti: '<path d="M144 110l16 16m0-16l-16 16M200 110l16 16m0-16l-16 16" stroke="#ffe03d" stroke-width="5" stroke-linecap="round"/>' }[occhi];
  return `<svg viewBox="40 14 280 258" role="img" aria-label="Lumi, un piccolo robot a forma di uovo">
  <circle cx="180" cy="160" r="128" fill="var(--alone)"/><ellipse cx="180" cy="264" rx="92" ry="9" fill="#ee91ab"/>
  <g ${trema ? 'class="trema"' : ""}><path d="M180 52V32" stroke="var(--dentro)" stroke-width="5"/><circle cx="180" cy="27" r="9" fill="${antenna}"/>
  <path d="M84 176c-20 4-26 22-20 36M276 176c20 4 26 22 20 36" fill="none" stroke="var(--dentro)" stroke-width="7" stroke-linecap="round"/>
  <clipPath id="uovo"><path d="M180 50c66 0 98 56 98 118 0 62-42 94-98 94s-98-32-98-94c0-62 32-118 98-118z"/></clipPath>
  <g clip-path="url(#uovo)"><rect x="70" y="40" width="220" height="230" fill="var(--ombra)"/><ellipse cx="158" cy="138" rx="112" ry="112" fill="var(--guscio)"/></g>
  <path d="M84 186c60 12 132 12 192 0" fill="none" stroke="var(--dentro)" stroke-width="3"/>
  <rect x="112" y="80" width="136" height="86" rx="38" fill="var(--dentro)"/>
  <g fill="#ffe03d">${o}</g>
  <path d="M164 143q16 ${bocca} 32 0" fill="none" stroke="#ffe03d" stroke-width="5" stroke-linecap="round"/>
  <g fill="#f2385a" opacity="${guance}"><circle cx="131" cy="140" r="8"/><circle cx="229" cy="140" r="8"/></g>${cuore}</g></svg>`;
};
const FACCIA = (cx, cy, s, v, nome) => {
  v = Math.max(-100, Math.min(100, +v || 0)); const b = v * .34, su = v > 55;
  return `<g transform="translate(${cx} ${cy}) scale(${s})" role="img" aria-label="${nome}">
  <path d="M-58 6c-10-64 24-84 58-84s70 20 60 86c-2 16-8 24-14 28H-46c-6-4-10-14-12-30z" fill="#4a1c10"/>
  <path d="M-14 40h28v26h-28z" fill="#a9653e"/><path d="M-46-6c0-34 20-48 46-48s46 14 46 48c0 36-20 60-46 60s-46-24-46-60z" fill="#d08f63"/>
  <path d="M-48-10c4-30 24-34 40-30 22 6 40 2 48-12 14 10 14 28 10 46-6-14-14-22-24-26-20 8-52 6-74 22z" fill="#4a1c10"/>
  ${su ? '<path d="M-28-2q9-10 18 0M10-2q9-10 18 0" fill="none" stroke="#3a0b2b" stroke-width="5" stroke-linecap="round"/>' : '<g fill="#3a0b2b"><circle cx="-19" cy="-2" r="5.5"/><circle cx="19" cy="-2" r="5.5"/></g>'}
  <path d="M-30 ${-18 - Math.min(0, v) * -.03}L-10 ${-18 + Math.min(0, v) * .08}M30 ${-18 - Math.min(0, v) * -.03}L10 ${-18 + Math.min(0, v) * .08}" stroke="#4a1c10" stroke-width="5" stroke-linecap="round"/>
  <path d="M-20 ${26 - b / 4}Q0 ${26 + b} 20 ${26 - b / 4}" fill="none" stroke="#3a0b2b" stroke-width="5" stroke-linecap="round"/>
  ${v < -40 ? '<path d="M-24 8c-6 9-5 14 0 14s6-5 0-14z" fill="#bfe9ff"/>' : ""}</g>`;
};
const TELEFONO = (x, y, dentro, sotto) => `<g transform="translate(${x} ${y})"><rect width="146" height="214" rx="20" fill="var(--dentro)"/><rect x="9" y="12" width="128" height="${sotto ? 146 : 190}" rx="8" fill="#c9a4ff"/><svg x="9" y="12" width="128" height="${sotto ? 146 : 190}" viewBox="0 0 128 ${sotto ? 146 : 190}">${dentro}</svg>${sotto || ""}</g>`;
const dice = (t, k = "") => `<p class="dice ${k}">${esc(t)}</p>`;
const testo = v => v === undefined ? "…" : String(v);


// ───────────────────────── 1 · Smontala
const SMONTA = [
  { nome: "Testo", chiede: "Questa riga la fa parlare. Falle dire altro.",
    codice: 'lumi = "Mi manchi."', caldo: /(lumi\s*=\s*)("[^"\n]*")/, pezzi: ['"Ho fame."', '"Chi sei?"', '"Vai a dormire."'],
    scena: o => dice(testo(o.lumi)) + LUMI({}),
    fatto: o => o.lumi !== undefined && String(o.lumi).trim() !== "" && String(o.lumi).trim() !== "Mi manchi.",
    quasi: o => o.lumi === undefined ? "Senza virgolette Lua cerca qualcosa che si chiama così. Non c'è." : "",
    dice: "Non le mancavi. Qualcuno ha scritto una frase.", nota: "Un testo sta sempre tra virgolette.", mia: /lumi\s*=.*/ },

  { nome: "Numero", chiede: "Questo è il suo cuore. Portalo oltre 150.",
    codice: "battiti = 60", caldo: /(battiti\s*=\s*)([^\s]+)/, pezzi: ["0", "120", "180", "900"],
    scena: o => { const b = Math.max(0, +o.battiti || 0), amo = b > 150; return `<p class="dice">${esc(Math.round(b))} battiti</p>` + LUMI({ occhi: b === 0 ? "spenti" : amo ? "cuori" : "aperti", bocca: b === 0 ? 0 : 14, guance: Math.min(1, b / 170), trema: b > 400, antenna: amo ? "#f2385a" : "#ffe03d",
      cuore: `<path ${b ? `class="batte" style="animation-duration:${Math.max(.12, 60 / b).toFixed(2)}s"` : ""} d="M180 246c-40-24-20-50 0-31 20-19 40 7 0 31z" fill="${b ? "#f2385a" : "#b98b95"}"/>` }); },
    fatto: o => typeof o.battiti === "number" && o.battiti > 150, quasi: o => typeof o.battiti === "string" ? "Tra virgolette è un testo. Un cuore vuole un numero." : "", dice: "Innamorata. È bastato un numero.", nota: "I numeri non vogliono virgolette.", mia: /battiti\s*=.*/ },

  { nome: "Variabile", chiede: "Ale sorride nella foto, ma non sta bene. Fai vedere quello che sente.",
    codice: "sente = -60\nmostra = 80", caldo: /(mostra\s*=\s*)([^\n]+)/, pezzi: ["100", "0", "sente"],
    scena: o => `<svg viewBox="0 0 360 262" role="img" aria-label="A sinistra la foto di Ale, a destra Ale"><circle cx="262" cy="140" r="92" fill="var(--alone)"/>${TELEFONO(22, 20, FACCIA(64, 108, .98, o.mostra, "Ale nella foto"))}${FACCIA(262, 136, 1.15, o.sente, "Ale dal vivo")}<g font-family="Gabarito,sans-serif" font-weight="700" font-size="19" fill="var(--dentro)" text-anchor="middle"><text x="95" y="256">mostra</text><text x="262" y="256">sente</text></g></svg>`,
    fatto: o => o.mostra !== undefined && o.mostra === o.sente && o.sente === -60,
    quasi: o => o.sente !== -60 ? "Così cambi quello che sente. Comodo. Prova con quello che mostra." : "",
    dice: "Una riga. Dal vivo costa molto di più.", nota: "sente e mostra sono variabili: nomi che tengono un valore.", mia: /mostra\s*=.*/ },

  { nome: "Se", chiede: "Ale ha 12 like e sta male. Cambia la regola che ha in testa.",
    codice: 'if like > 100 then\n  umore = "bene"\nelse\n  umore = "male"\nend', caldo: /(if\s+)(.+?)(?=\s+then)/, pezzi: ["like > 1000", "like > 10", "like >= 0"], like: 12,
    scena: (o, S) => { const bene = o.umore === "bene"; return `<svg viewBox="0 0 360 262" role="img" aria-label="Il post di Ale con ${S.like} like"><circle cx="262" cy="140" r="92" fill="var(--alone)"/>${TELEFONO(22, 20, '<rect width="128" height="146" fill="#ffd98a"/><circle cx="94" cy="38" r="18" fill="#fff4ee"/><path d="M0 146V104l36-34 34 30 22-18 36 34v30z" fill="#e8637f"/>',
      `<g id="cuorelike" style="cursor:pointer" tabindex="0" role="button" aria-label="Metti dieci like"><rect x="9" y="160" width="128" height="46" fill="transparent"/><path class="batte" style="animation-duration:2s" d="M34 197c-26-16-13-34 0-21 13-13 26 5 0 21z" fill="#f2385a"/><text x="58" y="194" font-family="Gabarito,sans-serif" font-weight="700" font-size="24" fill="#fff4ee">${S.like}</text></g>`)}${FACCIA(262, 136, 1.15, bene ? 80 : o.umore === "male" ? -60 : 0, "Ale")}<text x="262" y="256" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="700" font-size="19" fill="var(--dentro)">${esc(testo(o.umore)).slice(0, 22)}</text></svg>`; },
    fatto: (o, S) => S.like === 12 && o.umore === "bene",
    quasi: (o, S) => S.like > 100 && o.umore === "bene" ? "A forza di like ci siamo. E domani? Cambia la regola." : "",
    dice: "Stessi 12 like. È cambiata la regola, non il numero.", nota: "if: se è vero fai questo. else: se no, quest'altro.", mia: /if\s+.*/ },

  { nome: "Lista", chiede: "Lumi ti dà sempre ragione. Aggiungi una risposta che non lo fa.",
    codice: 'risposte = {\n  "Hai ragione.",\n  "Hai sempre ragione.",\n}', caldo: /(\n)(\})/, pezzi: ['"L\'hai chiesto a Sami?",', '"Secondo me sbagli.",'], aggiunge: true,
    scena: o => { const r = []; for (let i = 1; i <= Math.min(o.quante || 0, 40); i++) r.push(o["r" + i]); const io = ["Ho litigato con Sami.", "Ho ragione io, vero?", "Con Sami ho chiuso.", "Faccio bene?"], mostro = r.slice(-3); return `<div class="chat">${mostro.map((t, i) => `<p class="io">${io[io.length - mostro.length + i]}</p><p class="lei${/^Hai (sempre )?ragione\.$/.test(t) ? "" : " nuova"}">${esc(t)}</p>`).join("") || '<p class="io">Faccio bene?</p><p class="lei">…</p>'}</div>`; },
    fatto: o => { for (let i = 1; i <= (o.quante || 0); i++) { const t = String(o["r" + i]).trim(); if (t && !/^Hai (sempre )?ragione\.?$/.test(t)) return true; } return false; },
    dice: "I chatbot veri non hanno una lista: le parole le calcolano. Ma hanno imparato che darti ragione ti piace.", nota: "Una lista sta tra { } e vuole le virgole.", mia: /\n\s*("(?!Hai ragione|Hai sempre)[^\n]*)/ },

  { nome: "Errore", chiede: "Rotta. L'errore dice la riga: che cosa manca?",
    codice: 'lumi = "Ci sono sempre\nfaccia = "felice"', caldo: null, pezzi: ['"'], chiude: true,
    scena: o => o.err ? dice(o.err, "err") + LUMI({ occhi: "rotti", bocca: -10, guance: 0, antenna: "#b98b95", trema: true }) : dice(testo(o.lumi)) + LUMI({ bocca: 18 }),
    fatto: o => !o.err && o.lumi !== undefined && o.faccia !== undefined,
    dice: "Riparata. Un errore non ti sgrida: ti dice dove guardare.", nota: "Le virgolette vanno sempre in coppia.", mia: /lumi\s*=.*/ },

  { nome: "LÖVE", chiede: "Piovono cuori. Falli salire.",
    codice: "y = 0\n\nfunction love.update(dt)\n  y = y + 90 * dt\nend\n\nfunction love.draw()\n  cuori(y)\nend", caldo: /(y\s*=\s*)(y\s*[^\n]+)/, pezzi: ["y + 400 * dt", "y - 90 * dt"], tela: "tutta", extra: { cuore: true }, azioni: ["disegna", .2],
    fatto: (o, S, r) => r.v.y < 0, dice: "Questo è LÖVE: update cambia, draw disegna, di continuo. Anche Balatro è fatto così.", nota: "dt è il tempo passato dall'ultimo giro.", mia: /y\s*=\s*y[^\n]*/ },
];

// ───────────────────────── 2 · Rimontala: nove pezzi che alla fine sono un main.lua intero
const TESTA = `-- Lumi, rimontata da me
g = love.graphics

function love.load()
  love.window.setMode(360, 280)
  love.window.setTitle("Lumi")
  g.setBackgroundColor(1, 0.7, 0.78)
  g.setNewFont(20)
end`;
const cerchi = q => q.filter(x => x.k === "cerchio"), rosso = x => x.c && x.c[0] > .8 && x.c[1] < .5;
const RIMONTA = [
  { nome: "Corpo", chiede: "Il corpo è finito di lato. Portalo al centro.", nota0: "La finestra è larga 360. I numeri sono x, y e raggio.",
    codice: 'function corpo()\n  g.setColor(1, 0.96, 0.93)\n  g.circle("fill", 60, 150, 95)\nend', caldo: /("fill",\s*)(-?[\d.]+)/, pezzi: ["120", "180", "300"], sol: 1, disegna: "corpo()",
    fatto: (o, S, r) => { const c = cerchi(r.quadri[0]).find(x => x.r >= 40); return c && Math.abs(c.x - 180) < 9; }, dice: "Al centro. 180 è la metà di 360.", nota: "x va verso destra, y va verso il basso." },
  { nome: "Schermo", chiede: "Lo schermo è acceso. Spegnilo.", nota0: "Un colore sono tre numeri: rosso, verde, blu.",
    codice: 'function schermo()\n  g.setColor(1, 1, 1)\n  g.rectangle("fill", 115, 95, 130, 80, 34)\nend', caldo: /(setColor\()([^)]*)/, pezzi: ["1, 0, 0", "0, 0, 1", "0.23, 0.04, 0.17"], sol: 2, disegna: "corpo() schermo()",
    fatto: (o, S, r) => { const c = r.quadri[0].find(x => x.k === "rett"); return c && c.c[0] + c.c[1] + c.c[2] < .7; }, dice: "Quasi nero. I colori vanno da 0, spento, a 1, acceso.", nota: "Tutti e tre a 1 fanno bianco." },
  { nome: "Occhi", chiede: "Le manca un occhio. Chiama occhio un'altra volta.",
    codice: 'function occhio(x)\n  g.setColor(1, 0.88, 0.24)\n  g.circle("fill", x, 128, 9)\nend\n\nfunction occhi()\n  occhio(152)\nend', pezzi: [{ t: "occhio(208)", fa: s => /\n\s*occhio\([^)]*\)[^\n]*\nend\s*$/.test(s) ? s.replace(/\nend\s*$/, "\n  occhio(208)\nend") : null }], sol: 0, disegna: "corpo() schermo() occhi()",
    fatto: (o, S, r) => new Set(cerchi(r.quadri[0]).filter(x => x.r < 40).map(x => x.x)).size > 1, dice: "Una ricetta sola, usata due volte.", nota: "function dà un nome a un gruppo di righe." },
  { nome: "Lucine", chiede: "Ha tre lucine. Mettine sette.",
    codice: 'function luci()\n  g.setColor(1, 0.88, 0.24)\n  for i = 1, 3 do\n    g.circle("fill", 60 + i * 30, 28, 5)\n  end\nend', caldo: /(for i = 1,\s*)([\w.]+)/, pezzi: ["5", "7", "700"], sol: 1, disegna: "corpo() schermo() occhi() luci()",
    fatto: (o, S, r) => cerchi(r.quadri[0]).filter(x => x.r === 5 || x.y === 28).length >= 7, dice: "Ripetere non le costa niente. Nemmeno «mi manchi».", nota: "for ripete le righe. A ogni giro i cresce di uno." },
  { nome: "Cuore", chiede: "Due cerchi e un triangolo. La punta però va in su.", nota0: "Basta cambiare un segno.",
    codice: 'function cuore(l)\n  g.setColor(0.95, 0.22, 0.35)\n  g.circle("fill", 180 - l / 2, 205, l / 2)\n  g.circle("fill", 180 + l / 2, 205, l / 2)\n  g.polygon("fill", 180 - l, 207, 180 + l, 207, 180, 205 - l * 1.7)\nend', caldo: /(180, 205 )([-+*])/, pezzi: ["+"], sol: 0, disegna: "corpo() schermo() occhi() luci() cuore(16)",
    fatto: (o, S, r) => { const p = r.quadri[0].find(x => x.k === "poligono"); return p && p.p[5] > p.p[1] + 4; }, dice: "Un cuore. Da vicino sono tre figure.", nota: "Più y è grande, più si va in basso." },
  { nome: "Tempo", chiede: "Il cuore è fermo. Fallo battere.", nota0: "l è la sua larghezza. t sono i secondi passati.",
    codice: "t = 0\n\nfunction love.update(dt)\n  t = t + dt\n  l = 16\nend", caldo: /(\bl = )([^\n]+)/, pezzi: ["16 + t * 5", "16 + math.sin(t * 6) * 3"], sol: 1, disegna: "corpo() schermo() occhi() luci() cuore(l or 16)", azioni: Array.from({ length: 24 }, () => [.1, "disegna"]).flat(),
    largo(r) { return r.quadri.map(q => { const p = q.find(x => x.k === "poligono"); return p ? p.p[2] - p.p[0] : 0; }); },
    fatto(o, S, r) { const v = this.largo(r); let su = 0, giu = 0; v.forEach((x, i) => { if (i && x > v[i - 1] + .01) su++; if (i && x < v[i - 1] - .01) giu++; }); return su > 2 && giu > 2; },
    quasi(o, S, r) { const v = this.largo(r); return Math.abs(v[v.length - 1] - v[0]) > 2 ? "Cresce e non torna più. Un battito va e viene." : ""; }, dice: "Batte. È una formula, e batte uguale per tutti.", nota: "math.sin va su e giù, senza fermarsi mai." },
  { nome: "Tocco", chiede: "Tocca Lumi: non se ne accorge. Cambia lo zero, poi toccala ancora.",
    codice: "tocchi = 0\n\nfunction love.mousepressed()\n  tocchi = tocchi + 0\nend", caldo: /(tocchi \+ )([\d.]+)/, pezzi: ["1", "10"], sol: 0, tocca: true, disegna: 'corpo() schermo() occhi() luci() cuore(l) g.setColor(0.23, 0.04, 0.17) g.printf(tocchi, 0, 250, 360, "center")', azioni: ["tocca", "tocca"],
    fatto: (o, S, r) => r.v.tocchi > 0 && S.toccata, quasi: (o, S, r) => r.v.tocchi > 0 ? "Fatto. Adesso toccala." : "", dice: "Adesso sa che ci sei. O meglio: sa contare.", nota: "mousepressed parte a ogni tocco. Si chiama evento." },
  { nome: "Frasi", chiede: "Dice sempre la stessa. Falla cambiare a ogni tocco.",
    codice: 'frasi = { "Eccoti.", "Mi manchi.", "Resta ancora." }\n\nfunction parla()\n  n = 1\n  g.setColor(0.23, 0.04, 0.17)\n  g.printf(frasi[n], 0, 250, 360, "center")\nend', caldo: /(\bn = )([^\n]+)/, pezzi: ["tocchi", "tocchi + 1", "tocchi % 3 + 1"], sol: 2, tocca: true, disegna: "corpo() schermo() occhi() luci() cuore(l) parla()", azioni: ["disegna", ...Array.from({ length: 8 }, () => ["tocca", "disegna"]).flat()],
    errore: r => /printf/.test(r.err) ? (r.quadri.length < 2 ? "Riparti da 1: in Lua la frase numero 0 non c'è." : `Al tocco numero ${r.quadri.length - 1} le frasi sono finite, e lei si rompe.`) : "",
    fatto: (o, S, r) => new Set(r.quadri.map(q => (q.find(x => x.k === "scritta") || {}).s)).size > 1, dice: "Sembra una conversazione. È un elenco che ricomincia.", nota: "% dà il resto della divisione: 0, 1, 2 e poi da capo." },
  { nome: "Disegno", chiede: "Dov'è finita? Il corpo copre tutto il resto. Disegnalo per primo.",
    codice: "function love.draw()\n  luci()\n  schermo()\n  occhi()\n  cuore(l)\n  parla()\n  corpo()\nend", pezzi: [{ t: "corpo() in cima", fa: s => s.replace(/\n[ \t]*corpo\(\)[ \t]*/g, "").replace(/(function love\.draw\(\))/, "$1\n  corpo()") }], sol: 0, tocca: true, disegna: "",
    fatto: (o, S, r) => { const q = r.quadri[0].filter(x => x.k !== "scritta"); return q.length > 6 && q[0].k === "cerchio" && q[0].r >= 40; }, dice: "Eccola. Chi viene dopo sta sopra.", nota: "love.draw ridisegna tutto da capo, di continuo." },
];
const programma = (codici, fino = RIMONTA.length, disegna) => [TESTA, ...RIMONTA.slice(0, fino).map((p, i) => codici[i]), ...(disegna ? [`function love.draw()\n  ${disegna}\nend`] : [])];

// ───────────────────────── 3 · Dalle vita: sprite, animazione, suono, musica
const G = "g = love.graphics";
const VITA = [
  { nome: "Sprite", tipo: "griglia", chiede: "Uno sprite è una griglia di quadretti. Cambiane qualcuno.", dice: "È tutto qui: 256 quadretti.", nota: "Adesso questo disegno è un file: lumi.png" },
  { nome: "Scala", chiede: "Eccola nel gioco: minuscola. Ingrandiscila.", nota0: "Dopo il nome: x, y, rotazione, scala.", prima: G,
    codice: 'lumi = g.newImage("lumi.png")\n\nfunction love.draw()\n  g.draw(lumi, 100, 60, 0, 1)\nend', caldo: /(g\.draw\([^\n]*,\s*)([\d.]+)(?=\)\s*\n)/, pezzi: ["3", "10", "60"], sol: 1, tela: "finestra",
    fatto: (o, S, r) => { const i = r.quadri[0].find(x => x.k === "immagine"); return i && i.sx >= 5 && i.sx <= 14; }, quasi: (o, S, r) => { const i = r.quadri[0].find(x => x.k === "immagine"); return i && i.sx > 14 ? "Troppo: è uscita dalla finestra." : ""; }, dice: "Grande. Però è sfocata.", nota: "newImage prende il file, draw lo disegna." },
  { nome: "Filtro", chiede: "LÖVE mescola i quadretti vicini. Digli di non farlo.", prima: G, dopo: "function love.draw() g.draw(lumi, 100, 60, 0, 10) end",
    codice: 'lumi = g.newImage("lumi.png")\nlumi:setFilter("linear")', caldo: /(setFilter\()("[^"\n]*")/, pezzi: ['"nearest"'], sol: 0, tela: "finestra",
    fatto: (o, S, r) => (r.quadri[0].find(x => x.k === "immagine") || {}).filtro === "nearest", dice: "Netta. Con i pixel si usa sempre nearest.", nota: "I due punti chiedono a lumi di fare una cosa." },
  { nome: "Ritaglio", chiede: "Nel file ci sono quattro disegni in fila. Fai vedere il terzo.", prima: G + ' g.setDefaultFilter("nearest") fila = g.newImage("lumi_fila.png")', dopo: 'function love.draw() g.draw(fila, 84, 16, 0, 3) g.setColor(0.95, 0.22, 0.35) g.setLineWidth(4) g.rectangle("line", 84 + (quale - 1) * 48, 16, 48, 48, 6) g.setColor(1, 1, 1) g.draw(fila, ritaglio, 92, 82, 0, 11) end',
    codice: "quale = 1\nritaglio = g.newQuad((quale - 1) * 16, 0, 16, 16, fila)", caldo: /(quale = )([^\n]+)/, pezzi: ["2", "3", "4"], sol: 1, tela: "finestra",
    fatto: (o, S, r) => { const i = r.quadri[0].filter(x => x.k === "immagine")[1]; return i && i.qx === 32; }, dice: "Nel terzo ha gli occhi socchiusi.", nota: "newQuad ritaglia un pezzo del file: da dove, e quanto grande." },
  { nome: "Animazione", chiede: "Ale ha quattro disegni, ma usa solo il primo. Falli girare.", nota0: "t sono i secondi. math.floor toglie la virgola.", prima: G + ' g.setDefaultFilter("nearest") ale = g.newImage("ale.png") disegni = {} for i = 1, 4 do disegni[i] = g.newQuad((i - 1) * 16, 0, 16, 16, ale) end',
    codice: "function love.draw()\n  t = love.timer.getTime()\n  n = 1\n  g.draw(ale, disegni[n], 92, 60, 0, 11)\nend", caldo: /(\bn = )([^\n]+)/, pezzi: ["math.floor(t) % 4 + 1", "math.floor(t * 8) % 4 + 1"], sol: 1, tela: "finestra", azioni: Array.from({ length: 44 }, () => [.1, "disegna"]).flat(),
    fatto: (o, S, r) => new Set(r.quadri.map(q => (q.find(x => x.k === "immagine") || {}).qx)).size > 2, dice: "Sono quattro disegni fermi. Il movimento ce lo metti tu, guardando.", nota: "t * 8 vuol dire otto disegni al secondo." },
  { nome: "Suono", chiede: "Tocca Lumi: silenzio. Falla suonare, poi toccala ancora.", prima: G + ' g.setDefaultFilter("nearest") lumi = g.newImage("lumi.png") salto = 0', dopo: "local via = love.mousepressed function love.mousepressed(...) salto = 1 if via then via(...) end end function love.update(dt) salto = math.max(0, salto - dt * 5) end function love.draw() g.draw(lumi, 100, 60 - salto * 12, 0, 10) end",
    codice: 'pop = love.audio.newSource("pop.wav", "static")\n\nfunction love.mousepressed()\n  -- qui\nend', caldo: /(mousepressed\(\)\n\s*)([^\n]+)(?=\nend)/, pezzi: ["pop:play()"], sol: 0, tela: "finestra", tocca: true, suona: true, azioni: ["tocca"],
    fatto: (o, S, r) => r.suonati.length > 0 && S.toccata, quasi: (o, S, r) => r.suonati.length ? "Fatto. Adesso toccala." : "", dice: "Adesso sembra che ti senta. È un file.", nota: "newSource prende il suono, play lo fa partire." },
  { nome: "Musica", chiede: "Ascolta e guarda la scena. Poi cambia solo la musica.", prima: G + ' g.setDefaultFilter("nearest") ale = g.newImage("ale.png") uno = g.newQuad(0, 0, 16, 16, ale)', dopo: 'function love.draw() g.setColor(0.6, 0.3, 0.38) g.rectangle("fill", 0, 214, 360, 66) g.setColor(1, 0.96, 0.93) g.rectangle("fill", 46, 40, 96, 84, 6) g.setColor(0.56, 0.83, 1) g.rectangle("fill", 53, 47, 38, 70) g.rectangle("fill", 97, 47, 38, 70) g.setColor(0.23, 0.04, 0.17) g.rectangle("fill", 262, 72, 58, 142, 4) g.setColor(1, 0.88, 0.24) g.circle("fill", 274, 146, 4) g.setColor(1, 1, 1) g.draw(ale, uno, 134, 98, 0, 7.5) end',
    codice: 'musica = love.audio.newSource("triste.wav", "static")\nmusica:setLooping(true)\nmusica:play()', caldo: /(newSource\()("[^"\n]*")/, pezzi: ['"triste.wav"', '"allegra.wav"'], sol: 1, tela: "finestra", suona: true, restano: true,
    fatto: (o, S, r) => r.suonati.some(x => x.n === "allegra.wav"), dice: "Nella scena non è cambiato niente.", nota: "Il suono porta l'emozione. Anche quello di una notifica." },
];

// ───────────────────────── 4 · Indovina
const INDOVINA = [
  { codice: "x = 5\nx = x + 1\nprint(x)", scelte: ["5", "6", "Errore"], giusta: 1, dice: "= vuol dire «diventa».", nota: "Prima fa il conto, poi lo rimette dentro x." },
  { codice: 'print("2" .. "3")', scelte: ["5", "23", "Errore"], giusta: 1, dice: "Tra virgolette 2 non è un numero. È un segno.", nota: "I due puntini attaccano due testi." },
  { codice: 'nomi = { "Ale", "Sami", "Lumi" }\nprint(nomi[1])', scelte: ["Ale", "Sami", "Lumi"], giusta: 0, dice: "In Lua si conta da 1.", nota: "In molti altri linguaggi si parte da 0." },
  { codice: 'like = 100\n\nif like > 100 then\n  print("bene")\nelse\n  print("male")\nend', scelte: ["bene", "male"], giusta: 1, dice: "Male, per un like.", nota: "100 non è più di 100. Con >= andava bene." },
  { codice: "for i = 1, 3 do\n  print(i * 10)\nend", scelte: ["30", "10 10 10", "10 20 30"], giusta: 2, dice: "A ogni giro i cambia.", nota: "Prima 1, poi 2, poi 3." },
  { codice: 'function dice(chi)\n  print("Mi manchi, " .. chi)\nend\n\ndice("Ale")\ndice("Sami")', scelte: ["Lo dice solo ad Ale", "Lo dice a tutti e due"], giusta: 1, dice: "La stessa frase, con un altro nome dentro.", nota: "chi è un posto vuoto: lo riempie chi chiama la funzione." },
].map((p, i) => ({ ...p, tipo: "scelta", nome: "Domanda " + (i + 1) }));

// ───────────────────────── 5 · Mettila sul tuo pc
const D = "var(--dentro)", R = "#f2385a", Y = "#ffe03d", C = "#fff4ee", F = 'font-family="Gabarito,sans-serif" font-weight="700"', MO = 'font-family="Martian,monospace" font-weight="500"';
const quadro = (dentro, nome) => `<svg viewBox="0 0 360 262" role="img" aria-label="${esc(nome)}">${dentro}</svg>`;
const finestra = (x, y, w, h, t, dentro) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="12" fill="${C}"/><path d="M0 12a12 12 0 0 1 12-12h${w - 24}a12 12 0 0 1 12 12v18H0z" fill="${D}"/><text x="14" y="20" ${F} font-size="14" fill="${C}">${esc(t)}</text>${dentro}</g>`;
const tasto = (x, y, w, t, si) => `<rect x="${x}" y="${y}" width="${w}" height="38" rx="10" fill="${si ? Y : "#ffd0dd"}"/><text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" ${F} font-size="16" fill="${D}">${esc(t)}</text>`;
const cartella = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 14a8 8 0 0 1 8-8h26l10 10h48a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8z" fill="${Y}"/><text x="50" y="56" text-anchor="middle" ${F} font-size="20" fill="${D}">${t}</text></g>`;
const icona = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="38" fill="${C}"/><path d="M0 22c-36-22-20-46 0-27 20-19 36 5 0 27z" fill="${R}"/><text y="58" text-anchor="middle" ${F} font-size="16" fill="${D}">love</text></g>`;
const cielo = `<rect width="360" height="262" rx="0" fill="#8fd3ff"/><g fill="#fff" opacity=".85"><ellipse cx="70" cy="60" rx="44" ry="16"/><ellipse cx="300" cy="90" rx="52" ry="18"/><ellipse cx="110" cy="220" rx="60" ry="18"/><ellipse cx="280" cy="210" rx="36" ry="12"/></g>`;
const blu = (...r) => quadro(`<rect width="360" height="262" fill="#59a0db"/>${r.map((t, i) => `<text x="24" y="${64 + i * 30}" ${MO} font-size="${i ? 13 : 17}" fill="#fff">${esc(t)}</text>`).join("")}`, r.join(". "));
const S_LOVE = scelta => quadro(finestra(34, 26, 292, 208, "love2d.org", `<text x="146" y="66" text-anchor="middle" ${F} font-size="20" fill="${D}">Download LÖVE 11.5</text>${tasto(24, 84, 244, scelta[0], true)}${scelta[1] ? tasto(24, 132, 244, scelta[1]) : ""}`), "Il sito love2d.org, con il pulsante da premere: " + scelta[0]);
const S_NIENTE = quadro(cielo + `<text x="180" y="150" text-anchor="middle" ${F} font-size="54" letter-spacing="2" fill="#fff">NO GAME</text>`, "La finestra di LÖVE senza gioco: un cielo con la scritta NO GAME");
const S_FILE = quadro(finestra(34, 22, 292, 218, "lumi", `<g ${MO} font-size="17" fill="${D}"><rect x="20" y="50" width="252" height="48" rx="10" fill="${Y}"/><text x="36" y="80">main.lua</text><text x="256" y="81" text-anchor="end" ${F}>sì</text><rect x="20" y="108" width="252" height="48" rx="10" fill="#ffd0dd"/><text x="36" y="138">main.lua.txt</text><text x="256" y="139" text-anchor="end" ${F}>no</text></g><text x="146" y="190" text-anchor="middle" ${F} font-size="16" fill="${D}">dentro la cartella lumi</text>`), "Una cartella che si chiama lumi, con dentro main.lua e non main.lua.txt");
const S_TRASCINA = quadro(`<circle cx="262" cy="126" r="80" fill="var(--alone)"/>${icona(262, 116, 1.25)}${cartella(30, 76, 1.05, "lumi")}<path d="M146 120h52M184 106l16 14-16 14" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, "La cartella lumi trascinata sull'icona di LÖVE");
const S_EDITOR = nome => quadro(finestra(34, 22, 292, 218, nome, `<g ${MO} font-size="15"><text x="20" y="66" fill="#a88791">1</text><text x="44" y="66" fill="${D}">g = love.graphics</text><text x="20" y="96" fill="#a88791">2</text><text x="20" y="126" fill="#a88791">3</text><text x="44" y="126" fill="${D}"><tspan fill="#7a35c9">function</tspan> corpo()</text><text x="20" y="156" fill="#a88791">4</text><rect x="44" y="139" width="2" height="22" fill="${R}"/></g>`), nome + " con un po' di codice");
const S_F5 = quadro(finestra(34, 40, 292, 180, "Esegui", `<rect x="20" y="56" width="252" height="40" rx="8" fill="#fff" stroke="${D}" stroke-width="2"/><text x="32" y="81" ${MO} font-size="11" fill="${D}">"C:\\Program Files\\LOVE\\lov…</text>${tasto(20, 118, 120, "Esegui", true)}${tasto(152, 118, 120, "Salva…")}`), "La finestra che si apre con F5 in Notepad++");
const S_LUMI = LUMI({ occhi: "cuori", bocca: 18, cuore: '<path class="batte" d="M180 246c-40-24-20-50 0-31 20-19 40 7 0 31z" fill="#f2385a"/>' });
const COMANDO = '"C:\\Program Files\\LOVE\\love.exe" "$(CURRENT_DIRECTORY)"';

const scaricaNpp = { scena: S_EDITOR("Notepad++"), chiede: "Serve un posto dove scrivere. Scarica Notepad++.", nota: "È gratis e colora il codice. Prendi l'ultima versione, e solo da notepad-plus-plus.org.", link: ["https://notepad-plus-plus.org/downloads/", "Vai a Notepad++"] };
const incolla = { scena: S_EDITOR("main.lua"), chiede: "Copia la tua Lumi e incollala in un file nuovo.", nota: "È il codice che hai rimontato qui. Se hai saltato dei pezzi, li ho messi io.", copia: ["Copia la mia Lumi", "lumi"] };
const salvaWin = { scena: S_FILE, chiede: "Salvala in una cartella che si chiama lumi. Il file si chiama main.lua.", nota: "In Notepad++, sotto il nome, scegli il tipo Lua. LÖVE apre solo main.lua, scritto così." };
const trascina = { scena: S_TRASCINA, chiede: "Trascina la cartella sull'icona di LÖVE.", nota: "La cartella intera, non il file che c'è dentro." };
const vedi = { scena: S_LUMI, chiede: "Vedi la tua Lumi?", nota: "Deve battere, e rispondere quando la tocchi.", bivio: true };
const apriLove = come => ({ scena: S_NIENTE, chiede: "Apri LÖVE da solo. Vedi un cielo e NO GAME?", nota: come + " È giusto così: gli manca un gioco." });
const rompi = { scena: blu("Error", "", "main.lua:31: attempt to call", "global 'ochio' (a nil value)"), chiede: "Ultima prova: cambia una riga, salva con Ctrl+S, rilancia.", nota: "Se diventa tutto blu hai rotto qualcosa. Leggi il numero della riga e rimediala." };
const SISTEMI = {
  windows: { nome: "Windows", passi: [
    { scena: S_LOVE(["64-bit installer", "64-bit zipped"]), chiede: "Scarica LÖVE e installalo.", nota: "Su love2d.org scegli «64-bit installer», poi sempre avanti.", link: ["https://love2d.org/", "Vai a love2d.org"] },
    apriLove("Lo trovi nel menu Start."), scaricaNpp, incolla, salvaWin, trascina, vedi,
    { scena: S_F5, chiede: "Più comodo: in Notepad++ premi F5 e incolla questo.", nota: "Poi premi Esegui. Con Salva gli dai un tasto tutto suo. Se LÖVE sta in un'altra cartella, cambia il percorso.", copia: ["Copia il comando", COMANDO] }, rompi] },
  scuola: { nome: "Computer della scuola", passi: [
    { scena: S_LOVE(["64-bit zipped", "64-bit installer"]), chiede: "Scarica LÖVE senza installarlo.", nota: "Su love2d.org scegli «64-bit zipped». Poi tasto destro sul file, Estrai tutto.", link: ["https://love2d.org/", "Vai a love2d.org"] },
    apriLove("Nella cartella estratta, doppio clic su love.exe."),
    { ...scaricaNpp, nota: "Se non puoi installare, prendi «Portable (zip)» ed estrailo. Solo da notepad-plus-plus.org." }, incolla, salvaWin,
    { ...trascina, nota: "Su love.exe, dentro la cartella estratta. La cartella intera, non il file." }, vedi, rompi], altro: "Il computer blocca tutto? Dillo al docente: ci pensa il tecnico della scuola." },
  mac: { nome: "Mac", passi: [
    { scena: S_LOVE(["64-bit zipped"]), chiede: "Scarica LÖVE e mettilo in Applicazioni.", nota: "Su love2d.org, sotto macOS, scegli «64-bit zipped». Doppio clic per estrarlo.", link: ["https://love2d.org/", "Vai a love2d.org"] },
    apriLove("Se il Mac lo blocca: Impostazioni di Sistema, Privacy e sicurezza, Apri comunque."),
    { scena: S_EDITOR("CotEditor"), chiede: "Serve un posto dove scrivere. Prendi CotEditor.", nota: "È gratis, sull'App Store. Notepad++ sul Mac non c'è. Con un Mac vecchio va bene Visual Studio Code.", link: ["https://coteditor.com/", "Vai a CotEditor"] },
    incolla, { ...salvaWin, nota: "LÖVE apre solo main.lua, scritto così: niente .txt alla fine." }, { ...trascina, nota: "Su LÖVE, nella cartella Applicazioni. La cartella intera, non il file." }, vedi, { ...rompi, chiede: "Ultima prova: cambia una riga, salva con ⌘S, rilancia." }] },
  linux: { nome: "Linux", passi: [
    { scena: S_LOVE(["AppImage x86_64", "Ubuntu PPA"]), chiede: "Scarica LÖVE.", nota: "Su love2d.org scegli AppImage e rendilo eseguibile. Con Ubuntu puoi usare il PPA.", link: ["https://love2d.org/", "Vai a love2d.org"] },
    apriLove("Doppio clic sul file, o scrivi love nel terminale."),
    { ...incolla, nota: "Va bene l'editor di testo che hai già. Notepad++ è solo per Windows." }, { ...salvaWin, nota: "LÖVE apre solo main.lua, scritto così." },
    { ...trascina, chiede: "Apri il terminale accanto alla cartella e lancia: love lumi", nota: "Con l'AppImage, al posto di love scrivi il nome del file scaricato." }, vedi, rompi] },
};
const GUAI = [
  { t: "Un cielo e NO GAME", scena: S_NIENTE, chiede: "Hai aperto LÖVE da solo.", nota: "Trascina la cartella lumi sulla sua icona." },
  { t: "Blu: No code to run", scena: blu("Error", "", "No code to run", "Make sure main.lua exists…"), chiede: "Non trova main.lua.", nota: "Forse si chiama main.lua.txt. In Esplora file: Visualizza, Mostra, Estensioni nomi file. Poi correggi il nome. O forse hai trascinato la cartella sbagliata." },
  { t: "Blu: un'altra scritta", scena: blu("Error", "", "Syntax error: main.lua:12:", "'end' expected near '<eof>'"), chiede: "LÖVE funziona: è il codice.", nota: "Dopo main.lua c'è il numero della riga. Qui è la 12, e manca un end." },
  { t: "Non si apre niente", scena: S_TRASCINA, chiede: "Riprova con la cartella intera.", nota: "Se trascini solo il file, LÖVE non sa che farne. Ancora niente? Chiedi a chi ce l'ha fatta." },
];

// ───────────────────────── 6 · Esperimenti (l'anteprima usa la Lumi di chi gioca, con sopra queste righe)
const ESPERIMENTI = [
  { nome: "Parole", chiede: "Riscrivile le frasi. Che direbbe un'amica vera?", nota: "Se le frasi non sono più tre, cambia anche il 3 dopo %.", codice: 'frasi = { "Com\'è andata?", "Vai a dormire.", "Chiama Sami." }' },
  { nome: "Rotta", chiede: "Rompila apposta: togli un end.", nota: "Salva, rilancia, leggi la riga. Poi rimettilo. Chi programma lo vede ogni giorno.", scena: blu("Error", "", "Syntax error: main.lua:14:", "'end' expected (to close", "'function' at line 11)") },
  { nome: "Gigante", chiede: "Falla grande il doppio.", nota: "La prima riga in love.load, al posto di quella che c'è. La seconda in cima a love.draw.", codice: "love.window.setMode(720, 560)\n\ng.scale(2, 2)", prova: "local era = love.draw function love.draw() g.push() g.translate(-100, -100) g.scale(1.6, 1.6) era() g.pop() end" },
  { nome: "Sguardo", chiede: "Falle seguire il mouse con gli occhi.", nota: "Non ti guarda. Segue un numero.", codice: 'function occhio(x)\n  dx = (love.mouse.getX() - 180) / 15\n  g.setColor(1, 0.88, 0.24)\n  g.circle("fill", x + dx, 128, 9)\nend' },
  { nome: "Bocca", chiede: "Dalle una bocca.", nota: "In fondo a occhi(), prima di end. Per farla triste scambia i due numeri con 3.5 e 5.9, e scendi di 20.", codice: 'g.setLineWidth(4)\ng.arc("line", "open", 180, 140, 16, 0.4, 2.7)', prova: 'local era = occhi function occhi() era() g.setLineWidth(4) g.arc("line", "open", 180, 140, 16, 0.4, 2.7) end' },
  { nome: "Disegno", chiede: "Metti un tuo disegno nel gioco.", nota: "Salvalo come disegno.png nella cartella lumi. Un disegno, non la foto di una persona. La prima riga in love.load, la seconda in fondo a love.draw.", codice: 'disegno = g.newImage("disegno.png")\n\ng.draw(disegno, 20, 20)', prova: 'disegno = g.newImage("pianta.png") disegno:setFilter("nearest") local q = g.newQuad(0, 0, 16, 16, disegno) local era = love.draw function love.draw() era() g.setColor(1, 1, 1) g.draw(disegno, q, 10, 176, 0, 5) end' },
  { nome: "Basta", chiede: "Dopo dieci tocchi falle dire quello che un'app che vuole tenerti non direbbe mai.", nota: "La frase scrivila tu. Questa è solo la mia.", codice: 'function parla()\n  frase = frasi[tocchi % 3 + 1]\n  if tocchi >= 10 then\n    frase = "Adesso esci. Io resto qui."\n  end\n  g.setColor(0.23, 0.04, 0.17)\n  g.printf(frase, 0, 250, 360, "center")\nend' },
].map(p => ({ ...p, tipo: "prova", tocca: true }));

// ───────────────────────── 7 · La stanza: il gioco intero, sul pc, un file per ogni parte
const foto = (n, t) => `<img class="foto" src="img/${n}.png" alt="${esc(t)}">`;
const S_CARTELLA = quadro(finestra(24, 14, 312, 236, "la-stanza", `<g ${MO} font-size="13" fill="${D}">${[["main.lua", "stato"], ["meccaniche.lua", "regole"], ["storia.lua", "frasi"], ["mondo.lua", "disegni"], ["suono.lua", "suoni"]].map(([a, b], i) => `<rect x="16" y="${42 + i * 37}" width="280" height="31" rx="8" fill="${Y}"/><text x="28" y="${62 + i * 37}">${a}</text><text x="284" y="${62 + i * 37}" text-anchor="end" ${F} font-size="15">${b}</text>`).join("")}</g>`), "La cartella la-stanza con cinque file, uno per ogni parte del gioco");
const STANZA = [
  { nome: "Scarica", scena: foto("intera", "La stanza di Ale: un telefono, una pianta, una porta. Fuori bussa Sami"), chiede: "Un gioco intero, da smontare sul pc.", nota: "È una cartella, come lumi. Estraila e tienila sul pc. Serve LÖVE installato.", scarica: true },
  { nome: "Gioca", scena: S_TRASCINA.replaceAll(">lumi<", ">stanza<"), chiede: "Trascina la-stanza su LÖVE e giocaci due volte.", nota: "Frecce e barra spaziatrice, oppure il mouse. La seconda volta fai scelte diverse." },
  { nome: "Messaggio", scena: dice("E allora?") + LUMI({}), chiede: "Che cosa ti ha detto? Dillo in una frase.", nota: "Nel gioco non c'è scritto da nessuna parte. Dopo aver risposto, apri main.lua: è nelle prime righe." },
  { nome: "Cartella", scena: S_CARTELLA, chiede: "Cinque file, uno per ogni parte del gioco.", nota: "conf.lua e aiuto.lua servono a tutti e non si toccano. Se qualcosa si rompe, aiuto.lua te lo dice in italiano." },
  { nome: "Meccaniche", scena: foto("meccaniche", "La stanza quasi buia, la pianta secca, il telefono acceso"), chiede: "meccaniche.lua: fai costare di più il telefono.", nota: "Cerca 0.18 e scrivi 0.4. Salva, rilancia, usa il telefono due volte.", codice: "stato.luce = math.max(0, stato.luce - 0.4)", caldo: /(stato\.luce - )([\d.]+)/ },
  { nome: "Narrativa", scena: foto("storia", "Sami da dietro la porta dice: Ho letto quello che hai scritto."), chiede: "storia.lua: dai a Sami un altro motivo per bussare.", nota: "Cerca la pizza. Scrivi una frase che faccia venire voglia di aprire, senza spiegare perché.", codice: 'sami = {\n  "Toc toc. Ci sei?",\n  "Ho letto quello che hai scritto.",', caldo: /(ci sei\?",\n\s*)("[^"]*")/i },
  { nome: "Mondo", scena: foto("mondo", "La stessa stanza, con il tramonto alla finestra"), chiede: "mondo.lua: fuori adesso c'è il tramonto.", nota: "Cerca finestra. Il secondo colore è quello di quando va bene.", codice: "g.setColor(misto({ 0.08, 0.06, 0.20 },\n                 { 1, 0.6, 0.3 }, q))", caldo: /(\{ 0\.08, 0\.06, 0\.20 \},\s*\{ )([^}]*[\d])/ },
  { nome: "Sprite", scena: foto("sprite", "Ale con la maglia verde"), chiede: "ale.png: cambia la maglia ad Ale.", nota: "Aprila con LibreSprite, gratis: sono quattro disegni in fila. Colorali tutti, salva, rilancia.", link: ["https://libresprite.github.io/", "Vai a LibreSprite"] },
  { nome: "Suono", scena: dice("Accelera.") + LUMI({ occhi: "aperti", bocca: 0, guance: 0, trema: true }), chiede: "suono.lua: più è buio, più la musica corre.", nota: "Cerca setPitch. Stessa stanza, stessa musica: prima era tristezza, adesso?", codice: "musica:setPitch(1.6 - 0.6 * stato.luce)", caldo: /(setPitch\()([^)]*)/ },
  { nome: "Musica", scena: foto("intera", "La stanza di Ale"), chiede: "musica.wav: mettine una tua.", nota: "Componila con BeepBox, esportala in WAV, chiamala musica.wav. BeepBox si scarica e funziona anche senza rete.", link: ["https://www.beepbox.co/", "Vai a BeepBox"] },
  { nome: "Insieme", scena: S_CARTELLA, chiede: "Ora in squadra: mettete tutte le modifiche in una cartella sola.", nota: "Le inserisce Codice, una alla volta, e rilancia dopo ognuna. Se non parte, un nome è scritto in due modi diversi." },
].map(p => ({ ...p, tipo: "guida" }));

const PARTI = [
  { id: "smonta", nome: "Smontala", cosa: "Sette viti, una riga alla volta", passi: SMONTA, dopo: "Prossima vite" },
  { id: "rimonta", nome: "Rimontala", cosa: "Nove pezzi, e il programma è tuo", passi: RIMONTA, dopo: "Prossimo pezzo" },
  { id: "vita", nome: "Dalle vita", cosa: "Sprite, animazione, suoni, musica", passi: VITA, dopo: "Avanti" },
  { id: "indovina", nome: "Indovina", cosa: "Che cosa scrive questo codice?", passi: INDOVINA, dopo: "Prossima" },
  { id: "installa", nome: "Mettila sul tuo pc", cosa: "LÖVE e Notepad++, passo per passo", passi: [], dopo: "Fatto" },
  { id: "esperimenti", nome: "Esperimenti", cosa: "Rompila, ingrandiscila, falla uscire", passi: ESPERIMENTI, dopo: "Fatto" },
  { id: "stanza", nome: "La stanza", cosa: "Un gioco intero, sul tuo pc", passi: STANZA, dopo: "Fatto" },
];
return { PARTI, SMONTA, RIMONTA, VITA, INDOVINA, SISTEMI, GUAI, ESPERIMENTI, STANZA, TESTA, programma, LUMI, FACCIA, dice, esc, testo };
})();
