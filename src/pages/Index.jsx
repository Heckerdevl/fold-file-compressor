import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, FileInput, ChevronsDownUp, ChevronsUpDown, Github, LockKeyhole, Columns2 } from 'lucide-react'
import FileUploader from '../components/FileUploader'
import { labels } from '../utils/labels'
import AlgorithmSelector from '../components/AlgorithmSelector'
import StatsDisplay from '../components/StatsDisplay'
import { download } from '../components/FileDownloader'
import { limit, maxArchive } from '../utils/archive'

export default function Index() {
  const [restore,setRestore] = useState(false)
  const [file,setFile] = useState(null)
  const [algorithm,setAlgorithm] = useState('auto')
  const [info,setInfo] = useState(null)
  const [result,setResult] = useState(null)
  const [error,setError] = useState('')
  const [status,setStatus] = useState('')
  const current = useRef(null)
  const output = useRef(null)
  useEffect(()=>()=>current.current?.terminate(),[])

  function cancel() {
    current.current?.terminate()
    current.current = null
    setStatus('')
  }

  function run(action,source=file,save=false) {
    cancel()
    setError('')
    if (!save) setResult(null)
    setStatus(action==='inspect'?'Checking archive…':action==='restore'?'Restoring file…':'Preparing file…')
    function fail(message) {
      cancel()
      setError(message)
    }
    try {
      const worker = new Worker(new URL('../worker.js',import.meta.url),{type:'module'})
      current.current = worker
      worker.onerror = ()=>{if (worker===current.current) fail('File processing stopped. Please try again.')}
      worker.onmessage = ({data})=>{
        if (current.current!==worker) return
        if (data.progress) return setStatus('Encoding and verifying with '+labels[data.progress]+'…')
        cancel()
        if (data.error) return setError(data.error)
        if (data.info) return setInfo(data.info)
        if (save) return download(data.result.data,data.result.name)
        setResult({...data.result,compare:action==='compare'})
        requestAnimationFrame(()=>output.current?.scrollIntoView({block:'nearest'}))
      }
      worker.postMessage({file:source, action})
    } catch {
      fail('Could not start the local worker. Reload and try again.')
    }
  }

  function select(next) {
    cancel()
    setResult(null)
    setInfo(null)
    setError('')
    setFile(null)
    if (!next) return
    if (next.size>(restore?maxArchive:limit)) return setError(restore?'Archive exceeds the MDGC size limit.':'Choose a file up to 10 MiB.')
    setFile(next)
    if (restore) run('inspect',next)
  }

  return <>
    <header><div className="shell line">
      <div className="brand">
        <svg viewBox="0 0 34 32" width="32" aria-hidden="true" fill="currentColor">
          <path d="M1 9 9 1h24l-8 8zM1 20l8-8h17l-8 8zM1 31l8-8h9l-8 8z"/>
        </svg>Fold
      </div>
      <div className="links"><span><LockKeyhole size={15}/>Local processing</span>
        <a href="https://github.com/Heckerdevl/fold-file-compressor" aria-label="Fold on GitHub" target="_blank" rel="noreferrer">
          <Github size={17}/>GitHub<ArrowUpRight size={14}/>
        </a>
      </div>
    </div></header>
    <main className="shell">
      <div className="workspace">
        <section className="inputPane" aria-label="File workspace">
          <div className="line paneTitle">
            <h1><FileInput size={18}/>{restore?'Input archive':'Input file'}</h1>
            <span>{restore?'MDGC only':'Max 10 MiB'}</span>
          </div>
          <FileUploader file={file} restore={restore} select={select}/>
        </section>
        <section className="settings" aria-label="Processing settings">
          <div className="modes">
            {[false,true].map(mode=><button key={String(mode)} aria-pressed={mode===restore}
              onClick={()=>{if (mode!==restore) {select(null); setRestore(mode)}}}>
              {mode?<ChevronsUpDown size={19}/>:<ChevronsDownUp size={19}/>}{mode?'Decompress':'Compress'}</button>)}
          </div>
          {restore ? <section className="detected">
            <h2>Detected algorithm</h2>
            {info ? <>
              <strong>{labels[info.algorithm]}</strong>
              <dl>
                <dt>Format</dt><dd>MDGC v{info.version}</dd>
                <dt>Original file</dt><dd>{info.name}</dd>
                <dt>Original size</dt><dd>{info.size.toLocaleString('en-US')} B</dd>
              </dl>
            </> : <p>Choose an MDGC archive to detect its algorithm automatically.</p>}
          </section> :
            <AlgorithmSelector value={algorithm} change={id=>{setAlgorithm(id); setResult(null); setError('')}} disabled={!!status}/>}
          {error && <p role="alert">{error}</p>}
          {status ? <div role="status" className="line busy">{status}<button onClick={()=>{
            if (restore && !info) select(null)
            else cancel()
          }}>Cancel</button></div> :
            <div className="actions">
              <button className="primary" disabled={!file || (restore && !info)}
                onClick={()=>run(restore?'restore':algorithm)}>{restore?'Decompress file':'Compress file'}<ArrowRight size={18}/></button>
              {!restore && <button className="secondary" disabled={!file} onClick={()=>run('compare')}><Columns2 size={17}/>Compare algorithms</button>}
            </div>}
        </section>
        <div className="output" ref={output} aria-live="polite">
          {result && <StatsDisplay result={result} file={file}
            restore={restore} compare={result.compare} busy={!!status} saveRow={id=>run(id,file,true)}/>}
        </div>
      </div>
      <footer className="line">
        <span>Files stay on this device</span>
        <span>Lossless <b>/</b> MDGC v2</span>
      </footer>
    </main>
  </>
}
