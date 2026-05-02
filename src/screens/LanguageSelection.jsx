import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { ShieldCheck } from 'lucide-react';
import BottomNav from '../components/BottomNav';

export default function LanguageSelection() {
  const { t, setLanguage } = useLanguage();
  const navigate = useNavigate();

  // Lock to Telugu on mount
  useEffect(() => {
    setLanguage('te');
  }, []);

  const handleProceed = () => {
    navigate('/chat');
  };

  return (
    <>
      <div className="lang-screen">
        <div style={{ flex: 1 }}>
          <div className="hero-icon">
            <ShieldCheck size={28} />
          </div>

          <h1 className="welcome-title">{t('welcomeTitle')}</h1>
          <p className="welcome-subtitle">{t('welcomeSubtitle')}</p>

          {/* Single Telugu language card — always selected */}
          <div className="lang-options">
            <div className="lang-card selected te-only-card">
              <div className="te-flag-badge">తె</div>
              <div className="te-card-text">
                <h3>తెలుగు</h3>
                <p>Telugu — ఆంధ్ర ప్రదేశ్ &amp; తెలంగాణ</p>
              </div>
              <span className="te-active-dot" />
            </div>
          </div>
        </div>

        <div className="footer-action">
          <button className="btn-primary" onClick={handleProceed}>
            {t('proceed')}
          </button>
          <div className="secure-badge">
            <ShieldCheck size={14} /> {t('secure')}
          </div>
        </div>
      </div>
      <BottomNav />
    </>
  );
}
