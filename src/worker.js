import { inspect, unpack } from './utils/archive.js'
import { evaluate } from './utils/compare.js'

self.onmessage = async ({data:{file, action}}) => {
  try {
    const input = new Uint8Array(await file.arrayBuffer())
    if (action === 'inspect') {
      self.postMessage({info:inspect(input)})
      return
    }
    let result
    if (action === 'restore') {
      const start = performance.now()
      const {data,name,algorithm} = unpack(input)
      result = {data,name,algorithm,time:performance.now()-start}
    } else {
      result = evaluate(input,file.name,action,progress => self.postMessage({progress}))
    }
    self.postMessage({result}, [result.data.buffer])
  } catch (error) {
    const known = /^(Invalid or damaged|Unsupported MDGC|Could not verify)/.test(error.message)
    self.postMessage({error:known ? error.message : 'Could not read this file. Check that it is intact and try again.'})
  }
}


