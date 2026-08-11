import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Landing } from './pages/Landing';
import { Diagnosis } from './pages/Diagnosis';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';

export default function App() {
  return (
    <BrowserRouter>
      {/* Skip navigation for keyboard users */}
      <a href="#main-content" className="skip-nav">
        Skip to main content
      </a>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main id="main-content" className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/diagnose" element={<Diagnosis />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
