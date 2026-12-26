// Chain up to eight recent positions per search in a 32 KiB sliding window.
const windowSize = 32768
export function compress(input) {
  const heads = new Int32Array(65536).fill(-1)
  const links = new Int32Array(windowSize)
  const result = new Uint8Array(input.length * 2)
  let pos = 0, n = 0
  function insert(i) {
    const hash = ((input[i]*251 + input[i+1])*251 + input[i+2]) & 65535
    const prev = heads[hash]
    links[i % windowSize] = prev
    heads[hash] = i
    return prev
  }
  while (pos < input.length) {
    const max = Math.min(258, input.length-pos)
    let best = 4, distance = 0
    let prev = max > best ? insert(pos) : -1
    for (let tries=0; tries<8 && prev>=0 && pos-prev<=windowSize; tries++) {
      let length = 0
      while (length<max && input[prev+length]===input[pos+length]) length++
      if (length>best) {
        best = length
        distance = pos-prev
        if (length===max) break
      }
      if (pos-prev===windowSize) break
      prev = links[prev % windowSize]
    }
    if (distance) {
      result[n++] = 255
      result[n++] = 1 + (distance >>> 8)
      result[n++] = distance
      result[n++] = best - 3
      const end = pos + best
      while (++pos < end && pos+2<input.length) insert(pos)
      pos = end
    } else {
      const byte = input[pos++]
      result[n++] = byte
      if (byte===255) result[n++] = 0
    }
  }
  return result.subarray(0,n)
}

export function decompress(input, size, version = 2) {
  const out = new Uint8Array(size);
  let pos = 0;
  for (let i=0; i<input.length;) {
    if (pos >= size) throw Error("Invalid length");
    const c = input[i++];
    if (c !== 255) { out[pos++] = c; continue; }
    const tag = input[i++];
    if (tag === 0) { out[pos++] = 255; continue; }
    const legacy = version === 1;
    if (i+(legacy ? 3 : 2) > input.length) throw Error("Incomplete match");
    const distance = (tag-1)*256 + input[i++];
    const length = input[i++] + (legacy ? 0 : 3);
    if (!distance || distance > (legacy ? 4096 : windowSize) || distance > pos ||
        length < 4 || (legacy && length > 18) || pos+length+Number(legacy) > size) throw Error("Invalid match");
    for (let j=0; j<length; j++) {
      out[pos] = out[pos-distance];
      pos++;
    }
    if (legacy) out[pos++] = input[i++];
  }
  return out.subarray(0,pos);
}
