import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Loading() {
    const loc = useLocation()
    const nav = useNavigate()
    useEffect(() => {
        const t = setTimeout(() => {
            nav('/dashboard', { state: loc.state })
        }, 2200)
        return () => clearTimeout(t)
    }, [])

    return (
        <div className="page loading">
            <div className="spinner" aria-hidden></div>
            <h3>Analyzing expectations vs customer reality...</h3>
            <p className="muted">This demo simulates AI processing using uploaded filenames.</p>
        </div>
    )
}
