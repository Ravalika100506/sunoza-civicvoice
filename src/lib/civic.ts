import type { IssueType } from './supabase';
import type { LangCode } from './i18n';
import { t } from './i18n';

export type { IssueType };

// Keyword banks for each issue type. We match against lowercased text so that
// mixed-language phrases (e.g. "garbage collect కావటం లేదు") still classify.
// Each entry covers English, common Hindi (romanised + devanagari) and
// common Telugu (romanised + telugu script) words for the same concept.
const ISSUE_KEYWORDS: Record<IssueType, string[]> = {
  garbage: [
    'garbage', 'trash', 'rubbish', 'waste', 'dustbin', 'bin',
    'kooda', 'kuda', 'cheta', 'kachra', 'kachraa', 'कचरा', 'गारबेज',
    'చెత', 'కూడ', 'కూర్పు', 'safaai', 'safai', 'सफाई', 'స్వచ్ఛత',
    'collection', 'collect', 'lift', 'utthana', 'उठाना', 'ఎత్తు',
  ],
  water: [
    'water', 'paani', 'pani', 'पानी', 'पाणी', 'నీళ్లు', 'నీరు', 'jal',
    'जल', 'tap', 'naala', 'nala', 'supply', 'tanker', 'pressure',
    'supply ledu', 'paani nahi', 'water nahi', 'నీళ్లు లేవు', 'पानी नहीं',
  ],
  roads: [
    'road', 'road damage', 'pothole', 'potholes', 'rasta', 'रास्ता', 'sadak',
    'सड़क', 'రోడ్', 'దారి', 'bhanja', 'gaddha', 'गड्ढा', 'bump', 'crack',
    'tar', 'గొయ్యి', 'పగులు', 'broken road', 'damaged road',
  ],
  drainage: [
    'drainage', 'drain', 'gutter', 'naali', 'nali', 'नाली', 'కాలువ',
    'కాలువలు', 'sewer', 'sewage', 'overflow', 'ముసి', 'मैला',
    'blocked drain', 'naali block', 'కాలువ నిండి', 'flood', 'waterlogging',
  ],
  streetlight: [
    'streetlight', 'street light', 'street lamp', 'lamp', 'light',
    'bulb fused', 'light ledu', 'light nahi', 'స్ట్రీట్ లైట్', 'లైట్ లేదు',
    'स्ट्रीट लाइट', 'लाइट नहीं', 'bulb', 'బల్బ్', 'बल्ब', 'not working',
    'పని చేయడం లేదు', 'light off',
  ],
  other: [],
};

export interface IssueMatch {
  type: IssueType;
  confidence: number; // 0..1
}

export function classifyIssue(text: string): IssueMatch {
  const lower = text.toLowerCase();
  let best: IssueMatch = { type: 'other', confidence: 0 };

  for (const type of Object.keys(ISSUE_KEYWORDS) as IssueType[]) {
    if (type === 'other') continue;
    const keywords = ISSUE_KEYWORDS[type];
    let hits = 0;
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) hits += 1;
    }
    if (hits > 0) {
      // crude confidence: more hits = more sure, capped at 1
      const confidence = Math.min(1, hits / 2);
      if (confidence > best.confidence) {
        best = { type, confidence };
      }
    }
  }
  return best;
}

export interface FollowUpQuestion {
  key: 'duration' | 'locality' | 'landmark' | 'scope';
  question: Record<LangCode, string>;
  hint: Record<LangCode, string>;
  example: Record<LangCode, string>;
}

