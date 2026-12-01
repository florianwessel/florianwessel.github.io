// Minimal EXIF parser: does the EXIF block contain a GPS IFD pointer (tag 0x8825) in IFD0?
export function hasGps(buf) {
  try {
    if (!Buffer.isBuffer(buf) || buf.length < 8) return false;
    let o = 0;
    if (buf.toString("latin1", 0, 6) === "Exif\0\0") o = 6;
    if (o + 8 > buf.length) return false;
    const bom = buf.toString("latin1", o, o + 2);
    let le;
    if (bom === "II") le = true;
    else if (bom === "MM") le = false;
    else return false;
    const u16 = (p) => (p + 2 <= buf.length ? (le ? buf.readUInt16LE(p) : buf.readUInt16BE(p)) : null);
    const u32 = (p) => (p + 4 <= buf.length ? (le ? buf.readUInt32LE(p) : buf.readUInt32BE(p)) : null);
    if (u16(o + 2) !== 42) return false;
    const ifd = u32(o + 4);
    if (ifd === null) return false;
    const start = o + ifd;
    const count = u16(start);
    if (count === null) return false;
    for (let i = 0; i < count; i++) {
      const tag = u16(start + 2 + i * 12);
      if (tag === null) return false;
      if (tag === 0x8825) return true;
    }
    return false;
  } catch {
    return false;
  }
}
