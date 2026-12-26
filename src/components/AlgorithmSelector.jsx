import { useRef, useState } from 'react'
import { Info, X } from 'lucide-react'
import { ids } from '../utils/archive'
import { algorithmDetails } from './AlgorithmDescription'

import { labels } from '../utils/labels'
const hints = {
  auto:'Smallest verified archive',
  huffman:'Byte frequency · Text',
  rle:'Identical byte runs',
  lz77:'Repeated sequences',
  lzw:'Dictionary · CSV, JSON'
}

export default function AlgorithmSelector({value, change, disabled}) {
  const dialog = useRef()
  const [topic,setTopic] = useState('huffman')
  const details = algorithmDetails[topic]
  return <section>
    <div className="line"><h2>Algorithm</h2>
      <button className="guide" onClick={()=>{
        setTopic(value==='auto'?'huffman':value)
        dialog.current.showModal()
      }}><Info size={15}/>Algorithm guide</button>
    </div>
    <div className="choices" role="group" aria-label="Algorithm">
      {['auto',...ids].map(id=><button key={id} aria-label={labels[id]} aria-describedby={id+"-hint"} aria-pressed={id===value} disabled={disabled}
        onClick={()=>change(id)}><i aria-hidden="true"/>
          <strong>{labels[id]}</strong>
          <span id={id+"-hint"}>{hints[id]}</span>
        </button>)}
    </div>
    <dialog ref={dialog} aria-label="Algorithm guide">
      <div className="line"><h2>Algorithm guide</h2><button aria-label="Close" onClick={()=>dialog.current.close()}><X/></button></div>
      <div className="choices">{ids.map(id=><button key={id} aria-pressed={id===topic}
        onClick={()=>setTopic(id)}>{labels[id]}</button>)}</div>
      <h3>{details.title}</h3><p>{details.overview}</p>
      <ol>{details.howItWorks.map(step=><li key={step}>{step}</li>)}</ol>
      <h4>Advantages</h4>{details.advantages.join(' · ')}
      <h4>Limitations</h4>{details.disadvantages.join(' · ')}
      <p>{details.complexity}</p>
    </dialog>
  </section>
}

