import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Mic, Square, Play, ArrowLeft, Send, ShieldCheck, User, MapPin, Volume2 } from 'lucide-react';

export default function ChatScreen({ firData, setFirData }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const lipSyncIntervalRef = useRef(null);
  // bar heights for equalizer (5 bars), updated during lip sync
  const [barHeights, setBarHeights] = useState([20, 20, 20, 20, 20]);

  const questions = [
    { id: 'name',          text: t('q_name') },
    { id: 'father_name',   text: t('q_father_name') },
    { id: 'mobile',        text: t('q_mobile') },
    { id: 'address',       text: t('q_address') },
    { id: 'incident_type', text: t('q_type') },
    { id: 'date_time',     text: t('q_date') },
    { id: 'location',      text: t('q_location') },
    { id: 'description',   text: t('q_desc') },
    { id: 'suspect',       text: t('q_suspect') },
    { id: 'witness',       text: t('q_witness') },
    { id: 'done',          text: t('q_out') }
  ];

  const [currentStep, setCurrentStep]   = useState(0);
  const [messages, setMessages]         = useState([{ sender: 'bot', text: questions[0].text }]);
  const [inputText, setInputText]       = useState('');
  const [isRecording, setIsRecording]   = useState(false);
  const [isTyping, setIsTyping]         = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [mouthState, setMouthState]     = useState('closed');

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  /* ─── Lip-sync: Mouth Overlay Animation ───────────────── */
  const startLipSync = () => {
    const states = ['closed', 'open', 'wide', 'open', 'closed', 'open'];
    let idx = 0;
    lipSyncIntervalRef.current = setInterval(() => {
      setMouthState(states[idx % states.length]);
      idx++;
    }, 150);
  };

  const stopLipSync = () => {
    if (lipSyncIntervalRef.current) {
      clearInterval(lipSyncIntervalRef.current);
      lipSyncIntervalRef.current = null;
    }
    setMouthState('closed');
  };

  /* ─── Telugu TTS ──────────────────────────────────────── */
  const speakWithSpeechSynthesis = (text, onDone) => {
    const doSpeak = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang    = 'te-IN';
      utterance.volume  = 1;
      utterance.rate    = 0.9;
      utterance.pitch   = 1;

      // Pick a Telugu voice if the browser has one
      const voices     = window.speechSynthesis.getVoices();
      const teVoice    = voices.find(v => v.lang === 'te-IN' || v.lang.startsWith('te'));
      if (teVoice) utterance.voice = teVoice;

      utterance.onend  = () => { stopLipSync(); setIsAiSpeaking(false); if (onDone) onDone(); };
      utterance.onerror = () => { stopLipSync(); setIsAiSpeaking(false); if (onDone) onDone(); };

      window.speechSynthesis.speak(utterance);
    };

    // Chrome loads voices asynchronously; wait if empty so we don't fall back to English
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        doSpeak();
        window.speechSynthesis.onvoiceschanged = null; // Unbind
      };
      // Timeout just in case onvoiceschanged never fires
      setTimeout(doSpeak, 1000);
    } else {
      doSpeak();
    }
  };

  const speakText = (text, onEndCallback) => {
    if (window.currentAudio) {
      window.currentAudio.pause();
      window.currentAudio.src = '';
      window.currentAudio = null;
    }
    window.speechSynthesis.cancel();

    const cleanText = text.replace(/^\d+\.\s*/, '').trim();
    if (!cleanText) { if (onEndCallback) onEndCallback(); return; }

    setIsAiSpeaking(true);
    startLipSync();

    // Proxy the Google TTS URL to bypass any network/referer/CORS blocks
    const gttsUrl = `https://translate.googleapis.com/translate_tts?client=tw-ob&ie=UTF-8&tl=te&q=${encodeURIComponent(cleanText)}`;
    const proxiedUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(gttsUrl)}`;

    const audio = new Audio(proxiedUrl);
    audio.volume = 1.0;
    window.currentAudio = audio;

    const onDone = () => {
      stopLipSync();
      setIsAiSpeaking(false);
      window.currentAudio = null;
      if (onEndCallback) onEndCallback();
    };

    audio.onended = onDone;
    audio.onerror = () => {
      window.currentAudio = null;
      speakWithSpeechSynthesis(cleanText, onEndCallback);
    };

    audio.play().catch((err) => {
      // Autoplay policy blocked it (common on first load). Fallback to native speech.
      window.currentAudio = null;
      console.warn("Audio play blocked, falling back to SpeechSynthesis", err);
      speakWithSpeechSynthesis(cleanText, onEndCallback);
    });
  };

  /* ─── Init ────────────────────────────────────────────── */
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    const timer = setTimeout(() => {
      speakText(questions[0].text, () => {
        if (recognitionRef.current) {
          setIsRecording(true);
          try { recognitionRef.current.start(); } catch (e) { console.log('Auto-start blocked', e); }
        }
      });
    }, 500);
    return () => { clearTimeout(timer); stopLipSync(); };
  }, []);

  const replayCurrentQuestion = () => {
    const lastBot = messages.filter(m => m.sender === 'bot').pop();
    if (lastBot) speakText(lastBot.text);
  };

  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  useEffect(() => {
    if (!isRecording && inputText.trim() !== '') handleSend();
  }, [isRecording]);

  /* ─── Speech recognition ──────────────────────────────── */
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SR();
      recognitionRef.current.continuous     = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang           = 'te-IN';

      recognitionRef.current.onresult = (event) => {
        let interim = '', final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) final   += event.results[i][0].transcript;
          else                          interim  += event.results[i][0].transcript;
        }
        setInputText(final || interim);
      };
      recognitionRef.current.onerror = () => setIsRecording(false);
      recognitionRef.current.onend   = () => setIsRecording(false);
    }
  }, [language]);

  /* ─── Message processing ──────────────────────────────── */
  const handleSend = async () => { if (!inputText.trim()) return; processMessage(inputText); };

  const processMessage = async (text) => {
    const userMessage = text;
    setInputText('');

    if (isRecording) { setIsRecording(false); try { recognitionRef.current?.stop(); } catch (e) {} }

    setMessages(prev => [...prev, { sender: 'user', text: userMessage.split('|')[0] }]);

    const currentQ   = questions[currentStep];
    const newFirData = { ...firData };

    if (currentQ.id === 'incident_type') {
      // ✅ FIX: store the exact user answer — no AI modification
      newFirData.incident_type = userMessage;
    } else if (currentQ.id === 'location' && userMessage.toLowerCase().includes('gps')) {
      newFirData.location = 'Current GPS Location (Lat: 17.3850, Long: 78.4867)';
    } else if (currentQ.id !== 'done') {
      if (currentQ.id === 'description') newFirData.description = (newFirData.description || '') + userMessage;
      else newFirData[currentQ.id] = userMessage;
    }

    setFirData(newFirData);

    if (currentStep < questions.length - 1) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const nextPrompt = questions[currentStep + 1].text;
        setMessages(prev => [...prev, { sender: 'bot', text: nextPrompt }]);

        const isFinal = currentStep + 1 === questions.length - 1;
        speakText(nextPrompt, () => {
          if (!isFinal && recognitionRef.current) {
            setIsRecording(true);
            try { recognitionRef.current.start(); } catch (e) {}
          }
        });

        setCurrentStep(prev => prev + 1);
        if (isFinal) setTimeout(() => navigate('/review'), 2000);
      }, 1000);
    }
  };

  const toggleRecording = () => {
    if (!isRecording) {
      if (recognitionRef.current) {
        setInputText(''); setIsRecording(true); recognitionRef.current.start();
      } else {
        alert('Microphone & Speech recognition is not supported in this browser.');
      }
    } else {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
  };

  const handleGPS = () => {
    if ('geolocation' in navigator) {
      setIsTyping(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsTyping(false);
          const { latitude: lat, longitude: lon } = pos.coords;
          const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.02},${lat-0.02},${lon+0.02},${lat+0.02}&layer=mapnik&marker=${lat},${lon}`;
          processMessage(`Detected GPS: ${lat.toFixed(4)}, ${lon.toFixed(4)}|${mapUrl}`);
        },
        () => { setIsTyping(false); alert('Could not get GPS. Please type manually.'); }
      );
    } else {
      alert('Geolocation is not supported by your browser');
    }
  };

  /* ─── Render ──────────────────────────────────────────── */
  return (
    <div className="chat-screen">
      <div className="app-header">
        <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <span className="app-title">CIVIC GUARDIAN</span>
        <div className="profile-icon"><User size={18} /></div>
      </div>

      <div className="chat-history">

        {/* ── Police Avatar ── */}
        <div className="ai-avatar-container">
          {/* Soundwave ripple rings — visible when speaking */}
          {isAiSpeaking && (
            <div className="soundwave-container">
              <div className="soundwave-ring" />
              <div className="soundwave-ring" />
              <div className="soundwave-ring" />
            </div>
          )}

          {/* Avatar photo with mouth overlay */}
          <div className={`police-avatar-wrapper ${isAiSpeaking ? 'speaking' : 'idle'}`}>
            <img src="/police_ai.png" alt="Police AI Agent" className="ai-avatar" />
            
            {/* SVG Mouth Overlay - animated lip sync */}
            <div className={`lip-overlay lip-${mouthState}`}>
              <svg viewBox="0 0 60 20" xmlns="http://www.w3.org/2000/svg">
                {mouthState === 'closed' && (
                  <path d="M10 10 Q30 12 50 10" stroke="#8B1A1A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                )}
                {mouthState === 'open' && (
                  <>
                    <ellipse cx="30" cy="10" rx="18" ry="6" fill="#5a0000" />
                    <path d="M12 10 Q30 6 48 10" stroke="#8B1A1A" strokeWidth="2" fill="none" />
                    <path d="M12 10 Q30 16 48 10" stroke="#8B1A1A" strokeWidth="2" fill="none" />
                  </>
                )}
                {mouthState === 'wide' && (
                  <>
                    <ellipse cx="30" cy="10" rx="20" ry="9" fill="#5a0000" />
                    <path d="M10 10 Q30 4 50 10" stroke="#8B1A1A" strokeWidth="2" fill="none" />
                    <path d="M10 10 Q30 18 50 10" stroke="#8B1A1A" strokeWidth="2" fill="none" />
                    {/* Teeth */}
                    <rect x="16" y="6" width="28" height="5" rx="2" fill="white" opacity="0.85" />
                  </>
                )}
              </svg>
            </div>
          </div>

          {/* Speaking label */}
          {isAiSpeaking && (
            <div className="avatar-speaking-label">
              <span className="speak-dot" /><span className="speak-dot" /><span className="speak-dot" />
              మాట్లాడుతోంది...
            </div>
          )}
        </div>

        {currentStep <= 1 && (
          <div className="greeting-bubble">
            నమస్కారం! నేను మీ పోలీస్ AI అసిస్టెంట్‌ని. మీకు ఎలా సహాయం చేయగలను?
          </div>
        )}

        {messages.map((msg, index) => {
          const botMessages  = messages.filter(m => m.sender === 'bot');
          const isLatestBot  = msg.sender === 'bot' && msg === botMessages[botMessages.length - 1];
          return (
            <div key={index} className={msg.sender === 'bot' ? 'message-bot' : 'message-user'}>
              {msg.sender === 'bot' ? (
                <div className="bot-text" style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  fontSize: isLatestBot ? '21px' : '15px',
                  color: isLatestBot ? 'var(--primary-color)' : 'var(--text-secondary)'
                }}>
                  <span style={{ flex: 1 }}>{msg.text}</span>
                  <button
                    onClick={() => speakText(msg.text)}
                    style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: '4px', opacity: 0.6, display: 'flex', alignItems: 'center' }}
                    title="Play Audio"
                  >
                    <Volume2 size={isLatestBot ? 22 : 16} />
                  </button>
                </div>
              ) : msg.text}
            </div>
          );
        })}

        {isTyping && (
          <div className="typing-indicator">
            <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Controls ── */}
      <div className="voice-controls">
        <div className="mic-status">
          <ShieldCheck size={16} />
          {isRecording ? 'వింటోంది...' : 'అధికారిక వాంగ్మూలం రికార్డింగ్'}
        </div>

        <div className="mic-button-wrapper">
          {isRecording && <div className="mic-ripple" />}
          <button className={`mic-button ${isRecording ? 'recording' : ''}`} onClick={toggleRecording}>
            {isRecording ? <Square fill="white" size={24} /> : <Mic size={28} />}
          </button>
        </div>

        <div className="control-actions">
          <button className="icon-btn" onClick={replayCurrentQuestion}>
            <Play size={20} /> REPLAY
          </button>
          <button className="icon-btn stop" onClick={() => {
            if (window.currentAudio) { window.currentAudio.pause(); window.currentAudio = null; }
            window.speechSynthesis.cancel();
            stopLipSync();
            setIsAiSpeaking(false);
          }}>
            <Square size={20} /> STOP
          </button>
          <button className="icon-btn">
            <User size={20} /> TYPE INSTEAD
          </button>
        </div>

        <div className="input-container">
          <input
            type="text"
            className="text-input"
            placeholder="మీ సమాధానం టైప్ చేయండి..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            disabled={currentStep === questions.length - 1}
          />
          {questions[currentStep]?.id === 'location' && (
            <button className="send-btn" style={{ backgroundColor: '#0f766e', marginRight: 4 }} onClick={handleGPS} title="Use GPS">
              <MapPin size={18} />
            </button>
          )}
          <button className="send-btn" onClick={handleSend} disabled={currentStep === questions.length - 1}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