// Per-issue follow-up questions, asked one at a time.
export const FOLLOW_UPS: Record<IssueType, FollowUpQuestion[]> = {
  garbage: [
    {
      key: 'duration',
      question: {
        te: 'ఇది ఎన్ని రోజులుగా జరుగుతోంది?',
        hi: 'यह कितने दिनों से हो रहा है?',
        en: 'For how many days has this been happening?',
      },
      hint: {
        te: 'ఉదాహరణ: మూడు రోజులు',
        hi: 'उदाहरण: तीन दिन',
        en: 'Example: three days',
      },
      example: { te: 'మూడు రోజులు', hi: 'तीन दिन', en: 'three days' },
    },
    {
      key: 'locality',
      question: {
        te: 'ఏ ప్రాంతం ప్రభావితమైంది?',
        hi: 'कौन-सा इलाका प्रभावित है?',
        en: 'Which locality is affected?',
      },
      hint: {
        te: 'ఉదాహరణ: కోటి, హైదరాబాద్',
        hi: 'उदाहरण: लक्ष्मीनगर',
        en: 'Example: Kothi, Hyderabad',
      },
      example: { te: 'కోటి', hi: 'लक्ष्मीनगर', en: 'Kothi' },
    },
    {
      key: 'landmark',
      question: {
        te: 'దగ్గరలో ఉన్న ఖచ్చితమైన ల్యాండ్‌మార్క్ ఏమిటి?',
        hi: 'पास में सटीक लैंडमार्क क्या है?',
        en: 'What is the exact nearby landmark?',
      },
      hint: {
        te: 'ఉదాహరణ: ప్రభుత్వ పాఠశాల',
        hi: 'उदाहरण: सरकारी स्कूल',
        en: 'Example: government school',
      },
      example: { te: 'ప్రభుత్వ పాఠశాల', hi: 'सरकारी स्कूल', en: 'government school' },
    },
    {
      key: 'scope',
      question: {
        te: 'ఇది అంతా వీధా? లేక ఒక ప్రత్యేక ప్రదేశమా?',
        hi: 'पूरी गली है या कोई खास जगह?',
        en: 'Is it the whole street or a particular spot?',
      },
      hint: {
        te: 'ఉదాహరణ: అంతా వీధి',
        hi: 'उदाहरण: पूरी गली',
        en: 'Example: whole street',
      },
      example: { te: 'అంతా వీధి', hi: 'पूरी गली', en: 'whole street' },
    },
  ],
  water: [
    {
      key: 'duration',
      question: {
        te: 'సమస్య ఎప్పటి నుండి ఉంది?',
        hi: 'समस्या कब से है?',
        en: 'When did the problem start?',
      },
      hint: {
        te: 'ఉదాహరణ: రెండు రోజులుగా',
        hi: 'उदाहरण: दो दिन से',
        en: 'Example: since two days',
      },
      example: { te: 'రెండు రోజులుగా', hi: 'दो दिन से', en: 'since two days' },
    },
    {
      key: 'locality',
      question: {
        te: 'ఏ ప్రాంతంలో నీళ్లు లేవు?',
        hi: 'किस इलाके में पानी नहीं है?',
        en: 'Which locality has no water?',
      },
      hint: {
        te: 'ఉదాహరణ: ఎన్.జె. కాలనీ',
        hi: 'उदाहरण: रामनगर',
        en: 'Example: NJ Colony',
      },
      example: { te: 'ఎన్.జె. కాలనీ', hi: 'रामनगर', en: 'NJ Colony' },
    },
  ],
  roads: [
    {
      key: 'landmark',
      question: {
        te: 'దగ్గరలో ఉన్న ఖచ్చితమైన ల్యాండ్‌మార్క్ ఏమిటి?',
        hi: 'पास में सटीक लैंडमार्क क्या है?',
        en: 'What is the exact nearby landmark?',
      },
      hint: {
        te: 'ఉదాహరణ: ప్రభుత్వ పాఠశాల',
        hi: 'उदाहरण: सरकारी स्कूल',
        en: 'Example: government school',
      },
      example: { te: 'ప్రభుత్వ పాఠశాల', hi: 'सरकारी स्कूल', en: 'government school' },
    },
    {
      key: 'locality',
      question: {
        te: 'ఏ వీధి/ప్రాంతంలో రోడ్డు పాడైంది?',
        hi: 'किस गली/इलाके की सड़क टूटी है?',
        en: 'Which street/area has the damaged road?',
      },
      hint: {
        te: 'ఉదాహరణ: 2వ క్రాస్',
        hi: 'उदाहरण: 2 नंबर गली',
        en: 'Example: 2nd cross',
      },
      example: { te: '2వ క్రాస్', hi: '2 नंबर गली', en: '2nd cross' },
    },
  ],
  drainage: [
    {
      key: 'duration',
      question: {
        te: 'కాలువ ఎప్పటి నుండి నిండి/పొంగి ఉంది?',
        hi: 'नाली कब से भरी/ओवरफ़्लो है?',
        en: 'Since when is the drain overflowing?',
      },
      hint: {
        te: 'ఉదాహరణ: ఒక వారం',
        hi: 'उदाहरण: एक हफ़्ता',
        en: 'Example: one week',
      },
      example: { te: 'ఒక వారం', hi: 'एक हफ़्ता', en: 'one week' },
    },
    {
      key: 'locality',
      question: {
        te: 'ఏ ప్రాంతంలో కాలువ సమస్య ఉంది?',
        hi: 'किस इलाके में नाली की समस्या है?',
        en: 'Which locality has the drainage problem?',
      },
      hint: {
        te: 'ఉదాహరణ: బాపు నగర్',
        hi: 'उदाहरण: गांधी नगर',
        en: 'Example: Bapu Nagar',
      },
      example: { te: 'బాపు నగర్', hi: 'गांधी नगर', en: 'Bapu Nagar' },
    },
  ],
  streetlight: [
    {
      key: 'landmark',
      question: {
        te: 'స్ట్రీట్ లైట్ దగ్గర ల్యాండ్‌మార్క్ ఏమిటి?',
        hi: 'स्ट्रीट लाइट के पास लैंडमार्क क्या है?',
        en: 'What landmark is near the streetlight?',
      },
      hint: {
        te: 'ఉదాహరణ: బస్ స్టాప్',
        hi: 'उदाहरण: बस स्टॉप',
        en: 'Example: bus stop',
      },
      example: { te: 'బస్ స్టాప్', hi: 'बस स्टॉप', en: 'bus stop' },
    },
    {
      key: 'locality',
      question: {
        te: 'ఏ వీధిలో లైట్ పనిచేయడం లేదు?',
        hi: 'किस गली में लाइट नहीं जल रही?',
        en: 'Which street has the non-working light?',
      },
      hint: {
        te: 'ఉదాహరణ: 4వ లైన్',
        hi: 'उदाहरण: 4 नंबर लाइन',
        en: 'Example: 4th line',
      },
      example: { te: '4వ లైన్', hi: '4 नंबर लाइन', en: '4th line' },
    },
  ],
  // For "other" we ask a generic locality + landmark so the draft still works.
  other: [
    {
      key: 'locality',
      question: {
        te: 'సమస్య ఎక్కడ ఉంది?',
        hi: 'समस्या कहाँ है?',
        en: 'Where is the problem located?',
      },
      hint: {
        te: 'ఉదాహరణ: నగర్ కాలనీ',
        hi: 'उदाहरण: नगर कॉलोनी',
        en: 'Example: Nagar Colony',
      },
      example: { te: 'నగర్ కాలనీ', hi: 'नगर कॉलोनी', en: 'Nagar Colony' },
    },
    {
      key: 'landmark',
      question: {
        te: 'దగ్గరలో ఏమి ఉంది?',
        hi: 'पास में क्या है?',
        en: 'What is nearby?',
      },
      hint: {
        te: 'ఉదాహరణ: ఆసుపత్రి',
        hi: 'उदाहरण: अस्पताल',
        en: 'Example: hospital',
      },
      example: { te: 'ఆసుపత్రి', hi: 'अस्पताल', en: 'hospital' },
    },
  ],
};

