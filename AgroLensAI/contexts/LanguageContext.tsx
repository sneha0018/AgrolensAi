import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type Language = 'en' | 'hi' | 'mr' | 'te' | 'kn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'app.name': 'AgroLens',
    'app.subtitle': 'AI Platform',
    'menu': 'Menu',
    'nav.dashboard': 'Dashboard',
    'nav.community_hub': 'Community Hub',
    'nav.expert_consultation': 'Expert Consult',
    'nav.scan': 'Disease Scanner',
    'nav.soil': 'Soil Analysis',
    'nav.gis_mapper': 'Field GIS Map',
    'nav.earth_3d': '3D Agri Earth',
    'nav.spray_window': 'Spray Guard',
    'nav.harvest_clock': 'Harvest Clock',
    'nav.stubble': 'Stubble Command',
    'nav.claim_kit': 'Claim Pack',
    'nav.msp_gap': 'MSP Gap Radar',
    'nav.sell_store': 'Sell vs Store',
    'nav.kcc_pack': 'KCC Pack',
    'nav.power_slot': 'Agri Power Slot',
    'nav.growth_simulator': 'Growth Simulator',
    'nav.gov_schemes': 'Govt Schemes',
    'nav.agro_radar': 'Agro Radar',
    'nav.irrigation': 'Irrigation Engine',
    'nav.iot_drone': 'IoT & Drones',
    'nav.yield': 'Yield Forecast',
    'nav.market': 'Market Prices',
    'nav.costs': 'Cost Calculator',
    'nav.help': 'Help & Support',
    'offline.banner': 'You are offline. Some features may be limited.',
    'voice.title': 'Voice Assistant',
    'voice.desc': 'Speak to get instant farming advice in your language.',
    'voice.unavailable': 'Unavailable offline',
    'voice.activate': 'Start Speaking',
  },
  hi: {
    'app.name': 'एग्रोलेंस',
    'app.subtitle': 'AI प्लेटफ़ॉर्म',
    'menu': 'मेन्यू',
    'nav.dashboard': 'डैशबोर्ड',
    'nav.community_hub': 'समुदाय केंद्र',
    'nav.expert_consultation': 'विशेषज्ञ परामर्श',
    'nav.scan': 'रोग स्कैनर',
    'nav.soil': 'मिट्टी विश्लेषण',
    'nav.gis_mapper': 'फ़ील्ड GIS मानचित्र',
    'nav.earth_3d': '3D कृषि पृथ्वी',
    'nav.spray_window': 'स्प्रे गार्ड',
    'nav.harvest_clock': 'कटाई घड़ी',
    'nav.stubble': 'पराली कमांड',
    'nav.claim_kit': 'दावा पैक',
    'nav.msp_gap': 'MSP गैप रडार',
    'nav.sell_store': 'बेचें या रखें',
    'nav.kcc_pack': 'KCC पैक',
    'nav.power_slot': 'कृषि बिजली स्लॉट',
    'nav.growth_simulator': 'विकास सिम्युलेटर',
    'nav.gov_schemes': 'सरकारी योजनाएं',
    'nav.agro_radar': 'कृषि रडार',
    'nav.irrigation': 'सिंचाई इंजन',
    'nav.iot_drone': 'IoT और ड्रोन',
    'nav.yield': 'उपज पूर्वानुमान',
    'nav.market': 'बाज़ार भाव',
    'nav.costs': 'लागत कैलकुलेटर',
    'nav.help': 'सहायता',
    'offline.banner': 'आप ऑफ़लाइन हैं। कुछ सुविधाएं सीमित हो सकती हैं।',
    'voice.title': 'वॉइस असिस्टेंट',
    'voice.desc': 'अपनी भाषा में तुरंत खेती सलाह पाने के लिए बोलें।',
    'voice.unavailable': 'ऑफ़लाइन उपलब्ध नहीं',
    'voice.activate': 'बोलना शुरू करें',
  },
  mr: {
    'app.name': 'अॅग्रोलेन्स',
    'app.subtitle': 'AI प्लॅटफॉर्म',
    'menu': 'मेनू',
    'nav.dashboard': 'डॅशबोर्ड',
    'nav.community_hub': 'समुदाय केंद्र',
    'nav.expert_consultation': 'तज्ञ सल्ला',
    'nav.scan': 'रोग स्कॅनर',
    'nav.soil': 'माती विश्लेषण',
    'nav.gis_mapper': 'फील्ड GIS नकाशा',
    'nav.earth_3d': '3D कृषी पृथ्वी',
    'nav.spray_window': 'स्प्रे गार्ड',
    'nav.harvest_clock': 'कापणी घड्याळ',
    'nav.stubble': 'पराली कमांड',
    'nav.claim_kit': 'दावा पॅक',
    'nav.msp_gap': 'MSP गॅप रडार',
    'nav.sell_store': 'विका किंवा साठवा',
    'nav.kcc_pack': 'KCC पॅक',
    'nav.power_slot': 'कृषी वीज स्लॉट',
    'nav.growth_simulator': 'वाढ सिम्युलेटर',
    'nav.gov_schemes': 'सरकारी योजना',
    'nav.agro_radar': 'कृषी रडार',
    'nav.irrigation': 'सिंचन इंजिन',
    'nav.iot_drone': 'IoT आणि ड्रोन',
    'nav.yield': 'उत्पादन अंदाज',
    'nav.market': 'बाजारभाव',
    'nav.costs': 'खर्च कॅल्क्युलेटर',
    'nav.help': 'मदत',
    'offline.banner': 'तुम्ही ऑफलाइन आहात. काही वैशिष्ट्ये मर्यादित असू शकतात.',
    'voice.title': 'व्हॉइस असिस्टंट',
    'voice.desc': 'तुमच्या भाषेत शेती सल्ला मिळवण्यासाठी बोला.',
    'voice.unavailable': 'ऑफलाइन अनुपलब्ध',
    'voice.activate': 'बोलणे सुरू करा',
  },
  te: {
    'app.name': 'అగ్రోలెన్స్',
    'app.subtitle': 'AI ప్లాట్‌ఫారమ్',
    'menu': 'మెనూ',
    'nav.dashboard': 'డాష్‌బోర్డ్',
    'nav.community_hub': 'సమాజ కేంద్రం',
    'nav.expert_consultation': 'నిపుణుల సలహా',
    'nav.scan': 'రోగ స్కానర్',
    'nav.soil': 'నేల విశ్లేషణ',
    'nav.gis_mapper': 'ఫీల్డ్ GIS మ్యాప్',
    'nav.earth_3d': '3D వ్యవసాయ భూమి',
    'nav.spray_window': 'స్ప్రే గార్డ్',
    'nav.harvest_clock': 'పంట గడియారం',
    'nav.stubble': 'కొయ్య ఆదేశం',
    'nav.claim_kit': 'క్లెయిమ్ ప్యాక్',
    'nav.msp_gap': 'MSP గ్యాప్ రాడార్',
    'nav.sell_store': 'అమ్ము లేదా నిల్వ',
    'nav.kcc_pack': 'KCC ప్యాక్',
    'nav.power_slot': 'వ్యవసాయ విద్యుత్ స్లాట్',
    'nav.growth_simulator': 'పెరుగుదల సిమ్యులేటర్',
    'nav.gov_schemes': 'ప్రభుత్వ పథకాలు',
    'nav.agro_radar': 'వ్యవసాయ రాడార్',
    'nav.irrigation': 'నీటిపారుదల ఇంజిన్',
    'nav.iot_drone': 'IoT & డ్రోన్లు',
    'nav.yield': 'దిగుబడి అంచనా',
    'nav.market': 'మార్కెట్ ధరలు',
    'nav.costs': 'ఖర్చు కాలిక్యులేటర్',
    'nav.help': 'సహాయం',
    'offline.banner': 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. కొన్ని ఫీచర్లు పరిమితం కావచ్చు.',
    'voice.title': 'వాయిస్ అసిస్టెంట్',
    'voice.desc': 'మీ భాషలో తక్షణ వ్యవసాయ సలహా పొందడానికి మాట్లాడండి.',
    'voice.unavailable': 'ఆఫ్‌లైన్ అందుబాటులో లేదు',
    'voice.activate': 'మాట్లాడటం ప్రారంభించండి',
  },
  kn: {
    'app.name': 'ಅಗ್ರೋಲೆನ್ಸ್',
    'app.subtitle': 'AI ಪ್ಲಾಟ್‌ಫಾರ್ಮ್',
    'menu': 'ಮೆನು',
    'nav.dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'nav.community_hub': 'ಸಮುದಾಯ ಕೇಂದ್ರ',
    'nav.expert_consultation': 'ತಜ್ಞರ ಸಲಹೆ',
    'nav.scan': 'ರೋಗ ಸ್ಕ್ಯಾನರ್',
    'nav.soil': 'ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ',
    'nav.gis_mapper': 'ಕ್ಷೇತ್ರ GIS ನಕ್ಷೆ',
    'nav.earth_3d': '3D ಕೃಷಿ ಭೂಮಿ',
    'nav.spray_window': 'ಸ್ಪ್ರೇ ಗಾರ್ಡ್',
    'nav.harvest_clock': 'ಕೊಯ್ಲು ಗಡಿಯಾರ',
    'nav.stubble': 'ದಂಟು ಕಮಾಂಡ್',
    'nav.claim_kit': 'ಕ್ಲೇಮ್ ಪ್ಯಾಕ್',
    'nav.msp_gap': 'MSP ಗ್ಯಾಪ್ ರಾಡಾರ್',
    'nav.sell_store': 'ಮಾರು ಅಥವಾ ಇರಿಸು',
    'nav.kcc_pack': 'KCC ಪ್ಯಾಕ್',
    'nav.power_slot': 'ಕೃಷಿ ವಿದ್ಯುತ್ ಸ್ಲಾಟ್',
    'nav.growth_simulator': 'ಬೆಳವಣಿಗೆ ಸಿಮ್ಯುಲೇಟರ್',
    'nav.gov_schemes': 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    'nav.agro_radar': 'ಕೃಷಿ ರಾಡಾರ್',
    'nav.irrigation': 'ನೀರಾವರಿ ಎಂಜಿನ್',
    'nav.iot_drone': 'IoT & ಡ್ರೋನ್‌ಗಳು',
    'nav.yield': 'ಇಳುವರಿ ಮುನ್ಸೂಚನೆ',
    'nav.market': 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    'nav.costs': 'ವೆಚ್ಚ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    'nav.help': 'ಸಹಾಯ',
    'offline.banner': 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಕೆಲವು ವೈಶಿಷ್ಟ್ಯಗಳು ಸೀಮಿತವಾಗಿರಬಹುದು.',
    'voice.title': 'ವಾಯ್ಸ್ ಅಸಿಸ್ಟೆಂಟ್',
    'voice.desc': 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ತಕ್ಷಣ ಕೃಷಿ ಸಲಹೆ ಪಡೆಯಲು ಮಾತನಾಡಿ.',
    'voice.unavailable': 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ',
    'voice.activate': 'ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('agrolens_language');
    const allowed: Language[] = ['en', 'hi', 'mr', 'te', 'kn'];
    return allowed.includes(saved as Language) ? (saved as Language) : 'en';
  });

  const handleSetLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('agrolens_language', lang);
  }, []);

  const t = useCallback((key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
