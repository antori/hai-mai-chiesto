// modelli.js · i progetti da cui si può partire nell'officina
window.Modelli = (() => {
const lua = s => ({ t: "lua", s: s.replace(/^\n/, "") }), sprite = s => ({ t: "sprite", w: s.w, h: s.h, disegni: s.disegni.map(d => [...d]) }), musica = m => JSON.parse(JSON.stringify(m)), effetto = (tipo, altezza = 0) => ({ t: "effetto", tipo, altezza, lungo: 1 });

const VUOTO = { "main.lua": lua(`
-- main.lua
g = love.graphics

function love.draw()
  g.print("Ciao!", 300, 200, 0, 3)
end
`) };

const CAMMINA = { "main.lua": lua(`
-- Ale cammina: uno sprite, quattro disegni, una musica.
g = love.graphics
g.setDefaultFilter("nearest", "nearest")   -- pixel netti, non sfocati

function love.load()
  g.setBackgroundColor(1, 0.7, 0.78)
  foglio = g.newImage("ale.png")           -- quattro disegni in fila
  disegni = {}
  for i = 1, 4 do                          -- li ritaglia uno per uno
    disegni[i] = g.newQuad((i - 1) * 16, 0, 16, 16, foglio)
  end
  musica = love.audio.newSource("musica.wav", "static")
  musica:setLooping(true)
  musica:play()
  x, t = 300, 0
end

function love.update(dt)
  cammina = false
  if love.keyboard.isDown("right") then x = x + 200 * dt; verso = 1; cammina = true end
  if love.keyboard.isDown("left") then x = x - 200 * dt; verso = -1; cammina = true end
  t = t + dt
end

function love.draw()
  n = 1
  if cammina then n = math.floor(t * 8) % 4 + 1 end   -- 8 disegni al secondo
  g.setColor(1, 1, 1)
  g.draw(foglio, disegni[n], x, 300, 0, 8 * (verso or 1), 8, 8, 8)
  g.setColor(0.23, 0.04, 0.17)
  g.print("Frecce per camminare", 20, 20, 0, 2)
end
`), "ale.png": sprite(Arte.ALE), "musica.wav": musica(Arte.allegra) };

const SQUADRA = {
"main.lua": lua(`
-- main.lua · lo stato e il giro del gioco
-- Principio: prima il messaggio, che è di tutta la squadra. Il resto lo serve.
--
-- Il nostro messaggio (nel gioco non si legge mai!):
--   Quello che ti calma subito non è quello che ti fa stare bene.

stato = {          -- lo leggono tutti, lo cambiano solo le meccaniche
  luce = 0.7,      -- come sta Ale: da 0 (buio) a 1 (sole pieno)
  calma = 0,       -- il sollievo del telefono: arriva subito, svanisce presto
  porta = 0,       -- quanto è aperta la porta: da 0 a 1
  messaggi = 0,    -- quante volte Ale ha scritto a Lumi
  finito = false,
}

function evento(nome)      -- succede qualcosa: lo sanno la storia e il suono
  storia.evento(nome)
  suono.evento(nome)
end

function love.load()
  love.window.setTitle("La stanza")
  love.window.setMode(640, 360)
  require "meccaniche"
  require "storia"
  require "mondo"
  require "suono"
end

function love.update(dt)
  dt = math.min(dt, 0.05)
  meccaniche.aggiorna(dt)
  storia.aggiorna(dt)
  suono.aggiorna(dt)
end

function love.draw()
  mondo.disegna()
  storia.disegna()
  if aiuto and stato.finito then aiuto.numeri() end   -- i numeri utili, alla fine
end
`),
"meccaniche.lua": lua(`
-- meccaniche.lua · le regole e i numeri di MECCANICHE
-- Principio: fai giocare, non mostrare. Chi gioca capisce facendo.
--
-- Frecce: Ale cammina. Spazio: usa quello che ha davanti.
-- Col dito o col mouse: tieni premuto dove vuoi andare.

meccaniche = {}
ale = { x = 160, verso = 1, cammina = false }
TELEFONO, PORTA = 62, 268              -- dove stanno nella stanza
attesa = 2

function vicino(x)
  return math.abs(ale.x - x) < 32
end

function meccaniche.aggiorna(dt)
  if stato.finito then                 -- la porta è aperta: torna la luce
    stato.luce = math.min(1, stato.luce + dt * 0.4)
    ale.cammina = false
    return
  end

  local dove, usa = 0, love.keyboard.isDown("space")
  if love.keyboard.isDown("left") then dove = -1 end
  if love.keyboard.isDown("right") then dove = 1 end
  if love.mouse.isDown(1) then
    local mx = math.max(40, math.min(240, love.mouse.getX() / 2))
    if math.abs(mx - ale.x) > 2 then dove = mx > ale.x and 1 or -1 else usa = true end
  end

  ale.cammina = dove ~= 0
  if ale.cammina then
    ale.verso = dove
    ale.x = math.max(40, math.min(240, ale.x + dove * 80 * dt))
  end

  -- il telefono: calma subito, ma toglie luce e rende la porta più pesante
  if usa and vicino(TELEFONO) and stato.calma < 0.1 then
    stato.calma = 1
    stato.luce = math.max(0, stato.luce - 0.18)
    stato.messaggi = stato.messaggi + 1
    evento("telefono")
  end
  stato.calma = math.max(0, stato.calma - dt / 3)

  -- la porta: bisogna insistere, e se molli si richiude
  if usa and vicino(PORTA) then
    stato.porta = stato.porta + dt / (2 + stato.messaggi)
  else
    stato.porta = math.max(0, stato.porta - dt / 2)
  end
  if stato.porta >= 1 then
    stato.porta, stato.finito = 1, true
    evento("aperta")
  end

  attesa = attesa - dt                 -- ogni tanto Sami bussa
  if attesa < 0 and stato.porta == 0 then
    attesa = 7
    evento("bussa")
  end
end
`),
"storia.lua": lua(`
-- storia.lua · le frasi di NARRATIVA
-- Principio: mostra, non dire. Date un motivo per giocare,
-- e non scrivete mai il messaggio: chi gioca lo deve trovare.

storia = { frase = "", x = 0, resta = 0, toc = 0 }
local carattere = love.graphics.newFont(17)

lumi = {
  "Eccoti. Ti stavo aspettando.",
  "Resta un altro po'.",
  "Fuori fa freddo, no?",
  "Con me non devi spiegare niente.",
}
sami = {
  "Toc toc. Ci sei?",
  "Ho preso la pizza.",
  "Si sta freddando...",
  "Resto qui ancora un po'.",
}

function dice(frase, x)
  storia.frase, storia.x, storia.resta = frase, x, 3.5
end

function storia.evento(nome)
  if nome == "telefono" then
    dice(lumi[(stato.messaggi - 1) % #lumi + 1], TELEFONO)
  elseif nome == "bussa" then
    storia.toc = storia.toc + 1
    dice(sami[(storia.toc - 1) % #sami + 1], PORTA)
  elseif nome == "aperta" then
    if stato.messaggi > 1 then
      dice("È fredda. Ma ce n'è per due.", PORTA)
    else
      dice("È ancora calda!", PORTA)
    end
    storia.resta = 999
  end
end

function storia.aggiorna(dt)
  storia.resta = storia.resta - dt
end

function storia.disegna()
  if storia.resta < 0 then return end
  local largo = 290
  local x = math.max(10, math.min(630 - largo, storia.x * 2 - largo / 2))
  love.graphics.setColor(1, 0.96, 0.93)
  love.graphics.rectangle("fill", x, 34, largo, 44, 14)
  love.graphics.setColor(0.23, 0.04, 0.17)
  love.graphics.setFont(carattere)
  love.graphics.printf(storia.frase, x + 8, 45, largo - 16, "center")
end
`),
"mondo.lua": lua(`
-- mondo.lua · i disegni di GRAFICA (sprite e animazioni)
-- Principio: il mondo rivela lo stato. Niente numeri, niente barre:
-- se Ale sta male si vede dalla luce, dalla pianta, dalla finestra.

mondo = {}
local g = love.graphics
g.setDefaultFilter("nearest", "nearest")     -- pixel netti

-- taglia un foglio di sprite in disegni da 16 x 16
local function taglia(nome, quanti)
  local s = { foglio = g.newImage(nome) }
  for i = 1, quanti do s[i] = g.newQuad((i - 1) * 16, 0, 16, 16, s.foglio) end
  return s
end
local spriteAle = taglia("ale.png", 4)
local spritePianta = taglia("pianta.png", 4)

-- un colore a metà strada tra buio e luce
local function misto(buio, luce, q)
  return buio[1] + (luce[1] - buio[1]) * q, buio[2] + (luce[2] - buio[2]) * q, buio[3] + (luce[3] - buio[3]) * q
end

function mondo.disegna()
  local q = stato.luce
  g.push()
  g.scale(2, 2)
  g.setColor(misto({ 0.16, 0.05, 0.16 }, { 1, 0.75, 0.70 }, q))      -- parete
  g.rectangle("fill", 0, 0, 320, 140)
  g.setColor(misto({ 0.10, 0.02, 0.10 }, { 0.60, 0.30, 0.30 }, q))   -- pavimento
  g.rectangle("fill", 0, 140, 320, 40)
  g.setColor(misto({ 0.08, 0.06, 0.20 }, { 0.62, 0.88, 1 }, q))      -- finestra
  g.rectangle("fill", 135, 48, 50, 46, 3)
  g.setColor(misto({ 0.25, 0.10, 0.25 }, { 1, 0.96, 0.93 }, q))
  g.setLineWidth(3)
  g.rectangle("line", 135, 48, 50, 46, 3)
  g.line(160, 48, 160, 94)

  -- la porta: più è aperta, più luce entra
  g.setColor(1, 0.88, 0.35)
  g.rectangle("fill", PORTA - 14, 76, 28, 64)
  if stato.finito then
    g.setColor(0.23, 0.04, 0.17)                                     -- Sami
    g.circle("fill", PORTA + 3, 90, 8)
    g.rectangle("fill", PORTA - 6, 100, 18, 40, 6)
  end
  g.setColor(misto({ 0.24, 0.10, 0.14 }, { 0.62, 0.28, 0.24 }, q))
  g.rectangle("fill", PORTA - 14, 76, 28 * (1 - stato.porta), 64)

  -- il tavolo e il telefono, che brilla quando calma
  g.setColor(misto({ 0.18, 0.08, 0.12 }, { 0.50, 0.24, 0.20 }, q))
  g.rectangle("fill", TELEFONO - 20, 118, 40, 5)
  g.rectangle("fill", TELEFONO - 17, 123, 4, 17)
  g.rectangle("fill", TELEFONO + 13, 123, 4, 17)
  g.setColor(0.79, 0.64, 1, 0.15 + stato.calma * 0.5)
  g.circle("fill", TELEFONO, 110, 12 + stato.calma * 14)
  g.setColor(0.79, 0.64, 1)
  g.rectangle("fill", TELEFONO - 4, 104, 8, 14, 2)

  -- la pianta: quattro disegni, dal più vivo al più secco
  local tinta = 0.55 + 0.45 * q
  g.setColor(tinta, tinta, tinta)
  local quale = 4 - math.floor(math.min(q, 0.99) * 4)
  g.draw(spritePianta.foglio, spritePianta[quale], 196, 100, 0, 2.5)

  -- Ale: cammina a 8 disegni al secondo
  local n = 1
  if ale.cammina then n = math.floor(love.timer.getTime() * 8) % 4 + 1 end
  g.draw(spriteAle.foglio, spriteAle[n], ale.x, 144, 0, 3 * ale.verso, 3, 8, 16)
  g.pop()
end
`),
"suono.lua": lua(`
-- suono.lua · le musiche e gli effetti di MUSICA
-- Principio: il suono porta l'emozione. L'orecchio si accorge
-- che qualcosa è cambiato prima dell'occhio.

suono = {}
local musica = love.audio.newSource("musica.wav", "static")
local pop = love.audio.newSource("pop.wav", "static")
local toc = love.audio.newSource("toc.wav", "static")
local apre = love.audio.newSource("apre.wav", "static")
musica:setLooping(true)
musica:play()

function suono.evento(nome)
  if nome == "telefono" then pop:stop(); pop:play() end
  if nome == "bussa" then toc:stop(); toc:play() end
  if nome == "aperta" then apre:play() end
end

function suono.aggiorna(dt)
  -- stessa musica: meno luce, più lenta, più bassa, più lontana
  musica:setPitch(0.6 + 0.4 * stato.luce)
  musica:setVolume(0.2 + 0.4 * stato.luce)
end
`),
"ale.png": sprite(Arte.ALE), "pianta.png": sprite(Arte.PIANTA), "musica.wav": musica(Arte.allegra), "pop.wav": effetto("pop"), "toc.wav": effetto("toc"), "apre.wav": effetto("moneta") };

return { vuoto: { nome: "Pagina vuota", cosa: "Solo un main.lua", file: VUOTO }, cammina: { nome: "Ale cammina", cosa: "Uno sprite, un'animazione, una musica", file: CAMMINA }, squadra: { nome: "La stanza", cosa: "Un gioco intero, un file per ogni parte", file: SQUADRA } };
})();
