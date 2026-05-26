import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Sayfaları içe aktar
import LandingPage from './pages/LandingPage';
import UserProfile from './pages/UserProfile';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Ana Sayfa (Landing Page) */}
        <Route path="/" element={<LandingPage />} />

        {/* Dinamik Profil Sayfası */}
        {/* Örnek Link: siteniz.com/p/guvenli-kod-123 */}
        <Route path="/p/:maskedCode" element={<UserProfile />} />
      </Routes>
    </Router>
  );
};

export default App;