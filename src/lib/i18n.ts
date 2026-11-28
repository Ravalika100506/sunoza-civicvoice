export type LangCode = 'te' | 'hi' | 'en';

export interface LangOption {
  code: LangCode;
  label: string;        // native name shown on the chip
  sublabel: string;     // english hint
  bcp47: string;        // speech recognition locale
  flag: string;         // short tag for UI
}

export const LANGUAGES: LangOption[] = [
  { code: 'te', label: 'తెలుగు', sublabel: 'Telugu', bcp47: 'te-IN', flag: 'TE' },
  { code: 'hi', label: 'हिन्दी', sublabel: 'Hindi', bcp47: 'hi-IN', flag: 'HI' },
  { code: 'en', label: 'English', sublabel: 'English', bcp47: 'en-IN', flag: 'EN' },
];

// Strings keyed by language code. Every screen reads from here so the whole
// app flips language instantly when the user changes their selection.
export const STRINGS = {
  appName: { te: 'సునోజా', hi: 'सुनोज़ा', en: 'Sunoza' },
  tagline: {
    te: 'మీ పరిసర సమస్యలను మాట్లాడండి, మేము వింటాము',
    hi: 'अपनी पड़ोस की समस्याएँ बोलिए, हम सुनते हैं',
    en: 'Speak about your neighbourhood, we listen',
  },

  // Welcome
  welcomeIntro: {
    te: 'మీ వీధి సమస్యలను ఫిర్యాదు చేయడానికి సులభమైన మార్గం. కేవలం మాట్లాడండి — టైప్ చేయాల్సిన అవసరం లేదు.',
    hi: 'अपनी मोहल्ले की समस्याएँ दर्ज करने का आसान तरीका। बस बोलिए — टाइप करने की ज़रूरत नहीं।',
    en: 'The easy way to report problems in your neighbourhood. Just speak — no typing needed.',
  },
  chooseLanguage: {
    te: 'మీ భాషను ఎంచుకోండి',
    hi: 'अपनी भाषा चुनिए',
    en: 'Choose your language',
  },
  start: {
    te: 'ప్రారంభించండి',
    hi: 'शुरू करें',
    en: 'Get started',
  },
  micPrompt: {
    te: 'మీ సమస్య గురించి మాట్లాడండి',
    hi: 'अपनी समस्या के बारे में बोलिए',
    en: 'Speak about your problem',
  },
  tapToSpeak: {
    te: 'మాట్లాడడానికి మైక్‌ను తాకండి',
    hi: 'बोलने के लिए माइक छूएँ',
    en: 'Tap the mic to speak',
  },
  listening: {
    te: 'వింటోం…',
    hi: 'सुन रहा हूँ…',
    en: 'Listening…',
  },

  // Voice screen
  youSaid: { te: 'మీరు చెప్పారు', hi: 'आपने कहा', en: 'You said' },
  confirmOrEdit: {
    te: 'సరైందో కాదో చూసి సరిచేయండి',
    hi: 'जाँच कर ठीक करें',
    en: 'Check and edit if needed',
  },
  confirm: { te: 'సరే, ముందుకు', hi: 'सही है, आगे बढ़ें', en: 'Yes, continue' },
  retry: { te: 'మళ్లీ చెప్పండి', hi: 'फिर बोलें', en: 'Speak again' },
  typeInstead: { te: 'టైప్ చేయండి', hi: 'टाइप करें', en: 'Type instead' },
  typeHere: { te: 'ఇక్కడ టైప్ చేయండి', hi: 'यहाँ टाइप करें', en: 'Type here' },
  save: { te: 'సేవ్ చేయి', hi: 'सहेजें', en: 'Save' },
  cancel: { te: 'రద్దు', hi: 'रद्द करें', en: 'Cancel' },
  notClear: {
    te: 'క్షమించండి, స్పష్టంగా అర్థం కాలేదు. దయచేసి మళ్లీ చెప్పండి.',
    hi: 'क्षमा करें, साफ़ सुनाई नहीं दिया। कृपया फिर से बोलें।',
    en: "Sorry, that wasn't clear. Please say it again.",
  },
  emptyTranscript: {
    te: 'ఏమీ వినబడలేదు. దయచేసి మళ్లీ మాట్లాడండి లేదా టైప్ చేయండి.',
    hi: 'कुछ सुनाई नहीं दिया। कृपया फिर बोलें या टाइप करें।',
    en: 'Nothing was heard. Please speak again or type.',
  },
  errNotSupported: {
    te: 'ఈ బ్రౌజర్‌లో వాయిస్ రికగ్నిషన్ లేదు. దయచేసి టైప్ చేయండి లేదా క్రోమ్ వాడండి.',
    hi: 'इस ब्राउज़र में वॉइस रिकग्निशन नहीं है। कृपया टाइप करें या क्रोम इस्तेमाल करें।',
    en: 'Voice recognition is not available in this browser. Please type, or use Chrome.',
  },
  errPermission: {
    te: 'మైక్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్‌లలో మైక్‌కు అనుమతి ఇవ్వండి.',
    hi: 'माइक अनुमति अस्वीकृत। ब्राउज़र सेटिंग में माइक की अनुमति दें।',
    en: 'Microphone permission was denied. Please allow mic access in your browser settings.',
  },
  errNoSpeech: {
    te: 'ఏమీ వినబడలేదు. దయచేసి మళ్లీ మాట్లాడండి.',
    hi: 'कुछ सुनाई नहीं दिया। कृपया फिर से बोलें।',
    en: 'No speech was detected. Please try speaking again.',
  },
  errAudio: {
    te: 'మైక్ పనిచేయడం లేదు. దయచేసి మైక్ కనెక్షన్ చెక్ చేయండి.',
    hi: 'माइक काम नहीं कर रहा। कृपया माइक कनेक्शन जाँचें।',
    en: 'Microphone is not working. Please check your mic connection.',
  },
  errNetwork: {
    te: 'నెట్‌వర్క్ సమస్య వల్ల రికగ్నిషన్ విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    hi: 'नेटवर्क समस्या के कारण रिकग्निशन विफल। कृपया फिर प्रयास करें।',
    en: 'Recognition failed due to a network problem. Please try again.',
  },
  errStartFailed: {
    te: 'వాయిస్ ప్రారంభించడం విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    hi: 'वॉइस शुरू करना विफल। कृपया फिर प्रयास करें।',
    en: 'Could not start voice. Please try again.',
  },
  errUnknown: {
    te: 'ఏదో తప్పు జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    hi: 'कुछ गलत हुआ। कृपया फिर प्रयास करें।',
    en: 'Something went wrong. Please try again.',
  },
  grantMic: {
    te: 'మైక్ అనుమతి అవసరం',
    hi: 'माइक अनुमति चाहिए',
    en: 'Microphone permission needed',
  },
  tapMicTip: {
    te: 'మైక్ బటన్‌ను తాకి మాట్లాడండి. ఆపడానికి మళ్లీ తాకండి.',
    hi: 'माइक बटन छूकर बोलें। रोकने के लिए फिर छूएँ।',
    en: 'Tap the mic button to speak. Tap again to stop.',
  },
  stopListening: {
    te: 'ఆపడానికి తాకండి',
    hi: 'रोकने के लिए छूएँ',
    en: 'Tap to stop',
  },

  // Follow-ups
  followUpIntro: {
    te: 'కొన్ని వివరాలు అడుగుతున్నాం',
    hi: 'कुछ विवरण पूछ रहे हैं',
    en: 'A few quick questions',
  },
  answerByVoiceOrType: {
    te: 'మాట్లాడండి లేదా టైప్ చేయండి',
    hi: 'बोलें या टाइप करें',
    en: 'Speak or type your answer',
  },
  next: { te: 'తదుపరి', hi: 'अगला', en: 'Next' },
  prev: { te: 'వెనుక ప్రశ్న', hi: 'पिछला प्रश्न', en: 'Previous' },
  skip: { te: 'దాటవేయి', hi: 'छोड़ें', en: 'Skip' },
  finish: { te: 'పూర్తి చేయి', hi: 'पूरा करें', en: 'Finish' },

  // Summary
  summaryTitle: { te: 'మీ ఫిర్యాదు సారాంశం', hi: 'आपकी शिकायत सारांश', en: 'Your complaint summary' },
  issue: { te: 'సమస్య', hi: 'समस्या', en: 'Issue' },
  location: { te: 'ప్రదేశం', hi: 'स्थान', en: 'Location' },
  duration: { te: 'ఎంతకాలం', hi: 'कितने समय से', en: 'Duration' },
  scope: { te: 'పరిధి', hi: 'क्षेत्र', en: 'Scope' },
  notProvided: { te: 'ఇవ్వలేదు', hi: 'नहीं बताया', en: 'Not provided' },
  complaintDraft: { te: 'ఫిర్యాదు డ్రాఫ్ట్', hi: 'शिकायत ड्राफ्ट', en: 'Complaint draft' },
  edit: { te: 'సవరించండి', hi: 'संपादित करें', en: 'Edit' },
  copy: { te: 'కాపీ చేయి', hi: 'कॉपी करें', en: 'Copy' },
  copied: { te: 'కాపీ అయింది!', hi: 'कॉपी हो गया!', en: 'Copied!' },
  nextStep: { te: 'సూచించబడిన తదుపరి దశ', hi: 'सुझाया अगला कदम', en: 'Suggested next step' },
  checklist: { te: 'ఉపయోగకరమైన వివరాలు & ఆధారాలు', hi: 'उपयोगी विवरण और साक्ष्य', en: 'Useful details & evidence' },
  authorityNote: {
    te: 'స్థానిక అధికార సంస్థ సమాచారం అందుబాటులో ఉన్నప్పుడు మాత్రమే చూపబడుతుంది. ఇది అధికారిక ఫిర్యాదు దాఖలు కాదు.',
    hi: 'स्थानीय अधिकारी की जानकारी तभी दिखाई जाती है जब वह उपलब्ध हो। यह आधिकारिक शिकायत दर्ज नहीं है।',
    en: 'Local authority info is shown only when available. This is not an official submission.',
  },
  startNew: { te: 'కొత్త ఫిర్యాదు', hi: 'नई शिकायत', en: 'New complaint' },
  savedTitle: { te: 'ఫిర్యాదు సేవ్ అయింది', hi: 'शिकायत सहेजी गई', en: 'Complaint saved' },
  saving: { te: 'సేవ్ అవుతోంది…', hi: 'सहेज रहे हैं…', en: 'Saving…' },
  saveFailed: {
    te: 'సేవ్ చేయడం విఫలమైంది. మీరు డ్రాఫ్ట్‌ను కాపీ చేసుకోవచ్చు.',
    hi: 'सहेजना विफल। आप ड्राफ्ट कॉपी कर सकते हैं।',
    en: 'Saving failed. You can still copy the draft.',
  },

  // Misc
  back: { te: 'వెనుకకు', hi: 'वापस', en: 'Back' },
  changeLanguage: { te: 'భాష మార్చండి', hi: 'भाषा बदलें', en: 'Change language' },
  poweredBy: { te: 'సివిక్ వాయిస్ — సునోజా', hi: 'सिविक वॉइस — सुनोज़ा', en: 'CivicVoice — Sunoza' },
} as const;

export type StringKey = keyof typeof STRINGS;

export function t(key: StringKey, lang: LangCode): string {
  return STRINGS[key][lang];
}
