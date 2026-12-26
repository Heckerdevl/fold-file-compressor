import { CircleCheck, Download } from 'lucide-react'
import { labels } from '../utils/labels'
import { download } from './FileDownloader'

const bytes = size => size.toLocaleString('en-US')+' B'
const ms = time => time < .01 ? '<0.01 ms' : time.toFixed(2)+' ms'
function delta(original,size) {
  if (!original) return '+'+bytes(size)
  if (size===original) return 'Same size'
  const percent = Math.abs(100*(original-size)/original)
  return (percent < .01 ? '<0.01' : percent<100 && percent>=99.995 ? '>99.99' : percent.toFixed(2))+'% '+(size>original?'larger':'saved')
}

export default function StatsDisplay({result,file,restore,compare,saveRow,busy}) {
  const {data,name,algorithm,rows,metadata,time} = result
  const original = restore ? data.length : file.size
  const archive = restore ? file.size : data.length
  const best = rows?.find(r=>r.algorithm===algorithm)
  return <section className="results">
    <div className="line">
      <h2>{restore?'File restored':compare?'Smallest archive':'Archive ready'}</h2>
      <span className="verified"><CircleCheck size={16}/>Verified</span>
    </div>
    <p className="filename">{name}</p>
    <div className="readout">
      <strong className={archive<original?'saving':''}>{delta(original,archive)}</strong>
      <span>{labels[algorithm]} <b>/</b> {ms(restore?time:best.pack)}</span>
    </div>
    {Object.entries({Original:original,Archive:archive}).map(([key,n])=>
      <div className="bar" key={key}>{key}<div><i style={{width:(100*n/Math.max(original,archive))+'%'}}/></div><code>{bytes(n)}</code></div>)}
    {!restore && <p className="breakdown">{bytes(archive-metadata)} payload + {bytes(metadata)} metadata</p>}
    {!restore && archive>original && <p className="notice">Headers and encoded data take more space than this file. <button onClick={()=>download(file,file.name)}>Keep original</button></p>}
    <button className="primary" onClick={()=>download(data,name)}><Download size={18}/>Download {restore?'file':'archive'}</button>
    {compare && <div className="scroll" tabIndex={0} role="region" aria-label="Algorithm comparison">
      <table><thead><tr>{['Algorithm','Archive','Space','Compress','Restore','Integrity','Save'].map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.algorithm} className={r===best?'best':''}>
          <th scope="row">{labels[r.algorithm]}{r===best && <small>Smallest</small>}</th>
          {r.verified ? <><td>{bytes(r.size)}</td><td>{delta(original,r.size)}</td>
            <td>{ms(r.pack)}</td><td>{ms(r.unpack)}</td><td>Verified</td>
            <td><button disabled={busy} aria-label={'Download '+labels[r.algorithm]}
              onClick={()=>r===best ? download(data,name) : saveRow(r.algorithm)}><Download size={17}/></button></td></>
            : <td colSpan="6">Verification failed</td>}
        </tr>)}</tbody>
      </table></div>}
  </section>
}
