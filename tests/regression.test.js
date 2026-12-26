import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { ids, inspect, pack, unpack } from '../src/utils/archive.js'
import { evaluate } from '../src/utils/compare.js'

const legacy = [
  '4d4447430101000000120003dc26c0046f6c640400000058961b189ce739cc4a4b1356',
  '4d4447430102000000120003dc26c0046f6c6400616263616263616263616263616263616263268272e5',
  '4d4447430103000000120003dc26c0046f6c64616263ff01030e6323a98a4d',
  '4d4447430104000000120003dc26c0046f6c64006100620063010001020101010301060101e8700dbb'
]
const text = new TextEncoder()
for (const [i,id] of ids.entries()) {
  test(id+' decodes frozen v1 archive',()=>{
    const archive = Buffer.from(legacy[i],'hex')
    assert.equal(inspect(archive).version,1)
    assert.deepEqual(unpack(archive),{name:'old',algorithm:id,data:text.encode('abc'.repeat(6))})
  })
  test(id+' validated detection and exact overhead',()=>{
    const name = '表-लॉग-🌱.csv'
    const file = pack(text.encode('ab'.repeat(5000)),name,id)
    assert.deepEqual(inspect(file),{name,algorithm:id,size:10000,metadata:20+text.encode(name).length,version:2})
    file[16] ^= 1
    assert.throws(()=>inspect(file))
    file[4] = 77
    assert.throws(()=>inspect(file),/Unsupported/)
  })
}
for (const input of [new Uint8Array(),new Uint8Array(4096),text.encode('cartography '.repeat(900)),
  Uint8Array.from({length:4097},(_,i)=>i%255)]) {
  test('auto and compare '+input.length,()=>{
    const name = '試験'
    const all = ids.map(id=>pack(input,name,id))
    const min = Math.min(...all.map(data=>data.length))
    const auto = evaluate(input,name,'auto')
    const result = evaluate(input,name,'compare')
    assert.equal(auto.data.length,min)
    assert.deepEqual(auto.data,result.data)
    assert.deepEqual(result.rows.map(row=>row.size),all.map(a=>a.length))
    for (const row of result.rows) {
      assert.ok(row.verified && row.pack>=0 && row.unpack>=0)
      assert.equal(evaluate(input,name,row.algorithm).algorithm,row.algorithm)
    }
  })
}
test('LZW crosses all width boundaries and freezes',()=>{
  let x = 42
  const input = Uint8Array.from({length:200000},()=>{
    x = (Math.imul(x,1664525)+1013904223)>>>0
    return x>>>24
  })
  assert.deepEqual(unpack(pack(input,'random','lzw')).data,input)
})
test('deep Huffman tree and long overlapping LZ77 matches',()=>{
  let a=1,b=1
  const counts = Array.from({length:28},()=>{const n=a; a=b; b+=n; return n})
  const input = new Uint8Array(counts.reduce((x,y)=>x+y))
  let pos = 0
  counts.forEach((n,i)=>input.fill(i,pos,pos+=n))
  for (const id of ['huffman','lz77']) assert.deepEqual(unpack(pack(input,'deep',id)).data,input)
})

