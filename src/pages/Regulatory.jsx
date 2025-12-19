import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Regulatory() {
    const loc = useLocation()
    const nav = useNavigate()
    const results = (loc.state && loc.state.results) || {}
    const summary = results.regulatory_summary || 'No regulatory summary available.'
    const priority = results.risk_level || 'Low'

    return (
        <div className="page regulatory">
            <h2>Regulatory Insights</h2>
            <p className="muted">Non-technical summary for regulators.</p>
            <div className="reg-card">
                <div className={`priority ${priority.toLowerCase()}`}>Regulatory Priority: {priority}</div>
                <p className="summary">{summary}</p>
                <div className="actions">
                    <button className="btn" onClick={() => nav(-1)}>Back</button>
                </div>
            </div>
        </div>
    )
}