export const ISSUE_LABELS: Record<IssueType, Record<LangCode, string>> = {
  garbage: {
    te: 'చెతా సేకరణ లేకపోవడం',
    hi: 'कचरा न उठना',
    en: 'Garbage not collected',
  },
  water: {
    te: 'నీటి సరఫరా సమస్య',
    hi: 'पानी आपूर्ति समस्या',
    en: 'Water supply issue',
  },
  roads: {
    te: 'రోడ్డు పాడైంది',
    hi: 'सड़क टूटी हुई',
    en: 'Damaged road',
  },
  drainage: {
    te: 'కాలువ / మురుగు సమస్య',
    hi: 'नाली / सीवर समस्या',
    en: 'Drainage problem',
  },
  streetlight: {
    te: 'స్ట్రీట్ లైట్ పనిచేయడం లేదు',
    hi: 'स्ट्रीट लाइट नहीं जल रही',
    en: 'Streetlight not working',
  },
  other: {
    te: 'ఇతర సమస్య',
    hi: 'अन्य समस्या',
    en: 'Other issue',
  },
};

export interface ChecklistItem {
  text: Record<LangCode, string>;
  done: boolean;
}

export function buildChecklist(type: IssueType, lang: LangCode): ChecklistItem[] {
  const base: ChecklistItem[] = [
    {
      text: {
        te: 'స్థలం ఫోటో తీయండి',
        hi: 'जगह की फ़ोटो लें',
        en: 'Take a photo of the spot',
      },
      done: false,
    },
    {
      text: {
        te: 'సమీప ల్యాండ్‌మార్క్ రాయండి',
        hi: 'पास का लैंडमार्क लिखें',
        en: 'Note the nearby landmark',
      },
      done: false,
    },
    {
      text: {
        te: 'ఎంతకాలంగా ఉందో రాయండి',
        hi: 'कितने दिन से है लिखें',
        en: 'Mention how long it has been',
      },
      done: false,
    },
  ];

  if (type === 'garbage' || type === 'drainage') {
    base.push({
      text: {
        te: 'ఎంత మంది ప్రభావితమయ్యారో రాయండి',
        hi: 'कितने लोग प्रभावित हैं लिखें',
        en: 'Note how many people are affected',
      },
      done: false,
    });
  }
  if (type === 'water') {
    base.push({
      text: {
        te: 'నీటి ట్యాంకర్ రిక్వెస్ట్ నంబర్ (ఉంటే)',
        hi: 'वाटर टैंकर रिक्वेस्ट नंबर (यदि हो)',
        en: 'Water tanker request number (if any)',
      },
      done: false,
    });
  }
  if (type === 'roads' || type === 'streetlight') {
    base.push({
      text: {
        te: 'ప్రమాదాలు జరిగాయా? చెప్పండి',
        hi: 'कोई हादसे हुए? बताएँ',
        en: 'Any accidents occurred? Mention',
      },
      done: false,
    });
  }
  return base;
}

