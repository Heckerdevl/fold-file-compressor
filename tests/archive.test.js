import test from 'node:test'
import assert from 'node:assert/strict'
import {pack,unpack,limit} from '../src/utils/archive.js'

let state = 12345
const random = Uint8Array.from({length:180000}, () => {
  state = (Math.imul(1664525,state)+1013904223)>>>0
  return state>>>24
})
for (const id of ['huffman','rle','lz77','lzw']) {
  for (const [name,bytes] of [
    ['empty',new Uint8Array()],
    ['one.bin',Uint8Array.of(255)],
    ['repeat.txt',new Uint8Array(65539).fill(65)],
    ['marker.dat',Uint8Array.of(255,1,2,3,4,0,0,0,0)],
    ['all.bin',Uint8Array.from({length:256},(_,i)=>i)],
    ['चित्र.🌻.txt',new TextEncoder().encode('नमस्ते 🌻 abcabcabc'.repeat(100))],
    ['random.raw',random],
    ['end.txt',new TextEncoder().encode('abcdeabcde')]
  ]) test(id+' '+name,()=>{
    const archive=pack(bytes,name,id)
    const recovered=unpack(archive)
    assert.equal(recovered.name,name)
    assert.equal(recovered.algorithm,id)
    assert.deepEqual(recovered.data,bytes)
    assert.throws(()=>unpack(archive.slice(0,-1)))
    for(const index of [0,4,5,9,16,archive.length-5,archive.length-1]){
      const corrupt=archive.slice()
      corrupt[index]^=1
      assert.throws(()=>unpack(corrupt))
    }
  })
}
test('invalid inputs',()=>{
  assert.throws(()=>pack(random,'../unsafe','rle'))
  assert.throws(()=>pack(random,'file','unknown'))
  assert.throws(()=>pack(new Uint8Array(limit+1),'big','lzw'))
  assert.throws(()=>unpack(random))
})
