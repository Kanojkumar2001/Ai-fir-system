import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Check, Download, Share2, Home } from 'lucide-react';


export default function SuccessScreen() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const firId = location.state?.firId || "FIR-2026-" + Math.random().toString(36).substring(2, 6).toUpperCase();
  const firData = location.state?.firData || {};

  const generatePDF = () => {
    const escape = (str) =>
      String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    // Determine IPC section from raw user answer
    const incidentRaw   = firData.incident_type || '';
    const incidentLower = incidentRaw.toLowerCase();
    let ipcSection = 'Applicable IPC Sections';
    if (incidentLower.includes('theft') || incidentLower.includes('చోరీ') || incidentLower.includes('దొంగతనం'))
      ipcSection = 'IPC Section 379 (Theft)';
    else if (incidentLower.includes('fraud') || incidentLower.includes('cyber') || incidentLower.includes('మోసం'))
      ipcSection = 'IT Act Section 66D (Cyber Fraud)';
    else if (incidentLower.includes('missing') || incidentLower.includes('lost') || incidentLower.includes('తప్పిపోయిన'))
      ipcSection = 'IPC Section 155 (Missing Person)';

    const printContent = `<!DOCTYPE html>
<html lang="te">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>FIR – ${escape(firId)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&display=swap" rel="stylesheet"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Times New Roman', 'Noto Sans Telugu', serif;
      font-size: 12px;
      color: #000;
      padding: 30px 40px;
      line-height: 1.7;
    }
    .te { font-family: 'Noto Sans Telugu', sans-serif; }
    h1  { font-size: 18px; text-align: center; letter-spacing: 1px; }
    h2  { font-size: 12px; text-align: center; font-weight: normal; }
    .divider { border-top: 1.5px solid #000; margin: 10px 0; }
    .thin-divider { border-top: 1px solid #888; margin: 6px 0; }
    .meta-row { display: flex; gap: 16px; margin: 8px 0; flex-wrap: wrap; }
    .meta-row span { white-space: nowrap; }
    .section { margin: 10px 0; }
    .section-label { font-weight: bold; }
    .indent { padding-left: 20px; }
    .field-row { margin: 5px 0; }
    .label { font-weight: bold; display: inline-block; min-width: 160px; vertical-align: top; }
    .footer-row { display: flex; justify-content: space-between; margin-top: 50px; }
    .sign-block { width: 45%; text-align: center; }
    .sign-line  { border-top: 1px solid #000; padding-top: 6px; font-size: 11px; }
    @media print {
      body { padding: 15px 25px; }
      @page { margin: 1cm; }
    }
  </style>
</head>
<body>
  <h1>FIRST INFORMATION REPORT</h1>
  <h2>(Under Section 154 Cr.P.C.) &nbsp;|&nbsp; <span class="te">ప్రథమ సమాచార నివేదిక</span></h2>
  <div class="divider"></div>

  <div class="meta-row">
    <span><b>1. District:</b> Cyberabad</span>
    <span><b>P.S.:</b> Central Police</span>
    <span><b>Year:</b> 2026</span>
    <span><b>FIR No.:</b> ${escape(firId)}</span>
  </div>
  <div class="divider"></div>

  <div class="section field-row">
    <span class="label">2. Acts &amp; Sections:</span>
    <span>${escape(ipcSection)}</span>
  </div>

  <div class="section field-row">
    <span class="label">3. Date &amp; Time:</span>
    <span class="te">${escape(firData.date_time)}</span>
  </div>

  <div class="section field-row">
    <span class="label">4. Type of Information:</span>
    <span>Oral (Transcribed via Civic Guardian AI)</span>
  </div>

  <div class="section field-row">
    <span class="label">5. Place of Occurrence:</span>
    <span class="te">${escape((firData.location || '').split('|')[0])}</span>
  </div>
  <div class="thin-divider"></div>

  <div class="section">
    <div class="section-label">6. Complainant / Informant Details:</div>
    <div class="indent">
      <div class="field-row"><span class="label">Name:</span> <span class="te">${escape(firData.name)}</span></div>
      <div class="field-row"><span class="label">Father / Spouse Name:</span> <span class="te">${escape(firData.father_name)}</span></div>
      <div class="field-row"><span class="label">Mobile:</span> ${escape(firData.mobile)}</div>
      <div class="field-row"><span class="label">Address:</span> <span class="te">${escape(firData.address)}</span></div>
    </div>
  </div>
  <div class="thin-divider"></div>

  <div class="section field-row">
    <span class="label">7. Incident Type:</span>
    <span class="te">${escape(firData.incident_type)}</span>
  </div>
  <div class="thin-divider"></div>

  <div class="section">
    <div class="section-label">8. Details of Known / Suspected Accused:</div>
    <div class="indent te">${escape(firData.suspect || 'Unknown / Not specified')}</div>
  </div>
  <div class="thin-divider"></div>

  <div class="section">
    <div class="section-label">9. Details of Witnesses:</div>
    <div class="indent te">${escape(firData.witness || 'None specified')}</div>
  </div>
  <div class="thin-divider"></div>

  <div class="section">
    <div class="section-label">12. F.I.R. Contents / Description:</div>
    <div class="indent te" style="margin-top:6px; line-height:1.9;">
      ${escape(firData.description || 'No specific details provided.')}
    </div>
  </div>
  <div class="divider"></div>

  <div class="section field-row">
    <span class="label">13. Action Taken:</span>
    <span>Registered and investigation initiated via Central Portal.</span>
  </div>

  <div class="footer-row">
    <div class="sign-block"><div class="sign-line">Signature / Thumb Impression of Complainant</div></div>
    <div class="sign-block"><div class="sign-line">Signature of Officer-in-charge, Police Station</div></div>
  </div>

  <script>
    // Wait for Noto Sans Telugu to load, then print
    document.fonts.ready.then(() => setTimeout(() => window.print(), 600));
  </script>
</body>
</html>`;

    const win = window.open('', '_blank');
    win.document.write(printContent);
    win.document.close();
  };

  return (
    <div className="success-screen">
      <div className="app-header" style={{ width: '100%', justifyContent: 'center', background: 'transparent' }}>
        <span className="app-title" style={{ textAlign: 'center' }}>CIVIC GUARDIAN</span>
      </div>

      <div className="success-icon">
        <Check size={40} strokeWidth={3} />
      </div>

      <h1 className="success-title">{t('successTitle')}</h1>
      <p className="success-desc">
        {t('successDesc')}
      </p>

      <div className="id-card">
        <div className="id-label">DIGITAL REFERENCE TOKEN</div>
        <div className="id-value">{firId}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="status-dot" style={{ backgroundColor: 'var(--accent-color)' }}></div>
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>Cryptographically Signed</span>
        </div>
      </div>

      <div className="legal-status-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <svg style={{ width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
          </svg>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1 }}>LEGAL STATUS</span>
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>ACTIVE</div>
      </div>

      <div className="card-white" style={{ width: '100%', marginBottom: '24px', textAlign: 'left', padding: '20px' }}>
        <h3 style={{ fontSize: '15px', color: 'var(--primary-color)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', fontWeight: 700 }}>Submitted Details Summary</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', maxHeight: '250px', overflowY: 'auto', paddingRight: '4px' }}>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Complainant</div> <div style={{ fontWeight: 500 }}>{firData.name || 'N/A'} (C/o {firData.father_name || 'N/A'})</div></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Contact Info</div> <div style={{ fontWeight: 500 }}>{firData.mobile || 'N/A'}<br/>{firData.address || 'N/A'}</div></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Incident Type</div> <div style={{ fontWeight: 500 }}>{firData.incident_type || 'N/A'}</div></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Date & Time</div> <div style={{ fontWeight: 500 }}>{firData.date_time || 'N/A'}</div></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Location</div> <div style={{ fontWeight: 500 }}>{firData.location?.split('|')[0] || 'N/A'}</div></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Description</div> <div style={{ fontWeight: 500, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{firData.description || 'N/A'}</div></div>
          <div><div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '2px', textTransform: 'uppercase' }}>Suspects & Witnesses</div> <div style={{ fontWeight: 500, color: 'var(--text-secondary)', lineHeight: 1.4 }}>Suspect: {firData.suspect || 'N/A'}<br/>Witness: {firData.witness || 'N/A'}</div></div>
        </div>
      </div>

      <button className="btn-primary" onClick={generatePDF} style={{ marginTop: 16, background: '#1e293b' }}>
        <Download size={18} /> {t('download')}
      </button>

      <div className="action-row">
        <button className="btn-outline" onClick={() => alert('Share functionality would open native share dialog.')}>
          <Share2 size={18} /> Share
        </button>
        <button className="btn-outline" onClick={() => navigate('/')}>
          <Home size={18} /> {t('home')}
        </button>
      </div>

      <p className="bottom-note" style={{ marginTop: 'auto' }}>
        {t('bottomNote')}
      </p>
    </div>
  );
}
