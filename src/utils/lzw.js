// MSB first. Width follows the number of codes already emitted, so both
// sides switch together even though the decoder builds its table a step later.
function width(count) {
  return Math.min(16, 32 - Math.clz32(256 + count))
}
export function compress(input) {
  const table = new Map()
  const bytes = new Uint8Array(input.length * 2)
  let code = input[0], pos = 0
  let bits = 0, buffer = 0, count = 0
  function emit(value) {
    const w = width(count++)
    buffer = (buffer << w) | value
    bits += w
    while (bits >= 8) {
      bits -= 8
      bytes[pos++] = buffer >>> bits
    }
  }
  for (let i = 1; i < input.length; i++) {
    const pair = code * 256 + input[i]
    const found = table.get(pair)
    if (found !== undefined) code = found
    else {
      emit(code)
      if (table.size < 65280) table.set(pair, table.size + 256)
      code = input[i]
    }
  }
  if (input.length) emit(code)
  if (bits) bytes[pos++] = buffer << (8-bits)
  return bytes.subarray(0, pos)
}

export function decompress(bytes, size, version = 2) {
  const output = new Uint8Array(size)
  const prefix = new Uint16Array(65536), suffix = new Uint8Array(65536)
  const stack = new Uint8Array(65536)
  let next = 256, last = -1, first, pos = 0
  let i = 0, bits = 0, buffer = 0, count = 0
  while (i < bytes.length) {
    const w = version === 1 ? 16 : width(count++)
    while (bits < w) {
      if (i === bytes.length) throw Error('Incomplete code')
      buffer = (buffer << 8) | bytes[i++]
      bits += 8
    }
    bits -= w
    const code = (buffer >>> bits) & ((1 << w)-1)
    if (code > next || (last < 0 && code >= 256)) throw Error('Invalid code')
    let n = 0, value = code
    if (code === next) {
      stack[n++] = first
      value = last
    }
    while (value >= 256) {
      stack[n++] = suffix[value]
      value = prefix[value]
    }
    first = value
    if (pos + n >= size) throw Error('Output overflow')
    output[pos++] = first
    while (n) output[pos++] = stack[--n]
    if (last >= 0 && next < 65536) {
      prefix[next] = last
      suffix[next++] = first
    }
    last = code
  }
  if (buffer & ((1 << bits)-1)) throw Error("Invalid padding")
  return output.subarray(0, pos)
}
