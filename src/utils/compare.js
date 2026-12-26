import { ids, pack, unpack, inspect } from './archive.js'

export function evaluate(input, name, selection, report = () => {}) {
  const rows = []
  let winner
  const algorithms = ['auto','compare'].includes(selection) ? ids : [selection]
  for (const algorithm of algorithms) {
    report(algorithm)
    try {
      const start = performance.now()
      const data = pack(input,name,algorithm)
      const encoded = performance.now()
      const restored = unpack(data)
      const end = performance.now()
      if (restored.name !== name || restored.algorithm !== algorithm || restored.data.length !== input.length)
        throw Error('Invalid round trip')
      for (let i=0; i<input.length; i++) {
        if (input[i] !== restored.data[i]) throw Error('Byte mismatch')
      }
      const row = {algorithm, size:data.length, pack:encoded-start, unpack:end-encoded, verified:true}
      rows.push(row)
      if (!winner || data.length < winner.data.length) winner = {algorithm,data}
    } catch {
      rows.push({algorithm,verified:false})
    }
  }
  if (!winner) throw Error('Could not verify the archive. Check the filename and file size.')
  return {...winner, rows, name:name+'.mdgc', metadata:inspect(winner.data).metadata}
}

