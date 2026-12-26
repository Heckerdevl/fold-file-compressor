import * as huffman from './huffman.js'
import * as rle from './rle.js'
import * as lz77 from './lz77.js'
import * as lzw from './lzw.js'

const codecs = { huffman, rle, lz77, lzw }
export const ids = Object.keys(codecs)
export const limit = 10 * 1024 * 1024
export const maxArchive = 2 * limit + 2048
const header = 16
const table = Uint32Array.from({length:256}, (_, x) => {
  for (let j=0; j<8; j++) x = (x>>>1) ^ ((x&1) ? 0xedb88320 : 0)
  return x
})
function crc(bytes) {
  let x = -1
  for (let i=0; i<bytes.length; i++) x = table[(x^bytes[i])&255] ^ (x>>>8)
  return (~x)>>>0
}
function check(ok) {
  if (!ok) throw Error('Invalid or damaged archive. Choose an intact MDGC archive.')
}
function safe(name) {
  return name && name !== '.' && name !== '..' && !/[\\/:\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(name)
}

export function pack(input,name,algorithm) {
  if (input.length>limit) throw Error('Maximum original size is 10 MiB.')
  const filename = new TextEncoder().encode(name)
  check(safe(name) && filename.length<=1024 && ids.includes(algorithm))
  const payload = codecs[algorithm].compress(input)
  const result = new Uint8Array(header+filename.length+payload.length+4)
  const view = new DataView(result.buffer)
  result.set([77,68,71,67,2,ids.indexOf(algorithm)+1,0])
  view.setUint32(6,input.length)
  view.setUint16(10,filename.length)
  view.setUint32(12,crc(input))
  result.set(filename,header)
  result.set(payload,header+filename.length)
  view.setUint32(result.length-4,crc(result.subarray(0,-4)))
  return result
}

export function inspect(input) {
  check(input.length>=header+5 && input.length<=maxArchive)
  const view = new DataView(input.buffer,input.byteOffset,input.length)
  const algorithm = ids[input[5]-1]
  const size=view.getUint32(6), n=view.getUint16(10)
  check(view.getUint32(0)===0x4d444743)
  if (![1,2].includes(input[4]) || !algorithm) throw Error('Unsupported MDGC version or algorithm.')
  check(size<=limit &&
    n>0 && n<=1024 && header+n<=input.length-4 && crc(input.subarray(0,-4))===view.getUint32(input.length-4))
  let name
  try {
    name=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(input.subarray(header,header+n))
  } catch {
    throw Error("Invalid or damaged filename.")
  }
  check(safe(name))
  return {name,algorithm,size,version:input[4],metadata:header+n+4}
}
export function unpack(input) {
  const {name,algorithm,size,version,metadata} = inspect(input)
  const view = new DataView(input.buffer,input.byteOffset,input.length)
  const data=codecs[algorithm].decompress(input.subarray(metadata-4,-4),size,version)
  check(data.length===size && crc(data)===view.getUint32(12))
  return {data,name,algorithm}
}
