import React from 'react'

export default function FileUpload({label, accept, files, setFiles}){
  function handleChange(e){
    const list = Array.from(e.target.files)
    setFiles(list.map(f=>({name:f.name, size:f.size})))
  }
  return (
    <div className="file-upload">
      <label className="file-label">{label}</label>
      <input type="file" accept={accept} multiple onChange={handleChange} />
      <div className="file-list">
        {files && files.length>0 ? (
          <ul>
            {files.map((f, i)=> <li key={i}>{f.name} <span className="muted">({Math.round(f.size/1024)} KB)</span></li>)}
          </ul>
        ) : (
          <div className="muted">No files uploaded</div>
        )}
      </div>
    </div>
  )
}
