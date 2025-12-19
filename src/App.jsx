import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import UploadProduct from './pages/UploadProduct'
import UploadFeedback from './pages/UploadFeedback'
import Loading from './pages/Loading'
import Dashboard from './pages/Dashboard'
import Regulatory from './pages/Regulatory'

function Header() {
    return (
        <header className="header">
            <div className="container header-inner">
                <Link to="/" className="logo">AI Tool For Mis-Selling </Link>
                <nav>
                    <Link to="/upload-product" className="nav-link">Start Analysis</Link>
                </nav>
            </div>
        </header>
    )
}

export default function App() {
    return (
        <div className="app">
            <Header />
            <main className="container">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/upload-product" element={<UploadProduct />} />
                    <Route path="/upload-feedback" element={<UploadFeedback />} />
                    <Route path="/loading" element={<Loading />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/regulatory" element={<Regulatory />} />
                </Routes>
            </main>
            <footer className="footer">
                <div className="container">© {new Date().getFullYear()} AI Mis-Selling Detection</div>
            </footer>
        </div>
    )
}
