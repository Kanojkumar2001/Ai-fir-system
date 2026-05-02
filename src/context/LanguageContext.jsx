import React, { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

export const fallbackData = {
  te: {
    welcomeTitle: "అధికారిక రిపోర్టింగ్‌కు స్వాగతం.",
    welcomeSubtitle: "మీ నివేదికను దాఖలు చేయడానికి మీ భాషను ఎంచుకోండి. మా డిజిటల్ అసిస్టెంట్ మీకు ప్రక్రియ ద్వారా సురక్షితంగా మార్గనిర్దేశం చేస్తారు.",
    proceed: "నివేదికకు కొనసాగండి ->",
    secure: "సురక్షిత ప్రభుత్వ పోర్టల్",
    chatTitle: "ఈ రోజు ఏమి జరిగిందో చెప్పండి.",
    reviewTitle: "మీ డ్రాఫ్ట్‌ను సమీక్షించండి",
    reviewSubtitle: "దయచేసి మీ వాంగ్మూలం నుండి తీసుకోబడిన సమాచారాన్ని ధృవీకరించండి. ఈ డ్రాఫ్ట్ మీ అధికారిక ప్రథమ సమాచార నివేదిక (FIR) ని రూపొందించడానికి ఉపయోగించబడుతుంది.",
    incidentDetails: "సంఘటన వివరాలు",
    incidentType: "సంఘటన రకం",
    dateTime: "తేదీ & సమయం",
    location: "స్థానం",
    description: "వివరణ",
    suspect: "అనుమానితుని వివరాలు",
    reportedItems: "నివేదించబడిన అంశాలు",
    submit: "నివేదికను సమర్పించండి",
    edit: "సవరించు",
    successTitle: "FIR విజయవంతంగా నమోదు చేయబడింది",
    successDesc: "మీ అధికారిక నివేదిక అధికారికంగా టైమ్‌స్టాంప్ చేయబడింది మరియు రాష్ట్ర డేటాబేస్‌లో సురక్షితంగా ఆర్కైవ్ చేయబడింది.",
    legalStatus: "చట్టపరమైన స్థితి\nక్రియాశీలం",
    download: "కాపీని డౌన్‌లోడ్ చేయండి",
    share: "భాగస్వామ్యం చేయండి",
    home: "హోమ్",
    bottomNote: "మీ నమోదిత సంప్రదింపు వివరాలకు SMS మరియు ఇమెయిల్ నిర్ధారణ పంపబడింది. స్థానిక అధికారి 24 పని గంటలలోపు సాక్ష్యాలను సమీక్షిస్తారు.",
    
    // New UI items
    personalDetails: "వ్యక్తిగత వివరాలు",
    fatherSpouse: "తండ్రి/భర్త పేరు",
    mobile: "మొబైల్ నంబర్",
    address: "చిరునామా",
    witness: "సాక్షి వివరాలు",
    suspectWitness: "అనుమానితుడు & సాక్షి",
    
    // AI Questions
    q_name: "1. మీ పూర్తి పేరు ఏమిటి?",
    q_father_name: "2. మీ తండ్రి లేదా భర్త పేరు ఏమిటి?",
    q_mobile: "3. మీ మొబైల్ నంబర్ ఏమిటి?",
    q_address: "4. మీ చిరునామా ఏమిటి?",
    q_type: "5. ఎలాంటి సంఘటన జరిగింది? (దొంగతనం, తప్పిపోయినది, సైబర్ మోసం మొదలైనవి)",
    q_date: "6. ఇది ఎప్పుడు జరిగింది?",
    q_location: "7. ఇది ఎక్కడ జరిగింది?",
    q_desc: "8. సంఘటనను స్పష్టంగా వివరించండి.",
    q_suspect: "9. ఏవైనా అనుమానిత వివరాలు ఉన్నాయా?",
    q_witness: "10. సాక్షి వివరాలు ఏమైనా ఉన్నాయా?",
    q_out: "సమాచారం అందించినందుకు ధన్యవాదాలు. నేను మీ ముసాయిదా నివేదికను సంకలనం చేసాను."
  }
};

export const LanguageProvider = ({ children }) => {
  // Telugu is the only supported language
  const [language, setLanguage] = useState('te');
  
  const t = (key) => {
    return fallbackData['te'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
