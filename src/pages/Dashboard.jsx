import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { generateResults } from '../mockData'

export default function Dashboard() {
    const loc = useLocation()
    const nav = useNavigate()
    const productFiles = (loc.state && loc.state.productFiles) || []
    const feedbackFiles = (loc.state && loc.state.feedbackFiles) || []
    const results = generateResults(productFiles, feedbackFiles)

    return (
        <div className="page dashboard">
            <h2>Mis-selling Risk Dashboard</h2>
            <div className="grid">
                <div className="card">
                    <h4>Mis-selling Risk Score</h4>
                    <div className="big">{results.overall_mis_selling_risk_score}</div>
                </div>
                <div className="card">
                    <h4>Risk Level</h4>
                    <div className={`badge ${results.risk_level.toLowerCase()}`}>{results.risk_level}</div>
                </div>
                <div className="card">
                    <h4>Customer Dissatisfaction Index</h4>
                    <div className="big">{results.customer_dissatisfaction_index}</div>
                </div>
            </div>

            <section>
                <h3>Top Customer Complaints</h3>
                <ul className="bullets">
                    {results.top_complaint_topics.map((t, i) => (<li key={i}>{t.replace('_', ' ')}</li>))}
                </ul>
            </section>

            <section>
                <h3>Detected Promise–Reality Gaps</h3>
                <p className="muted">The system detected the following promise–reality mismatches based on customer feedback.</p>
                <ul className="gaps">
                    {results.identified_mismatches.map((g, i) => (
                        <li key={i}><strong>{g.promise}</strong> → {g.issue} <span className="muted">({g.severity})</span></li>
                    ))}
                </ul>
            </section>

            <div className="actions">
                <button className="btn" onClick={() => nav('/upload-product')}>New Analysis</button>
                <button className="btn primary" onClick={() => nav('/regulatory', { state: { results } })}>View Regulatory Summary</button>
            </div>
        </div>
    )
}
