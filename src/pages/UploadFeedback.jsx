import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import FileUpload from '../components/FileUpload'

export default function UploadFeedback() {
    const nav = useNavigate()
    const loc = useLocation()
    const [feedbackFiles, setFeedbackFiles] = useState([])
    const productFiles = (loc.state && loc.state.productFiles) || []

    return (
        <div className="page">
            <h2>Upload Customer Feedback</h2>
            <p className="muted">Upload customer reviews, social media posts, or complaint summaries.</p>
            <FileUpload label="Customer Feedback (CSV / TXT)" accept=".csv,.txt" files={feedbackFiles} setFiles={setFeedbackFiles} />
            <div className="actions">
                <button className="btn" onClick={() => nav('/upload-product')}>Back</button>
                <button className="btn primary" onClick={() => nav('/loading', { state: { productFiles, feedbackFiles } })}>Run AI Analysis</button>
            </div>
        </div>
    )
}
