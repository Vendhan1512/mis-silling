import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FileUpload from '../components/FileUpload'

export default function UploadProduct() {
    const [productFiles, setProductFiles] = useState([])
    const nav = useNavigate()

    return (
        <div className="page">
            <h2>Upload Product Documents</h2>
            <p className="muted">Upload marketing brochures or scheme information documents.</p>
            <FileUpload label="Product Documents (PDF / TXT)" accept=".pdf,.txt" files={productFiles} setFiles={setProductFiles} />
            <div className="actions">
                <button className="btn" onClick={() => nav('/')}>Cancel</button>
                <button className="btn primary" onClick={() => nav('/upload-feedback', { state: { productFiles } })}>Proceed to Customer Feedback</button>
            </div>
        </div>
    )
}
