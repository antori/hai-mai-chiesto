// errori.js · gli errori di Lua e di LÖVE, detti in italiano
window.Errori = (() => {
const E = [
  [/unfinished string/, () => "una frase non si chiude: manca una virgoletta"],
  [/'end' expected \(to close '(\w+)' at line (\d+)\)/, m => `manca un end: quello che chiude ${m[1]} alla riga ${m[2]}`],
  [/'end' expected/, () => "manca un end"], [/'then' expected/, () => "manca un then"], [/'do' expected/, () => "manca un do"],
  [/'\}' expected/, () => "manca una virgola o una }"], [/'\)' expected/, () => "manca una parentesi ) o una virgola"],
  [/expected near '?<eof>/, () => "il codice finisce troppo presto: manca una parentesi o un end"],
  [/'=' expected near '?([^']*)/, m => `vicino a ${m[1]} c'è qualcosa che Lua non capisce: una parola di troppo, o un = che manca`],
  [/syntax error near '?([^']*)/, m => `vicino a ${m[1]} c'è qualcosa che Lua non capisce`],
  [/unexpected symbol near '?([^']*)/, m => `vicino a ${m[1]} manca un valore, o c'è un segno di troppo`],
  [/'<eof>' expected/, () => "c'è un end di troppo"], [/malformed number/, () => "un numero è scritto male"],
  [/module '([^']+)' not found/, m => `require non trova ${m[1]}.lua: controlla che il nome sia uguale`],
  [/Could not open file ([^\s.]+\.\w+)/, m => `non trovo ${m[1]}: controlla il nome, anche maiuscole e minuscole`],
  [/Could not set window mode|WebGL/i, () => "questo browser non riesce ad aprire la finestra di LÖVE: aggiornalo, o provane un altro"],
  [/No code to run/, () => "manca il file main.lua"],
  [/ciclo infinito|non finisce mai/, () => "un ciclo non finisce mai: cerca un while o un repeat che non si ferma"],
  [/attempt to call (?:global|local|field|method|a nil value \((?:global|local|field|method)) '([^']+)'/, m => `la funzione ${m[1]} non esiste: controlla come è scritta`],
  [/attempt to index (?:global|local|field|upvalue|a \w+ value \((?:global|local|field|upvalue)) '([^']+)'/, m => `${m[1]} è vuoto: forse è scritto male, o viene riempito più tardi`],
  [/attempt to perform arithmetic on (?:global|local|field|upvalue|a \w+ value \((?:global|local|field|upvalue)) '([^']+)'(?: \(a (\w+) value)?/, (m, e) => /nil value/.test(e) ? `${m[1]} è vuoto: manca ${m[1]} = …, o è scritto diverso` : `${m[1]} non è un numero, e con quello non si fanno conti`],
  [/attempt to concatenate (?:global|local|field|upvalue|a \w+ value \((?:global|local|field|upvalue)) '([^']+)'/, m => `${m[1]} è vuoto, non si può attaccare a un testo`],
  [/bad argument #(\d+) to '(\w+)' \((\w+) expected, got (?:nil|no value)\)/, m => `a ${m[2]} manca un valore (il numero ${m[1]}): lì non c'è niente`],
  [/bad argument #(\d+) to '(\w+)' \((\w+) expected/, m => `${m[2]} voleva ${{ number: "un numero", string: "un testo" }[m[3]] || "un'altra cosa"} al posto numero ${m[1]}`],
  [/arithmetic on a string/, () => "qui si fanno conti con un testo"],
  [/attempt to compare/, () => "si confrontano due cose diverse: un numero con un testo, o con niente"],
  [/attempt to (?:index|call|perform)/, () => "qui si usa qualcosa che non c'è"],
];
return e => {
  const dove = String(e).match(/([\w./-]+\.lua|riga|pezzo\d*):(\d+)/), out = { file: dove && dove[1], riga: dove ? +dove[2] : 0, testo: "qualcosa non torna" };
  for (const [k, f] of E) { const m = String(e).match(k); if (m) { out.testo = f(m, String(e)); break; } }
  return out;
};
})();
