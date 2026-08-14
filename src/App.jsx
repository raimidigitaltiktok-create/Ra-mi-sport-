// =========================================================
// App — structure racine, routing, providers
// =========================================================
import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import Toast from './components/Toast';
import Home from './pages/Home';
import Premium from './pages/Premium';

export default function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState('');

  return (
    <AuthProvider>
      <Navbar onOpenAuth={() => setAuthOpen(true)} />
      <Routes>
        <Route path="/" element={<Home onCopied={setToast} />} />
        <Route
          path="/premium"
          element={<Premium onRequireAuth={() => setAuthOpen(true)} />}
        />
        <Route path="*" element={<Home onCopied={setToast} />} />
      </Routes>
      <Footer />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <Toast message={toast} onClose={() => setToast('')} />
    </AuthProvider>
  );
}
