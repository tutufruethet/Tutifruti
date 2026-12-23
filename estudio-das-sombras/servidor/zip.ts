import { crc32, deflateRawSync } from 'node:zlib';
/** Gerador de ZIP sem dependência. Aceita texto e binário, com nomes em UTF-8. */
export function zip(arquivos: { caminho: string; conteudo: string | Uint8Array }[], quando = new Date()): Buffer {
  const partes: Buffer[] = [], indice: Buffer[] = []; let pos = 0;
  const hora = (quando.getHours() << 11) | (quando.getMinutes() << 5) | (quando.getSeconds() >> 1), data = ((quando.getFullYear() - 1980) << 9) | ((quando.getMonth() + 1) << 5) | quando.getDate();
  for (const a of arquivos) {
    const n = Buffer.from(a.caminho.replace(/\\/g, '/')), d = Buffer.from(a.conteudo as any), z = deflateRawSync(d), usa = z.length < d.length, c = usa ? z : d, crc = crc32(d);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(usa ? 8 : 0, 8); h.writeUInt16LE(hora, 10); h.writeUInt16LE(data, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(c.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(n.length, 26);
    const i = Buffer.alloc(46); i.writeUInt32LE(0x02014b50, 0); i.writeUInt16LE(20, 4); i.writeUInt16LE(20, 6); h.copy(i, 8, 6, 30); i.writeUInt32LE(pos, 42);
    partes.push(h, n, c); indice.push(i, n); pos += h.length + n.length + c.length;
  }
  const dir = Buffer.concat(indice), f = Buffer.alloc(22); f.writeUInt32LE(0x06054b50, 0); f.writeUInt16LE(arquivos.length, 8); f.writeUInt16LE(arquivos.length, 10); f.writeUInt32LE(dir.length, 12); f.writeUInt32LE(pos, 16);
  return Buffer.concat([...partes, dir, f]);
}
