// zip.js · scrive e legge cartelle .zip (LÖVE le apre anche come .love)
window.Zip = (() => {
const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = u => { let c = ~0; for (const x of u) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const enc = new TextEncoder(), dec = new TextDecoder();
function scrivi(file) {                        // file = [{nome, dati: Uint8Array}]
  const pezzi = [], indice = []; let pos = 0;
  const testa = (firma, f, extra) => { const n = enc.encode(f.nome), v = new DataView(new ArrayBuffer(extra ? 46 : 30)), o = extra ? 2 : 0; v.setUint32(0, firma, true); if (extra) v.setUint16(4, 20, true); v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true); v.setUint16(12 + o, 0x5b9d, true); v.setUint32(14 + o, f.crc, true); v.setUint32(18 + o, f.dati.length, true); v.setUint32(22 + o, f.dati.length, true); v.setUint16(26 + o, n.length, true); if (extra) v.setUint32(42, f.pos, true); return [new Uint8Array(v.buffer), n]; };
  for (const f of file) { f.crc = crc(f.dati); f.pos = pos; const t = [...testa(0x04034b50, f), f.dati]; t.forEach(x => { pezzi.push(x); pos += x.length; }); }
  let lungo = 0; for (const f of file) testa(0x02014b50, f, true).forEach(x => { indice.push(x); lungo += x.length; });
  const fine = new DataView(new ArrayBuffer(22)); fine.setUint32(0, 0x06054b50, true); fine.setUint16(8, file.length, true); fine.setUint16(10, file.length, true); fine.setUint32(12, lungo, true); fine.setUint32(16, pos, true);
  return new Blob([...pezzi, ...indice, new Uint8Array(fine.buffer)], { type: "application/zip" });
}
async function leggi(buf) {
  const u = new Uint8Array(buf), v = new DataView(buf); let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("non è uno zip");
  const out = []; let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    const come = v.getUint16(p + 10, true), lz = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), q = v.getUint32(p + 42, true), nome = dec.decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if (nome.endsWith("/") || nome.startsWith("__MACOSX")) continue;
    const da = q + 30 + v.getUint16(q + 26, true) + v.getUint16(q + 28, true), z = u.slice(da, da + lz);
    if (lz > 8e6) throw new Error("file troppo grande");
    out.push({ nome, dati: come === 0 ? z : new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) });
  }
  return out;
}
return { scrivi, leggi };
})();