export function buildSummary(
  type: IssueType,
  lang: LangCode,
  answers: Record<string, string>,
): string {
  const label = ISSUE_LABELS[type][lang];
  const loc = answers.locality?.trim();
  const landmark = answers.landmark?.trim();
  const duration = answers.duration?.trim();
  const scope = answers.scope?.trim();

  const parts: string[] = [label];

  if (loc) {
    if (lang === 'te') parts.push(`ప్రాంతం: ${loc}`);
    else if (lang === 'hi') parts.push(`इलाका: ${loc}`);
    else parts.push(`Locality: ${loc}`);
  }
  if (landmark) {
    if (lang === 'te') parts.push(`ల్యాండ్‌మార్క్: ${landmark}`);
    else if (lang === 'hi') parts.push(`लैंडमार्क: ${landmark}`);
    else parts.push(`Landmark: ${landmark}`);
  }
  if (duration) {
    if (lang === 'te') parts.push(`ఎంతకాలం: ${duration}`);
    else if (lang === 'hi') parts.push(`कितने समय से: ${duration}`);
    else parts.push(`Duration: ${duration}`);
  }
  if (scope) {
    if (lang === 'te') parts.push(`పరిధి: ${scope}`);
    else if (lang === 'hi') parts.push(`क्षेत्र: ${scope}`);
    else parts.push(`Scope: ${scope}`);
  }
  return parts.join(' • ');
}

export function buildDraft(
  type: IssueType,
  lang: LangCode,
  transcript: string,
  answers: Record<string, string>,
): string {
  const label = ISSUE_LABELS[type][lang];
  const loc = answers.locality?.trim() ?? '';
  const landmark = answers.landmark?.trim() ?? '';
  const duration = answers.duration?.trim() ?? '';
  const scope = answers.scope?.trim() ?? '';

  if (lang === 'te') {
    const lines: string[] = [];
    lines.push('విషయం: స్థానిక పౌర ఫిర్యాదు');
    lines.push(`సమస్య: ${label}`);
    if (loc) lines.push(`ప్రాంతం: ${loc}`);
    if (landmark) lines.push(`సమీప ల్యాండ్‌మార్క్: ${landmark}`);
    if (duration) lines.push(`ఎంతకాలంగా: ${duration}`);
    if (scope) lines.push(`పరిధి: ${scope}`);
    lines.push('');
    lines.push('వివరాలు:');
    lines.push(transcript.trim() || '(దయచేసి మీ సమస్యను ఇక్కడ రాయండి)');
    lines.push('');
    lines.push('దయచేసి ఈ సమస్యను త్వరగా పరిష్కరించగలరు. ధన్యవాదాలు.');
    return lines.join('\n');
  }

  if (lang === 'hi') {
    const lines: string[] = [];
    lines.push('विषय: स्थानीय नागरिक शिकायत');
    lines.push(`समस्या: ${label}`);
    if (loc) lines.push(`इलाका: ${loc}`);
    if (landmark) lines.push(`पास का लैंडमार्क: ${landmark}`);
    if (duration) lines.push(`कितने समय से: ${duration}`);
    if (scope) lines.push(`क्षेत्र: ${scope}`);
    lines.push('');
    lines.push('विवरण:');
    lines.push(transcript.trim() || '(कृपया अपनी समस्या यहाँ लिखें)');
    lines.push('');
    lines.push('कृपया इस समस्या का जल्द समाधान करें। धन्यवाद।');
    return lines.join('\n');
  }

  const lines: string[] = [];
  lines.push('Subject: Local civic complaint');
  lines.push(`Issue: ${label}`);
  if (loc) lines.push(`Locality: ${loc}`);
  if (landmark) lines.push(`Nearby landmark: ${landmark}`);
  if (duration) lines.push(`Duration: ${duration}`);
  if (scope) lines.push(`Scope: ${scope}`);
  lines.push('');
  lines.push('Details:');
  lines.push(transcript.trim() || '(please describe your problem here)');
  lines.push('');
  lines.push('Kindly resolve this issue at the earliest. Thank you.');
  return lines.join('\n');
}

