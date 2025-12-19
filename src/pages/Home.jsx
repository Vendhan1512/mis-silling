import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home() {
    const nav = useNavigate()
    return (
        <div className="page home">
            <h1>AI Mis-Selling Detection System</h1>
            <p className="lead">This system compares financial product promises with real customer experiences to proactively detect mis-selling risks.</p>
            <div className="actions">
                <button className="btn primary" onClick={() => nav('/upload-product')}>Start Analysis</button>
            </div>
        </div>
    )
}
