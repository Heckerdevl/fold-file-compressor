import { useRef, useState } from 'react'
import { File, FolderOpen, RefreshCw, X } from 'lucide-react'

function CompressionMark({restore}) {
  return <svg className="signal" viewBox="0 0 244 108" fill="none" aria-hidden="true">
    <g transform={restore ? 'translate(244 0) scale(-1 1)' : undefined}>
      {Array.from({length:13},(_,i)=>{
        const start = 6+i*8
        const end = 36+i*3
        return <path key={i} stroke="currentColor" strokeWidth="1.65"
          d={`M${4+(i%3)*7} ${start} H57 C112 ${start} 127 ${end} 180 ${end} H236`}/>
      })}
    </g>
  </svg>
}

export default function FileUploader({file, restore, select}) {
  const picker = useRef()
  const [over,setOver] = useState(false)
  const ext = file && file.name.lastIndexOf(".") > 0 ? file.name.split(".").pop() : ""
  return <div className={'drop '+(file?'chosen ':'')+(over?'over':'')}
    onDragOver={e=>{e.preventDefault(); setOver(true)}}
    onDragLeave={()=>setOver(false)}
    onDrop={e=>{e.preventDefault(); setOver(false); select(e.dataTransfer.files[0])}}>
    <input type="file" hidden ref={picker} accept={restore?'.mdgc':undefined}
      onChange={e=>{select(e.target.files[0]); e.target.value=''}}/>
    <button className="pick" onClick={()=>picker.current.click()}>
      {file ? <>
        <File size={27}/>
        <span className="selected">
          <strong>{file.name}</strong>
          <small>{ext && <code>{ext.toUpperCase()}</code>}{file.size.toLocaleString('en-US')} B</small>
        </span>
        <span className="replace"><RefreshCw size={15}/>Replace</span>
      </> : <>
        <svg className="matrix" width="100%" height="100%" aria-hidden="true">
          <pattern id="pins" width="19" height="19" patternUnits="userSpaceOnUse">
            <circle cx="9" cy="9" r=".8" fill="#393b40"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#pins)"/>
        </svg>
        <CompressionMark restore={restore}/>
        <strong>{over?'Release to select':restore?'Drop an archive here':'Drop a file here'}</strong>
        <span className="support">{restore?'MDGC archives · Up to 10 MiB restored':'All file types supported'}</span>
        <span className="browse"><FolderOpen size={17}/>Browse files</span>
      </>}
    </button>
    {file && <button className="remove" aria-label="Remove file" onClick={()=>select(null)}><X size={18}/></button>}
  </div>
}