export function buildNextStep(type: IssueType, lang: LangCode): string {
  const steps: Record<IssueType, Record<LangCode, string>> = {
    garbage: {
      te: 'మీ మున్సిపల్ ఆఫీసు లేదా వార్డు కార్యాలయానికి ఈ డ్రాఫ్ట్‌ను సమర్పించండి. లేదా స్థానిక స్వచ్ఛత హెల్ప్‌లైన్‌కు కాల్ చేయండి.',
      hi: 'इस ड्राफ्ट को अपने नगरपालिका या वार्ड कार्यालय में जमा करें। या स्थानीय सफाई हेल्पलाइन पर कॉल करें।',
      en: 'Submit this draft at your municipal office or ward office. Alternatively, call the local sanitation helpline.',
    },
    water: {
      te: 'మీ వాటర్ బోర్డు హెల్ప్‌లైన్‌కు కాల్ చేసి నమోదు నంబర్ తీసుకోండి.',
      hi: 'अपने वाटर बोर्ड हेल्पलाइन पर कॉल करके रजिस्ट्रेशन नंबर लें।',
      en: 'Call your water board helpline and obtain a registration number.',
    },
    roads: {
      te: 'పంచాయతీ/మున్సిపల్ ఇంజనీరింగ్ విభాగానికి ఈ ఫిర్యాదు సమర్పించండి.',
      hi: 'यह शिकायत पंचायत/नगरपालिका इंजीनियरिंग विभाग को दें।',
      en: 'Submit this complaint to the panchayat/municipal engineering division.',
    },
    drainage: {
      te: 'మున్సిపల్ పబ్లిక్ హెల్త్/డ్రైనేజీ విభాగానికి సమర్పించండి.',
      hi: 'नगरपालिका पब्लिक हेल्थ/ड्रेनेज विभाग को जमा करें।',
      en: 'Submit to the municipal public health/drainage department.',
    },
    streetlight: {
      te: 'మీ విద్యుత్ బోర్డు హెల్ప్‌లైన్‌కు కాల్ చేయండి లేదా ఆన్‌లైన్ పోర్టల్‌లో నమోదు చేయండి.',
      hi: 'अपने बिजली बोर्ड हेल्पलाइन पर कॉल करें या ऑनलाइन पोर्टल पर दर्ज करें।',
      en: 'Call your electricity board helpline or register on their online portal.',
    },
    other: {
      te: 'సంబంధిత స్థానిక అధికార కార్యాలయానికి ఈ డ్రాఫ్ట్‌ను సమర్పించండి.',
      hi: 'इस ड्राफ्ट को संबंधित स्थानीय अधिकारी कार्यालय में जमा करें।',
      en: 'Submit this draft to the relevant local authority office.',
    },
  };
  return steps[type][lang];
}

export function issueLabel(type: IssueType, lang: LangCode): string {
  return ISSUE_LABELS[type][lang];
}

// Sample scenario strings — used when voice is unavailable so the prototype
// still demonstrates a complete flow.
export const SAMPLE_SCENARIOS: Record<LangCode, string[]> = {
  te: [
    'మా వీధిలో చెతా వాహనం మూడు రోజులుగా రావడం లేదు, కోటి ప్రాంతంలో',
    'నీళ్లు రెండు రోజులుగా రావడం లేదు, ఎన్.జె. కాలనీలో',
    'రోడ్డులో పెద్ద గొయ్యి ఉంది, ప్రభుత్వ పాఠశాల దగ్గర',
  ],
  hi: [
    'हमारी गली में कचरा तीन दिन से नहीं उठा, लक्ष्मीनगर में',
    'पानी दो दिन से नहीं आ रहा, रामनगर में',
    'सड़क पर बड़ा गड्ढा है, सरकारी स्कूल के पास',
  ],
  en: [
    'Garbage has not been collected in our street for three days, in Kothi area',
    'Water has not come for two days, in NJ Colony',
    'There is a big pothole on the road, near the government school',
  ],
};

export const _t = t; // re-export for components that want it
