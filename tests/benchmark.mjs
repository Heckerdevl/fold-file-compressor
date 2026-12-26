import { gzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { performance } from 'node:perf_hooks'
import { Buffer } from 'node:buffer'
import { argv } from 'node:process'

const baseline = argv.includes('--baseline')
const { pack, unpack, limit } = await import(baseline ? '../.work/baseline/src/utils/archive.js' : '../src/utils/archive.js')
const rows = ['fixture,algorithm,original,payload,metadata,archive,original_over_archive,saved_percent,pack_ms,unpack_ms,exact']
let seed = 721
function random(size) {
  return Uint8Array.from({length:size}, () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return seed & 255
  })
}
function run(name, input) {
  const bytes = new Uint8Array(input)
  for (const id of ['huffman','rle','lz77','lzw']) {
    const start = performance.now()
    const archive = pack(bytes,name,id)
    const mid = performance.now()
    const decoded = unpack(archive)
    const end = performance.now()
    assert.deepEqual(decoded.data,bytes)
    assert.equal(decoded.name,name)
    assert.equal(decoded.algorithm,id)
    const n = bytes.length, m = archive.length, overhead = 20 + Buffer.byteLength(name)
    rows.push([name,id,n,m-overhead,overhead,m,(n/m).toFixed(4),n?(100-100*m/n).toFixed(6):'NA',
      (mid-start).toFixed(3),(end-mid).toFixed(3),true].join(','))
  }
}
run('empty',[])
run('one',[255])
const english = readFileSync('tests/english.txt')
run('english.txt',english)
run('source.js',readFileSync('tests/benchmark.mjs'))
const records = Array.from({length:1500},(_,i)=>({id:i,dept:['sales','support','design'][i%3],count:i%71}))
const json = Buffer.from(JSON.stringify(records))
run('data.json',json)
run('data.csv',Buffer.from(records.map(r=>Object.values(r).join(',')).join('\n')))
run('data.gz',gzipSync(json))
for (const n of [64,4096,65536,limit]) {
  run('repeat'+n,Buffer.alloc(n,'every little bit counts. '))
  run('binary'+n,Buffer.alloc(n,Buffer.from([0,0,255,34,0,128,128,128,128])))
  run('random'+n,random(n))
}
run('solid.bin',new Uint8Array(limit))
writeFileSync('docs/'+(baseline?'before':'after')+'.csv',rows.join('\n')+'\n')

