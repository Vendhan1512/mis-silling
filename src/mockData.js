// Deterministic mock AI results based on filenames
export function generateResults(productFiles, feedbackFiles) {
    // derive simple metrics
    const pCount = (productFiles && productFiles.length) || 0
    const fCount = (feedbackFiles && feedbackFiles.length) || 0
    const seed = (productFiles || []).map(f => f.name.length).reduce((a, b) => a + b, 0) + (feedbackFiles || []).map(f => f.name.length).reduce((a, b) => a + b, 0)

    // riskScore between 0-100
    const base = Math.min(90, Math.max(5, Math.floor((seed % 50) + fCount * 5 - pCount * 2)))
    const dissatisfaction = fCount === 0 ? 0 : Math.min(1, Math.round(((seed % 10) + fCount) * 10) / 100)

    // risk level
    let riskLevel = 'Low'
    if (base >= 60) riskLevel = 'High'
    else if (base >= 30) riskLevel = 'Medium'

    // top complaints - mock selection
    const complaintsPool = ['low_returns', 'hidden_fees', 'high_volatility', 'poor_service', 'misleading_marketing']
    const topComplaints = complaintsPool.slice(0, 3).map((c, i) => ({ topic: c, count: Math.abs((seed + i) % 5) + 1 }))

    // promise gaps - simple mappings
    const gaps = [
        { promise: 'expected_returns', issue: 'low_returns', severity: base >= 60 ? 'High' : 'Medium' },
        { promise: 'fees', issue: 'hidden_fees', severity: 'Medium' }
    ]

    const regulatorySummary = `This product shows a ${riskLevel.toLowerCase()} mis-selling risk with score ${base}. Main customer concerns include ${topComplaints.map(t => t.topic).join(', ')}. Recommend regulatory review proportional to risk.`

    return {
        overall_mis_selling_risk_score: base,
        risk_level: riskLevel,
        customer_dissatisfaction_index: parseFloat(dissatisfaction.toFixed(2)),
        top_complaint_topics: topComplaints.map(t => t.topic),
        identified_mismatches: gaps,
        regulatory_summary: regulatorySummary
    }
}
