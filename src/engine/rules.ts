import type { Flag, ScamType } from "./types";

interface Rule {
  id: string;
  weight: number;
  type?: ScamType;
  patterns: RegExp[];
  /** If any of these match, the rule does not fire (e.g. "never share your OTP"). */
  unless?: RegExp[];
  title: string;
  titleHi: string;
  why: string;
  whyHi: string;
}

// Patterns cover English, Hinglish (Hindi in Latin letters) and Hindi (Devanagari).
const RULES: Rule[] = [
  {
    id: "asks-secret",
    weight: 0.9,
    type: "otp",
    patterns: [
      /\b(share|send|tell|give|forward|provide|enter|confirm|read out|batao|bataiye|bhejo|bhejiye|de do)\b[^.\n]{0,40}\b(otp|o\.t\.p|pin|mpin|upi pin|cvv|password|passcode|verification code)\b/i,
      /\b(otp|pin|cvv|password)\b[^\n]{0,40}\b(share|send|tell|forward|batao|bataiye|bhejo|bhejiye|reply)\b/i,
      /(ओटीपी|पिन|पासवर्ड)[^।\n]{0,30}(बताएं|बताइए|भेजें|शेयर)/,
    ],
    unless: [/\b(do not|don't|dont|never|na kare|mat|kabhi)\b[^.\n]{0,25}\b(share|disclose|tell|batayein|bataye|share kare)/i, /(साझा न करें|शेयर न करें|किसी को न बताएं)/],
    title: "Asks for your OTP, PIN or password",
    titleHi: "आपका OTP, PIN या पासवर्ड माँगा गया है",
    why: "No bank, company or police officer ever asks for these. Anyone who has them can empty your account.",
    whyHi: "कोई बैंक, कंपनी या पुलिस कभी OTP/PIN नहीं माँगती। इनसे आपका खाता खाली किया जा सकता है।",
  },
  {
    id: "pin-to-receive",
    weight: 0.9,
    type: "upi",
    patterns: [
      /\b(enter|type|put|daalo|dalein)\b[^.\n]{0,30}\b(upi )?pin\b[^.\n]{0,40}\b(receive|get|credit|refund|prize|cashback|paise milenge)\b/i,
      /\b(receive|get|claim|credit)\b[^.\n]{0,40}\b(enter|scan|approve)\b[^.\n]{0,30}\b(pin|qr|request)\b/i,
      /\b(scan|scanning)\b[^.\n]{0,25}\bqr\b[^.\n]{0,40}\b(receive|get|credit|refund|prize|cashback|payment)\b/i,
      /\b(approve|accept)\b[^.\n]{0,30}\b(collect|payment) request\b/i,
      /\bcollect request\b/i,
    ],
    title: "Says you must enter a PIN or scan a QR to receive money",
    titleHi: "पैसे “पाने” के लिए PIN डालने या QR स्कैन करने को कहा गया है",
    why: "You never need a UPI PIN or a QR scan to receive money. A PIN or scan only ever sends money out of your account.",
    whyHi: "पैसे पाने के लिए कभी PIN या QR की ज़रूरत नहीं होती। PIN डालने से पैसा आपके खाते से जाता है।",
  },
  {
    id: "authority-threat",
    weight: 0.85,
    type: "digital-arrest",
    patterns: [
      /\bdigital(ly)? arrest\b/i,
      /\b(cbi|ed|enforcement directorate|narcotics|ncb|customs|cyber cell|crime branch|mumbai police|delhi police|trai|dot|supreme court|high court)\b[^.\n]{0,80}\b(arrest|warrant|case|fir|illegal|money laundering|drugs|parcel|seized|suspend|disconnect|block)\b/i,
      /\b(arrest warrant|money laundering|aadhaar (has been )?(misused|linked)|your (sim|number) will be (blocked|disconnected)|illegal (parcel|activities))\b/i,
      /(डिजिटल अरेस्ट|गिरफ्तारी|वारंट|मनी लॉन्ड्रिंग)/,
    ],
    title: "Threatens you with police, CBI, customs or arrest",
    titleHi: "पुलिस, CBI, कस्टम या गिरफ़्तारी की धमकी",
    why: "There is no “digital arrest” in Indian law. Police and agencies do not arrest you on a video call or ask you to pay to close a case.",
    whyHi: "भारतीय कानून में “डिजिटल अरेस्ट” जैसा कुछ नहीं है। पुलिस वीडियो कॉल पर गिरफ़्तार नहीं करती और केस बंद करने के पैसे नहीं माँगती।",
  },
  {
    id: "kyc",
    weight: 0.6,
    type: "kyc",
    patterns: [
      /\b(kyc|pan|aadhaa?r|e-?kyc|re-?kyc)\b[^.\n]{0,50}\b(update|expire|expired|expiring|pending|suspend|blocked|verify|link|incomplete|band)\b/i,
      /\b(account|a\/c|khata|yono|net ?banking|card)\b[^.\n]{0,40}\b(blocked|block|suspended|suspend|deactivated|band ho|freeze|frozen|closed)\b/i,
      /(केवाईसी|पैन|आधार)[^।\n]{0,30}(अपडेट|बंद|ब्लॉक)/,
      /खाता[^।\n]{0,20}(बंद|ब्लॉक)/,
    ],
    title: "Says your bank account, KYC or card will be blocked",
    titleHi: "खाता, KYC या कार्ड बंद होने की बात कही गई है",
    why: "Banks never ask you to update KYC through a link in an SMS or WhatsApp. Visit your branch or the bank's own app.",
    whyHi: "बैंक कभी SMS या WhatsApp के लिंक से KYC अपडेट नहीं करवाते। ब्रांच जाएँ या बैंक के अपने ऐप में देखें।",
  },
  {
    id: "urgency",
    weight: 0.35,
    patterns: [
      /\b(immediately|urgent(ly)?|within \d+\s*(hours?|hrs?|minutes?|mins?)|today itself|tonight|last (warning|chance|day|reminder)|final notice|act now|expires? today|within 24|turant|abhi|aaj raat|jaldi)\b/i,
      /(तुरंत|आज रात|अंतिम चेतावनी|जल्दी)/,
    ],
    title: "Pushes you to act right now",
    titleHi: "तुरंत कुछ करने का दबाव",
    why: "Scammers rush you so you don't stop to check. Real organisations give you time.",
    whyHi: "ठग जल्दबाज़ी करवाते हैं ताकि आप जाँच न कर पाएँ। असली संस्थाएँ समय देती हैं।",
  },
  {
    id: "electricity",
    weight: 0.6,
    type: "electricity",
    patterns: [
      /\b(electricity|power|bijli|light)\b[^.\n]{0,60}\b(disconnect(ed)?|cut|kaat|kat|band)\b/i,
      /\b(previous month|last month)\b[^.\n]{0,30}\bbill\b[^.\n]{0,30}\b(not (been )?updated|unpaid|pending)\b/i,
      /बिजली[^।\n]{0,30}(काट|कट|बंद)/,
    ],
    title: "Says your electricity will be cut tonight",
    titleHi: "आज रात बिजली कटने की धमकी",
    why: "Power companies do not warn by personal mobile numbers or ask you to call an officer. Check your bill in the official app.",
    whyHi: "बिजली कंपनियाँ निजी नंबर से चेतावनी नहीं भेजतीं। अपना बिल आधिकारिक ऐप में देखें।",
  },
  {
    id: "job",
    weight: 0.55,
    type: "job",
    patterns: [
      /\b(part[- ]?time|work from home|wfh|daily (income|salary|payment)|earn)\b[^.\n]{0,60}(₹|rs\.?|inr|\d{3,})/i,
      /\b(like|subscribe|rate|review)\b[^.\n]{0,30}\b(youtube|videos?|hotels?|google maps|products?)\b[^.\n]{0,40}\b(earn|paid|pay|commission|salary|income)\b/i,
      /\b(prepaid task|task (completion|reward)|merchant task|telegram (task|group))\b/i,
      /\b(hr|recruiter|hiring)\b[^.\n]{0,60}\b(whatsapp|telegram)\b/i,
      /\b(ghar baithe|ghar se)\b[^\n]{0,40}\b(kamaye|kamaiye|kamao|kamai|earn)\b/i,
      /\b(kamaye|kamaiye|kamao)\b[^\n]{0,30}\b(\d{3,}|hazaar|rupaye)\b/i,
    ],
    title: "Easy-money job or “task” offer",
    titleHi: "आसान कमाई वाली नौकरी या “टास्क”",
    why: "“Like videos and earn” jobs pay small amounts first, then ask you to “invest” in bigger tasks and keep your money.",
    whyHi: "“वीडियो लाइक करो और कमाओ” वाली नौकरियाँ पहले थोड़े पैसे देती हैं, फिर बड़ा “टास्क” दिलाकर पैसे रख लेती हैं।",
  },
  {
    id: "investment",
    weight: 0.55,
    type: "investment",
    patterns: [
      /\b(guaranteed|assured|fixed|daily|double)\b[^.\n]{0,40}\b(returns?|profit|income|money)\b/i,
      /\b\d{2,3}\s?%\s*(returns?|profit|monthly|daily|weekly)\b/i,
      /\b(ipo allotment|institutional account|upper circuit)\b/i,
      /\b(stock tips|ipo allotment|vip group|trading (group|app)|crypto|forex|bitcoin|usdt)\b[^.\n]{0,60}\b(profit|return|join|invest|earn|deposit|claim)\b/i,
    ],
    title: "Promises big or guaranteed returns",
    titleHi: "बड़े या पक्के मुनाफ़े का वादा",
    why: "No real investment guarantees high returns. Fake trading apps show fake profits and block withdrawals.",
    whyHi: "कोई असली निवेश पक्का बड़ा मुनाफ़ा नहीं देता। नकली ट्रेडिंग ऐप झूठा मुनाफ़ा दिखाते हैं और पैसे निकालने नहीं देते।",
  },
  {
    id: "prize",
    weight: 0.55,
    type: "lottery",
    patterns: [
      /\b(you have won|you('ve| have)? been selected|your number (has )?won|lucky draw|lucky winner|lottery|jackpot|kbc|kaun banega crorepati|bumper prize|cash prize|inaam|jeeta)\b/i,
      /(बधाई|लॉटरी|इनाम|आप जीत गए)/,
    ],
    title: "Says you won a prize or lottery",
    titleHi: "इनाम या लॉटरी जीतने की बात",
    why: "You cannot win a contest you never entered. Prize scams always ask for a “fee” or “tax” first.",
    whyHi: "जिस प्रतियोगिता में आपने भाग नहीं लिया, उसमें आप नहीं जीत सकते। ऐसे ठग पहले “फ़ीस” या “टैक्स” माँगते हैं।",
  },
  {
    id: "upfront-fee",
    weight: 0.5,
    patterns: [
      /\b(processing|registration|delivery|customs|clearance|gst|tax|security|verification|activation|insurance)\s+(fee|charge|charges|deposit|amount)\b/i,
      /\bpay\b[^.\n]{0,20}(₹|rs\.?|inr)\s?\d+[^.\n]{0,40}\b(to (get|receive|release|unlock|claim|activate))\b/i,
    ],
    title: "Asks you to pay a fee first",
    titleHi: "पहले फ़ीस भरने को कहा गया है",
    why: "Paying a small “fee” to receive a prize, loan, job or parcel is the classic advance-fee trick.",
    whyHi: "इनाम, लोन, नौकरी या पार्सल पाने के लिए “फ़ीस” माँगना ठगी का पुराना तरीका है।",
  },
  {
    id: "courier",
    weight: 0.5,
    type: "courier",
    patterns: [
      /\b(parcel|package|shipment|courier|consignment|india post|fedex|dhl|blue ?dart)\b[^.\n]{0,60}\b(held|on hold|stuck|seized|undeliver|failed|incomplete address|address (is )?(incomplete|wrong)|customs|returned)\b/i,
    ],
    title: "Says a parcel is held or seized",
    titleHi: "पार्सल रुकने या ज़ब्त होने की बात",
    why: "Fake courier messages ask for a small re-delivery fee or your card details. Track parcels only on the courier's own site.",
    whyHi: "नकली कूरियर संदेश छोटी फ़ीस या कार्ड की जानकारी माँगते हैं। पार्सल केवल कूरियर की अपनी साइट पर ट्रैक करें।",
  },
  {
    id: "loan",
    weight: 0.45,
    type: "loan",
    patterns: [
      /\b(pre-?approved|instant|without documents|no documents|no cibil|no credit check|zero interest)\b[^.\n]{0,40}\bloan\b/i,
      /\bloan\b[^.\n]{0,40}\b(approved|sanctioned|credited)\b[^.\n]{0,40}\b(fee|charge|click|download|app)\b/i,
    ],
    title: "Instant loan with no checks",
    titleHi: "बिना जाँच के तुरंत लोन",
    why: "Illegal loan apps take a fee, copy your contacts and photos, and then harass you. Use only RBI-registered lenders.",
    whyHi: "गैर-कानूनी लोन ऐप फ़ीस लेते हैं, आपके संपर्क और फ़ोटो चुराते हैं और परेशान करते हैं।",
  },
  {
    id: "remote-app",
    weight: 0.75,
    type: "customer-care",
    patterns: [
      /\b(anydesk|any desk|teamviewer|team viewer|quicksupport|quick support|rustdesk|airdroid|screen ?share|screen sharing|alpemix)\b/i,
    ],
    title: "Asks you to install a screen-sharing app",
    titleHi: "स्क्रीन-शेयरिंग ऐप डालने को कहा गया है",
    why: "Apps like AnyDesk let the scammer see your screen and read your OTPs. Real customer care never needs them.",
    whyHi: "AnyDesk जैसे ऐप से ठग आपकी स्क्रीन और OTP देख सकता है। असली कस्टमर केयर को इनकी ज़रूरत नहीं होती।",
  },
  {
    id: "apk",
    weight: 0.7,
    patterns: [/\.apk\b/i, /\b(download|install)\b[^.\n]{0,40}\b(this|the|our|given)?\s*(app|apk|application)\b[^.\n]{0,30}\b(link|below|here|attached)\b/i],
    title: "Asks you to install an app from a link",
    titleHi: "लिंक से ऐप डालने को कहा गया है",
    why: "Apps sent as files (.apk) read your SMS and OTPs. Install apps only from the Play Store or App Store.",
    whyHi: ".apk फ़ाइल वाले ऐप आपके SMS और OTP पढ़ लेते हैं। ऐप केवल Play Store से डालें।",
  },
  {
    id: "wrong-transfer",
    weight: 0.5,
    type: "upi",
    patterns: [/\b(sent|transferred|credited)\b[^.\n]{0,40}\b(by mistake|wrongly|galti se)\b/i, /\b(please|kindly|pls)\b[^.\n]{0,20}\b(return|refund|send back|wapas)\b/i],
    title: "Says money was sent to you by mistake",
    titleHi: "“गलती से पैसे भेज दिए” कहा गया है",
    why: "Check your bank app, not the SMS. Fake “credit” SMSes are used to make you send real money back.",
    whyHi: "SMS पर नहीं, अपने बैंक ऐप में देखें। नकली “क्रेडिट” SMS से असली पैसे वापस मँगवाए जाते हैं।",
  },
  {
    id: "secrecy",
    weight: 0.45,
    type: "digital-arrest",
    patterns: [/\b(don'?t|do not|never)\s+(tell|inform|share this with)\s+(anyone|anybody|your family|family|police|bank)\b/i, /\b(keep (this|it) (secret|confidential)|kisi ko mat batana)\b/i, /किसी को (मत|न) बताना/],
    title: "Tells you to keep it secret",
    titleHi: "बात छुपाने को कहा गया है",
    why: "Scammers cut you off from family and the bank so nobody can warn you. Always tell someone you trust.",
    whyHi: "ठग आपको परिवार और बैंक से दूर रखते हैं ताकि कोई आपको सावधान न कर सके। किसी भरोसेमंद को ज़रूर बताएँ।",
  },
  {
    id: "sextortion",
    weight: 0.7,
    type: "sextortion",
    patterns: [/\b(your (video|photos?)|nude|private video|obscene)\b[^\n]{0,80}\b(viral|upload|leak|(send|sent|share|shared|forward)(\s+it)? to (all )?(your )?(family|contacts|friends))/i],
    title: "Threatens to leak a private video or photo",
    titleHi: "निजी वीडियो या फ़ोटो लीक करने की धमकी",
    why: "Do not pay: paying only brings more demands. Stop replying, save the messages and report it.",
    whyHi: "पैसे न दें: इससे माँगें और बढ़ती हैं। जवाब देना बंद करें, सबूत रखें और शिकायत करें।",
  },
  {
    id: "fake-care",
    weight: 0.4,
    type: "customer-care",
    patterns: [/\b(customer care|helpline|support team|refund department|cashback team)\b[^.\n]{0,40}\b(call|contact|whatsapp|reach)\b[^.\n]{0,25}(\+?\d[\dx\s-]{8,})/i, /\b(share|sharing) (your )?screen\b/i],
    title: "Gives a “customer care” number to call",
    titleHi: "कॉल करने के लिए “कस्टमर केयर” नंबर दिया गया है",
    why: "Fake helpline numbers are a common trap. Find the number on the company's own website or app.",
    whyHi: "नकली हेल्पलाइन नंबर आम जाल हैं। नंबर कंपनी की अपनी वेबसाइट या ऐप से लें।",
  },
  {
    id: "chat-app-contact",
    weight: 0.25,
    patterns: [/\b(whatsapp|telegram)\b[^.\n]{0,25}(\+?\d[\d\s-]{8,}|t\.me\/|wa\.me\/)/i, /\b(wa\.me|t\.me)\/\S+/i],
    title: "Moves you to WhatsApp or Telegram",
    titleHi: "WhatsApp या Telegram पर बुलाया गया है",
    why: "Scammers move chats to apps where they are harder to trace. Banks and the government don't do this.",
    whyHi: "ठग बात ऐसे ऐप पर ले जाते हैं जहाँ उन्हें पकड़ना मुश्किल हो।",
  },
];

/** Run every red-flag rule over a message. */
export function findFlags(text: string): Flag[] {
  const flags: Flag[] = [];
  for (const rule of RULES) {
    if (rule.unless?.some((u) => u.test(text))) continue;
    const spans: Array<[number, number]> = [];
    for (const p of rule.patterns) {
      const re = new RegExp(p.source, p.flags.includes("g") ? p.flags : p.flags + "g");
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        if (m[0].length === 0) {
          re.lastIndex++;
          continue;
        }
        spans.push([m.index, m.index + m[0].length]);
      }
    }
    if (spans.length) {
      flags.push({
        id: rule.id,
        weight: rule.weight,
        type: rule.type,
        title: rule.title,
        titleHi: rule.titleHi,
        why: rule.why,
        whyHi: rule.whyHi,
        spans,
      });
    }
  }
  return flags.sort((a, b) => b.weight - a.weight);
}

/** Signs that a message is an ordinary, genuine notification. */
export function findSafeSignals(text: string): string[] {
  const out: string[] = [];
  if (/\b(do not|don't|never)\s+share\b[^.\n]{0,30}\b(otp|pin|password)\b/i.test(text) || /(साझा न करें|शेयर न करें)/.test(text))
    out.push("Says “do not share your OTP”, like real bank messages do.");
  if (/\b(debited|credited)\b[^.\n]{0,60}\b(a\/c|account|ac)\b[^.\n]{0,20}(x+|\*+)\d{3,4}/i.test(text))
    out.push("Looks like a normal account alert with a masked account number.");
  if (/\bnot you\?|if not done by you\b/i.test(text)) out.push("Tells you how to report a payment you did not make.");
  return out;
}
