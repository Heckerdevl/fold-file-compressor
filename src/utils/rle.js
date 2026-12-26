// Keep the raw RLE block when count/value pairs would be larger.
export function compress(input) {
  const bytes = new Uint8Array(input.length + 1)
  let pos = 1
  for (let i=0; i<input.length;) {
    if (pos+2 >= bytes.length) {
      bytes.set(input,1)
      return bytes
    }
    const value = input[i++]
    let count = 1
    while (count<255 && input[i]===value) {
      count++
      i++
    }
    bytes[pos++] = count
    bytes[pos++] = value
  }
  if (input.length) bytes[0] = 1
  return bytes.subarray(0,pos)
}

export function decompress(input, size) {
  if (input.length === 0) return new Uint8Array(0);

  const header = input[0];

  if (header === 0x00) {

    return new Uint8Array(input.subarray(1));
  }

  if (header === 0x01) {

    const result = new Uint8Array(size);
    let pos = 0;

    for (let i = 1; i < input.length; i += 2) {
      const count = input[i];
      const value = input[i + 1];
      if (!count || value === undefined || pos + count > size) throw Error("Invalid run");
      result.fill(value, pos, pos + count);
      pos += count;
    }

    return result.subarray(0, pos);
  }

  throw new Error("Invalid RLE header byte: " + header);
}

