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

/*
 * Red-flag rules. Patterns cover English, Hinglish and Hindi in full, and the
 * strongest signals in Spanish, French, German, Portuguese and Arabic.
 * Each rule explains itself in plain words, so nothing is a black box.
 */
const NEVER = /\b(do not|don't|dont|never|na kare|mat|kabhi|no compartas|ne partagez|nicht weiter|não compartilhe|nunca)\b[^.\n]{0,30}\b(share|disclose|give out|forward|batayein|bataye|share kare|compartas|partagez|weiter|compartilhe)\b[^.\n]{0,40}\b(otp|pin|code|password|it|this|them|cvv|código|clave|passwort|senha|mot de passe)\b|\b(otp|pin)\b[^.\n]{0,40}\b(kisi ko|kisiko)\b[^.\n]{0,10}\b(na|mat)\b/i;

const RULES: Rule[] = [
  {
    id: "asks-secret",
    weight: 0.9,
    type: "otp",
    patterns: [
      /\b(share|send|tell|give|forward|provide|enter|confirm|read( it)? out|read me|reply with|batao|bataiye|bhejo|bhejiye|de do)\b[^.\n]{0,40}\b(otp|o\.t\.p|pin|mpin|upi pin|cvv|password|passcode|verification code|security code|one[- ]time code|6[- ]digit code|2fa code|login code|auth(entication)? code|the code)\b/i,
      /\b(otp|pin|cvv|password|verification code|security code|the code)\b[^\n]{0,40}\b(share|send|tell|forward|batao|bataiye|bhejo|bhejiye|reply|read( it)? (out|back)|give)\b/i,
      /\b(code|otp|pin)\b[^\n]{0,60}\b(send|forward|share|read|give|tell)\b (it|them|that|the code) (to (us|me)|back|out)\b/i,
      /(ओटीपी|पिन|पासवर्ड)[^।\n]{0,30}(बताएं|बताइए|भेजें|शेयर)/,
      /\b(dime|envíame|envíe|indique|facilite)\b[^.\n]{0,30}\b(código|clave|pin|contraseña)\b/i,
      /\b(communiquez|envoyez|donnez|transmettez)\b[^.\n]{0,30}\b(code|mot de passe|pin)\b/i,
      /\b(nennen|senden|schicken|geben|teilen) sie\b[^.\n]{0,30}\b(code|tan|pin|passwort)\b/i,
      /\b(envie|informe|passe|diga)\b[^.\n]{0,30}\b(código|senha|pin)\b/i,
      /(أرسل|شارك|أعطني|اخبرني)[^.\n]{0,30}(الرمز|رمز التحقق|كلمة المرور|الرقم السري)/,
    ],
    unless: [NEVER, /(साझा न करें|शेयर न करें|किसी को न बताएं|لا تشارك)/],
    title: "Asks for a code, PIN or password",
    titleHi: "आपका OTP, PIN या पासवर्ड माँगा गया है",
    why: "No bank, company or police officer ever asks for these. A code sent to your phone is the key to your account: whoever has it can take your money.",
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
    title: "Says you must enter a PIN, approve a request or scan a QR to receive money",
    titleHi: "पैसे “पाने” के लिए PIN डालने या QR स्कैन करने को कहा गया है",
    why: "You never need a PIN, an approval or a QR scan to receive money. Those only ever send money out of your account.",
    whyHi: "पैसे पाने के लिए कभी PIN या QR की ज़रूरत नहीं होती। PIN डालने से पैसा आपके खाते से जाता है।",
  },
  {
    id: "gift-card",
    weight: 0.85,
    type: "gift-card",
    patterns: [
      /\b(pay|payment|buy|purchase|get|send)\b[^.\n]{0,40}\b(gift ?cards?|itunes cards?|apple cards?|google play cards?|steam cards?|amazon cards?|vouchers?)\b/i,
      /\b(scratch|send( me)?( a)? (photo|picture|pic) of)\b[^.\n]{0,40}\b(card|back of the card|codes?)\b/i,
      /\b(bitcoin|crypto) atm\b/i,
      /\b(gold bars|cash courier|courier will (pick up|collect) (the )?cash)\b/i,
    ],
    title: "Asks for payment by gift card, crypto ATM or cash pickup",
    titleHi: "गिफ़्ट कार्ड, क्रिप्टो ATM या नकद से भुगतान माँगा गया है",
    why: "No real company, tax office or police force takes gift cards, crypto ATMs or a courier collecting cash. These payments can't be traced or reversed.",
    whyHi: "कोई असली कंपनी या सरकार गिफ़्ट कार्ड या क्रिप्टो से पैसे नहीं लेती। ऐसा भुगतान वापस नहीं होता।",
  },
  {
    id: "authority-threat",
    weight: 0.85,
    type: "digital-arrest",
    patterns: [
      /\bdigital(ly)? arrest\b/i,
      /\b(cbi|ed|enforcement directorate|narcotics|ncb|customs|cyber cell|crime branch|mumbai police|delhi police|trai|dot|supreme court|high court|fbi|interpol|europol|police|sheriff|marshal|dea|homeland security|ice|immigration|border force|hmrc|irs|cra|ato|national crime agency)\b[^.\n]{0,80}\b(arrest|warrant|lawsuit|legal action|case|fir|illegal|money laundering|drugs|seized|suspend(ed)?|disconnect|deport(ed|ation)?|jail|prison)\b/i,
      /\b(arrest warrant|money laundering|aadhaar (has been )?(misused|linked)|your (sim|number) will be (blocked|disconnected)|illegal (parcel|activities)|social security (number|account)( has been| is)? (suspended|blocked|frozen|compromised)|your (ssn|sin) (has been|is) (suspended|frozen)|you will be (arrested|deported))\b/i,
      /(डिजिटल अरेस्ट|गिरफ्तारी|वारंट|मनी लॉन्ड्रिंग)/,
      /\b(orden de (arresto|detención)|mandat d'arrêt|haftbefehl|mandado de prisão)\b/i,
      /(أمر (قبض|اعتقال)|غسيل أموال)/,
    ],
    title: "Threatens you with police, arrest, deportation or legal action",
    titleHi: "पुलिस, CBI, कस्टम या गिरफ़्तारी की धमकी",
    why: "Real police and government agencies don't arrest anyone over a call, text or video call, and never ask you to pay to “clear your name” or keep your money “safe”.",
    whyHi: "भारतीय कानून में “डिजिटल अरेस्ट” जैसा कुछ नहीं है। पुलिस वीडियो कॉल पर गिरफ़्तार नहीं करती और केस बंद करने के पैसे नहीं माँगती।",
  },
  {
    id: "safe-account",
    weight: 0.85,
    type: "kyc",
    patterns: [/\b(safe|secure|protected|holding) (bank )?account\b[^.\n]{0,40}\b(move|transfer|send|keep)\b/i, /\b(move|transfer) (your|all your) (money|savings|funds)\b[^.\n]{0,40}\b(safe|secure|protect)\b/i],
    title: "Asks you to move money to a “safe account”",
    titleHi: "पैसे “सुरक्षित खाते” में भेजने को कहा गया है",
    why: "Banks never ask you to move money to keep it safe. The “safe account” belongs to the scammer.",
    whyHi: "बैंक कभी पैसे “सुरक्षित” खाते में भेजने को नहीं कहते। वह खाता ठग का होता है।",
  },
  {
    id: "kyc",
    weight: 0.6,
    type: "kyc",
    patterns: [
      /\b(kyc|pan|aadhaa?r|e-?kyc|re-?kyc)\b[^.\n]{0,50}\b(update|expire|expired|expiring|pending|suspend|blocked|verify|link|incomplete|band)\b/i,
      /\b(account|a\/c|khata|yono|net ?banking|card|apple id|icloud|paypal|netflix|membership|subscription|mailbox|e-?mail account)\b[^.\n]{0,40}\b(blocked|block|suspended|suspend|deactivated|band ho|freeze|frozen|closed|locked|limited|restricted|on hold|disabled|will be (deleted|terminated))\b/i,
      /(केवाईसी|पैन|आधार)[^।\n]{0,30}(अपडेट|बंद|ब्लॉक)/,
      /खाता[^।\n]{0,20}(बंद|ब्लॉक)/,
      /\b(su )?cuenta\b[^.\n]{0,30}\b(bloqueada|suspendida|restringida|desactivada)\b/i,
      /\b(votre )?compte\b[^.\n]{0,30}\b(bloqué|suspendu|restreint|désactivé)\b/i,
      /\b(ihr )?konto\b[^.\n]{0,30}\b(gesperrt|eingeschränkt|deaktiviert|blockiert)\b/i,
      /\b(sua )?conta\b[^.\n]{0,30}\b(bloqueada|suspensa|restrita|desativada)\b/i,
      /(حسابك|بطاقتك)[^.\n]{0,30}(تم )?(إيقاف|تعليق|حظر|تجميد)/,
    ],
    title: "Says your account or card will be locked unless you act",
    titleHi: "खाता, KYC या कार्ड बंद होने की बात कही गई है",
    why: "Real companies don't lock you out through a text or e-mail link. Open the company's own app or type its address yourself to check.",
    whyHi: "बैंक कभी SMS या WhatsApp के लिंक से KYC अपडेट नहीं करवाते। ब्रांच जाएँ या बैंक के अपने ऐप में देखें।",
  },
  {
    id: "verify",
    weight: 0.4,
    type: "kyc",
    patterns: [
      /\b(unusual|suspicious|unauthori[sz]ed) (sign[- ]?in|log[- ]?in|activity|access|transaction)\b[^.\n]{0,60}\b(verify|confirm|click|tap|secure|review|log ?in|sign ?in|link)\b/i,
      /\b(verify|confirm|validate|re-?activate|update)\b[^.\n]{0,20}\b(your )?(identity|account|billing|payment (details|information|method)|card details|bank details)\b/i,
    ],
    title: "Asks you to “verify” your account or payment details",
    titleHi: "खाता या भुगतान जानकारी “वेरिफ़ाई” करने को कहा गया है",
    why: "“Verify your account” is how most phishing starts. If you think it might be real, open the company's app or type its address yourself, never through the message.",
    whyHi: "“खाता वेरिफ़ाई करें” से ही ज़्यादातर फ़िशिंग शुरू होती है। कंपनी का ऐप खुद खोलें, संदेश के लिंक से नहीं।",
  },
  {
    id: "urgency",
    weight: 0.3,
    patterns: [
      /\b(immediately|urgent(ly)?|within \d+\s*(hours?|hrs?|minutes?|mins?)|today itself|last (warning|chance|day|reminder|notice)|final (notice|warning|reminder)|act now|expires? today|within 24|turant|abhi|aaj raat|jaldi)\b/i,
      /(तुरंत|आज रात|अंतिम चेतावनी|जल्दी)/,
      /\b(inmediatamente|urgente|hoy mismo|último aviso|immédiatement|dernier avis|dernier rappel|sofort|dringend|letzte mahnung|innerhalb von \d+ stunden|imediatamente|último aviso)\b/i,
      /(فورا|عاجل|خلال \d+ ساعة|آخر فرصة)/,
    ],
    title: "Pushes you to act right now",
    titleHi: "तुरंत कुछ करने का दबाव",
    why: "Scammers rush you so you don't stop to check. Real organisations give you time and other ways to reach them.",
    whyHi: "ठग जल्दबाज़ी करवाते हैं ताकि आप जाँच न कर पाएँ। असली संस्थाएँ समय देती हैं।",
  },
  {
    id: "toll",
    weight: 0.6,
    type: "toll",
    patterns: [
      /\b(unpaid|outstanding|overdue|pending|due)\b[^.\n]{0,30}\b(tolls?|toll (balance|charges?|fees?|invoice)|e-?zpass|sunpass|fastrak|txtag|linkt|salik|407 ?etr|road usage)\b/i,
      /\b(e-?zpass|sunpass|fastrak|txtag|the toll roads|linkt|salik|407 ?etr|toll (service|authority))\b[^.\n]{0,60}\b(unpaid|balance|late fee|penalt|pay|overdue|suspend)/i,
      /\b(parking|traffic|speeding|camera) (fine|ticket|penalty|violation|notice)\b[^.\n]{0,60}\b(pay|overdue|unpaid|outstanding|increase|link|license)\b/i,
      /\b(e-?challan|challan)\b[^.\n]{0,40}\b(pending|pay|unpaid|due)\b/i,
      /\b(peaje|péage|maut|amende|multa)\b[^.\n]{0,40}\b(impagad|pendiente|non payé|impayé|unbezahlt|pagar|payer)/i,
    ],
    title: "Says you owe a toll or a traffic fine",
    titleHi: "टोल या चालान बकाया होने की बात",
    why: "Fake toll and fine texts are among the most reported scams. Toll agencies and police don't text links asking for a small fee. Check your account on the agency's own site.",
    whyHi: "नकली टोल और चालान के संदेश बहुत आम हैं। असली विभाग लिंक भेजकर छोटी फ़ीस नहीं माँगते।",
  },
  {
    id: "tax",
    weight: 0.6,
    type: "tax",
    patterns: [
      /\b(irs|hmrc|cra|ato|iras|income ?tax( department)?|tax (office|department|authority)|finanzamt|impots|dgfip|agencia tributaria|receita federal)\b[^.\n]{0,60}\b(refund|rebate|reimburse|owe|owing|penalty|overdue|audit|unpaid|outstanding|claim)\b/i,
      /\btax (refund|rebate|reimbursement)\b[^.\n]{0,60}\b(claim|click|link|verify|submit|pending|approved|eligible)\b/i,
      /\b(remboursement d'impôt|steuerrückerstattung|devolución de impuestos|restituição)\b/i,
    ],
    title: "Promises a tax refund or threatens a tax penalty",
    titleHi: "टैक्स रिफ़ंड का वादा या टैक्स जुर्माने की धमकी",
    why: "Tax offices don't send refunds through text or e-mail links, and don't demand instant payment by phone. Sign in to the tax office's own site by typing its address.",
    whyHi: "टैक्स विभाग SMS या ईमेल लिंक से रिफ़ंड नहीं भेजता। आधिकारिक साइट खुद टाइप करके खोलें।",
  },
  {
    id: "family",
    weight: 0.55,
    type: "family",
    patterns: [
      /\b(hi|hey|hello)? ?(mum|mom|mama|dad|papa|grandma|nana|granny)\b[^.\n]{0,60}\b(new number|lost my phone|broke my phone|phone (is )?(broken|dead|lost)|can'?t (call|talk))\b/i,
      /\b(this is my new number|my new number|i got a new phone|new phone,? who dis)\b[^\n]{0,120}\b(help|money|pay|bill|transfer|send|urgent|account)\b/i,
      /\b(i'?m in (trouble|jail|hospital)|been (arrested|in an accident))\b[^\n]{0,80}\b(send|need|bail|money|pay|don'?t tell)\b/i,
    ],
    title: "“Hi Mum, it's me on a new number” or a family emergency",
    titleHi: "“नया नंबर है, पैसे भेजो” या परिवार की आपात स्थिति",
    why: "Scammers pretend to be your child or grandchild on a new number and ask for money fast. Call them on the number you already have before you pay anything.",
    whyHi: "ठग नए नंबर से आपका बच्चा बनकर पैसे माँगते हैं। पहले पुराने नंबर पर कॉल करके पुष्टि करें।",
  },
  {
    id: "romance-opener",
    weight: 0.35,
    type: "romance",
    patterns: [
      /^(?:[Hh]i|[Hh]ello|[Hh]ey)[,!. ]+(?:is this|are you) [A-Z][a-z]+\b/,
      /\b(sorry,? (wrong number|i think i have the wrong number)|i got your number from|we met at)\b[^\n]{0,80}\b(friend|chat|talk|nice to meet|where are you from)\b/i,
      /\b(my (uncle|aunt|mentor|cousin) (is an?|works as an?)|insider)\b[^.\n]{0,60}\b(crypto|trading|stock|investment|platform)\b/i,
      /\b(i (fell|am falling|have fallen) in love|my love|darling)\b[^\n]{0,120}\b(money|send|ticket|visa|customs|hospital|fee)\b/i,
    ],
    title: "A stranger's “wrong number” or romance opener",
    titleHi: "अनजान का “गलत नंबर” या प्यार भरा संदेश",
    why: "Many long scams start with a friendly “wrong number” text. Weeks later comes an investment “tip” or a request for money. Don't reply to strangers.",
    whyHi: "कई ठगी “गलत नंबर” वाले दोस्ताना संदेश से शुरू होती हैं। बाद में निवेश या पैसे की बात आती है।",
  },
  {
    id: "tech-support",
    weight: 0.6,
    type: "tech-support",
    patterns: [
      /\b(virus|malware|trojan|spyware)\b[^.\n]{0,40}\b(detected|found|infected)\b/i,
      /\byour (computer|pc|device|phone|mac|iphone|laptop) (is|has been|was) (infected|hacked|compromised|locked|blocked)\b/i,
      /\b(call|contact) (windows|microsoft|apple|norton|mcafee|geek ?squad) (support|security|helpdesk|technician)\b/i,
      /\b(norton|mcafee|geek ?squad|avast|kaspersky|paypal|amazon prime)\b[^\n]{0,60}\b(renew(ed|al)|subscription|auto-?debit|charged|invoice|order)\b[^\n]{0,90}\b(call|cancel|refund|dispute)\b/i,
      /\b(your (subscription|order|membership) (has been|was|will be) (auto-?)?(renewed|charged|processed))\b[^\n]{0,100}\b(call|cancel|refund)\b/i,
    ],
    title: "Fake virus warning or fake renewal charge",
    titleHi: "नकली वायरस चेतावनी या नकली रिन्यूअल चार्ज",
    why: "Microsoft, Apple and antivirus companies never text, e-mail or pop up a number to call. Fake “you were charged $399” e-mails try to make you call and give remote access.",
    whyHi: "Microsoft, Apple या एंटीवायरस कंपनियाँ कॉल करने के लिए नंबर नहीं भेजतीं। नकली चार्ज वाले ईमेल आपको कॉल करवाते हैं।",
  },
  {
    id: "invoice-change",
    weight: 0.65,
    type: "invoice",
    patterns: [
      /\b(bank|account|payment|remittance|banking) (details|information|info)\b[^.\n]{0,30}\b(have |has )?(changed|been updated|updated|new)\b/i,
      /\b(new|updated|different) (bank account|beneficiary|iban|account number|sort code|routing number)\b/i,
      /\b(please|kindly) (wire|transfer|remit|send) (the )?(payment|funds|invoice amount)\b[^.\n]{0,40}\b(new|updated|following|below)\b/i,
      /\b(updated|changed) (our|the) (client |bank |company |business )?account\b[^\n]{0,80}\b(transfer|pay|send|remit|deposit)\b/i,
    ],
    title: "Says the bank details for a payment have changed",
    titleHi: "भुगतान के बैंक विवरण बदलने की बात",
    why: "Invoice-redirection fraud: a fake or hacked e-mail tells you to pay a new account. Always confirm by phone, on a number you already have, before paying a changed account.",
    whyHi: "नकली ईमेल से नए खाते में भुगतान करवाया जाता है। भुगतान से पहले पुराने नंबर पर फ़ोन करके पुष्टि करें।",
  },
  {
    id: "electricity",
    weight: 0.6,
    type: "electricity",
    patterns: [
      /\b(electricity|power|bijli|light|gas|water) (connection|supply|service)?\b[^.\n]{0,60}\b(disconnect(ed)?|cut( off)?|kaat|kat|band|shut ?off|switched off)\b/i,
      /\b(previous month|last month)\b[^.\n]{0,30}\bbill\b[^.\n]{0,30}\b(not (been )?updated|unpaid|pending)\b/i,
      /बिजली[^।\n]{0,30}(काट|कट|बंद)/,
    ],
    title: "Says your power, gas or water will be cut off",
    titleHi: "आज रात बिजली कटने की धमकी",
    why: "Utility companies don't warn by personal phone numbers or ask you to call an “officer”. Check your bill in the company's own app.",
    whyHi: "बिजली कंपनियाँ निजी नंबर से चेतावनी नहीं भेजतीं। अपना बिल आधिकारिक ऐप में देखें।",
  },
  {
    id: "job",
    weight: 0.55,
    type: "job",
    patterns: [
      /\b(part[- ]?time|work from home|wfh|remote (job|work)|daily (income|salary|payment|pay)|earn)\b[^.\n]{0,60}(₹|rs\.?|inr|\$|£|€|usd|aed|\d{3,})/i,
      /\b(like|subscribe|rate|review|optimi[sz]e|boost)\b[^.\n]{0,30}\b(youtube|videos?|hotels?|google maps|products?|apps?|orders?)\b[^.\n]{0,40}\b(earn|paid|pay|commission|salary|income)\b/i,
      /\b(prepaid task|task (completion|reward)|merchant task|telegram (task|group)|recharge your (account|balance)|commission (per|for each) task)\b/i,
      /\b(hr|recruiter|hiring|headhunter)\b[^.\n]{0,60}\b(whatsapp|telegram|signal)\b/i,
      /\b(ghar baithe|ghar se)\b[^\n]{0,40}\b(kamaye|kamaiye|kamao|kamai|earn)\b/i,
      /\b(kamaye|kamaiye|kamao)\b[^\n]{0,30}\b(\d{3,}|hazaar|rupaye)\b/i,
      /\b(trabajo desde casa|travail à domicile|heimarbeit|trabalho em casa)\b[^.\n]{0,40}(€|\$|\d{2,})/i,
    ],
    title: "Easy-money job or “task” offer",
    titleHi: "आसान कमाई वाली नौकरी या “टास्क”",
    why: "“Rate products and earn” jobs pay small amounts first, then make you “recharge” or “invest” to unlock bigger tasks, and keep your money.",
    whyHi: "“वीडियो लाइक करो और कमाओ” वाली नौकरियाँ पहले थोड़े पैसे देती हैं, फिर बड़ा “टास्क” दिलाकर पैसे रख लेती हैं।",
  },
  {
    id: "investment",
    weight: 0.55,
    type: "investment",
    patterns: [
      /\b(guaranteed|assured|fixed|daily|double|risk[- ]free)\b[^.\n]{0,40}\b(returns?|profit|income|money)\b/i,
      /\b\d{1,3}\s?%\s*(returns?|profit|monthly|daily|weekly|per (day|week|month))\b/i,
      /\b(ipo allotment|institutional account|upper circuit|pump|presale|airdrop)\b/i,
      /\b(stock tips|ipo allotment|vip group|trading (group|app|platform|bot)|crypto|forex|bitcoin|usdt|ethereum)\b[^.\n]{0,60}\b(profit|return|join|invest|earn|deposit|claim)\b/i,
      /\b(recover|get back|retrieve)\b[^.\n]{0,30}\b(your )?(lost|stolen|scammed) (money|funds|crypto|bitcoin)\b/i,
    ],
    title: "Promises big or guaranteed returns",
    titleHi: "बड़े या पक्के मुनाफ़े का वादा",
    why: "No real investment guarantees high returns. Fake trading apps show fake profits and block withdrawals. “Recovery” services that promise your lost money back are a second scam.",
    whyHi: "कोई असली निवेश पक्का बड़ा मुनाफ़ा नहीं देता। नकली ट्रेडिंग ऐप झूठा मुनाफ़ा दिखाते हैं और पैसे निकालने नहीं देते।",
  },
  {
    id: "prize",
    weight: 0.55,
    type: "lottery",
    patterns: [
      /\b(you have won|you('ve| have)? been selected|you('re| are) (our|the) (lucky )?winner|your number (has )?won|lucky draw|lucky winner|lottery|jackpot|kbc|kaun banega crorepati|bumper prize|cash prize|inaam|jeeta|free (iphone|gift|reward))\b/i,
      /(बधाई|लॉटरी|इनाम|आप जीत गए)/,
      /\b(ha ganado|has ganado|premio|vous avez gagné|gagnant|sie haben gewonnen|gewinner|você ganhou|prêmio)\b/i,
      /(مبروك|ربحت|فزت|جائزة)/,
    ],
    title: "Says you won a prize or lottery",
    titleHi: "इनाम या लॉटरी जीतने की बात",
    why: "You can't win a contest you never entered. Prize scams always ask for a “fee”, “tax” or your card details first.",
    whyHi: "जिस प्रतियोगिता में आपने भाग नहीं लिया, उसमें आप नहीं जीत सकते। ऐसे ठग पहले “फ़ीस” या “टैक्स” माँगते हैं।",
  },
  {
    id: "upfront-fee",
    weight: 0.5,
    patterns: [
      /\b(processing|registration|delivery|redelivery|re-?delivery|customs|clearance|gst|tax|security|verification|activation|insurance|shipping|handling|release|upgrade) (fee|charge|charges|deposit|amount|duty)\b/i,
      /\bpay\b[^.\n]{0,20}(₹|rs\.?|inr|\$|£|€|a\$|s\$|aed)\s?\d+[^.\n]{0,40}\b(to (get|receive|release|unlock|claim|activate|schedule|reschedule))\b/i,
      /\b(frais de (livraison|douane)|zollgebühr|gastos de envío|taxa de entrega)\b/i,
    ],
    title: "Asks you to pay a fee first",
    titleHi: "पहले फ़ीस भरने को कहा गया है",
    why: "Paying a small “fee” to receive a prize, loan, job, refund or parcel is the classic advance-fee trick. It often steals your card details too.",
    whyHi: "इनाम, लोन, नौकरी या पार्सल पाने के लिए “फ़ीस” माँगना ठगी का पुराना तरीका है।",
  },
  {
    id: "courier",
    weight: 0.5,
    type: "courier",
    patterns: [
      /\b(parcel|package|shipment|courier|consignment|delivery|india post|fedex|dhl|ups|usps|royal mail|evri|dpd|canada post|auspost|australia post|singpost|emirates post|aramex|la poste|colissimo|chronopost|correos|postnl|an post|blue ?dart)\b[^.\n]{0,60}\b(held|on hold|stuck|seized|undeliver(ed|able)?|failed|could not be delivered|incomplete address|address (is )?(incomplete|wrong|invalid)|customs|returned|pending|unpaid|awaiting)\b/i,
      /\b(reschedule|re-?schedule|confirm) (your )?(delivery|address)\b/i,
      /\b(paquete|colis|paket|encomenda|طرد|شحنة)\b[^.\n]{0,50}\b(retenido|pendiente|en attente|bloqué|zugestellt|zoll|retida|pendente|معلق)/i,
    ],
    title: "Says a parcel is held or can't be delivered",
    titleHi: "पार्सल रुकने या ज़ब्त होने की बात",
    why: "Fake delivery texts are the most reported text scam worldwide. They ask for a small redelivery fee to steal your card. Track parcels only on the courier's own site or app.",
    whyHi: "नकली कूरियर संदेश छोटी फ़ीस या कार्ड की जानकारी माँगते हैं। पार्सल केवल कूरियर की अपनी साइट पर ट्रैक करें।",
  },
  {
    id: "loan",
    weight: 0.45,
    type: "loan",
    patterns: [
      /\b(pre-?approved|instant|without documents|no documents|no cibil|no credit check|zero interest|guaranteed)\b[^.\n]{0,40}\bloans?\b/i,
      /\bloans?\b[^.\n]{0,40}\b(approved|sanctioned|credited)\b[^.\n]{0,40}\b(fee|charge|click|download|app)\b/i,
    ],
    title: "Instant loan with no checks",
    titleHi: "बिना जाँच के तुरंत लोन",
    why: "Fake lenders take an “approval fee” and vanish. Illegal loan apps copy your contacts and photos and harass you. Use only licensed lenders.",
    whyHi: "गैर-कानूनी लोन ऐप फ़ीस लेते हैं, आपके संपर्क और फ़ोटो चुराते हैं और परेशान करते हैं।",
  },
  {
    id: "remote-app",
    weight: 0.75,
    type: "customer-care",
    patterns: [
      /\b(anydesk|any desk|teamviewer|team viewer|quicksupport|quick support|rustdesk|airdroid|ultraviewer|supremo|zoho assist|logmein|splashtop|screenconnect|connectwise|screen ?share|screen sharing|alpemix)\b/i,
    ],
    title: "Asks you to install a screen-sharing or remote-access app",
    titleHi: "स्क्रीन-शेयरिंग ऐप डालने को कहा गया है",
    why: "Apps like AnyDesk let the scammer see and control your screen and read your codes. Real customer support never needs them.",
    whyHi: "AnyDesk जैसे ऐप से ठग आपकी स्क्रीन और OTP देख सकता है। असली कस्टमर केयर को इनकी ज़रूरत नहीं होती।",
  },
  {
    id: "apk",
    weight: 0.7,
    patterns: [
      /\.(apk|exe|scr|msi|mobileconfig)\b/i,
      /\b(download|install)\b[^.\n]{0,40}\b(this|the|our|given|new)?\s*(app|apk|application|profile|certificate|update)\b[^.\n]{0,30}\b(link|below|here|attached|from)\b/i,
    ],
    title: "Asks you to install an app or file from a link",
    titleHi: "लिंक से ऐप डालने को कहा गया है",
    why: "Apps and files sent by link (.apk, .exe, iPhone “profiles”) can read your texts and codes. Install apps only from the official app store.",
    whyHi: ".apk फ़ाइल वाले ऐप आपके SMS और OTP पढ़ लेते हैं। ऐप केवल Play Store से डालें।",
  },
  {
    id: "wrong-transfer",
    weight: 0.5,
    type: "upi",
    patterns: [
      /\b(sent|transferred|credited|paid)\b[^.\n]{0,40}\b(by mistake|wrongly|accidentally|galti se|in error)\b/i,
      /\b(accidentally|mistakenly) (sent|paid|transferred)\b/i,
      /\b(please|kindly|pls)\b[^.\n]{0,20}\b(return|refund|send (it )?back|wapas)\b[^.\n]{0,40}\b(money|amount|payment|paise|it)\b/i,
    ],
    title: "Says money was sent to you by mistake",
    titleHi: "“गलती से पैसे भेज दिए” कहा गया है",
    why: "Check your bank app, not the message. Fake “credit” texts, and real payments made with stolen cards, are used to make you send your own money back.",
    whyHi: "SMS पर नहीं, अपने बैंक ऐप में देखें। नकली “क्रेडिट” SMS से असली पैसे वापस मँगवाए जाते हैं।",
  },
  {
    id: "irreversible-pay",
    weight: 0.5,
    patterns: [
      /\b(pay|send|transfer|deposit)\b[^.\n]{0,30}\b(by|with|in|via|through|using) (bitcoin|crypto|usdt|tether|western union|moneygram|wire transfer|zelle|venmo|cash app|e-?transfer)\b/i,
      /\b(zelle|venmo|cash app)\b[^.\n]{0,50}\b(upgrade|business account|limit)\b[^.\n]{0,40}\b(pay|send|fee)\b/i,
    ],
    title: "Wants a payment that can't be reversed",
    titleHi: "ऐसा भुगतान माँगा गया जो वापस नहीं होता",
    why: "Crypto, wires and instant payment apps can't be clawed back, which is why scammers ask for them. Real businesses offer protected ways to pay.",
    whyHi: "क्रिप्टो या वायर ट्रांसफ़र वापस नहीं होते, इसलिए ठग इन्हें माँगते हैं।",
  },
  {
    id: "secrecy",
    weight: 0.45,
    type: "digital-arrest",
    patterns: [
      /\b(don'?t|do not|never)\s+(tell|inform|share this with)\s+(anyone|anybody|your family|family|police|bank|the bank|your bank)\b/i,
      /\b(keep (this|it) (secret|confidential|between us)|kisi ko mat batana)\b/i,
      /किसी को (मत|न) बताना/,
    ],
    title: "Tells you to keep it secret",
    titleHi: "बात छुपाने को कहा गया है",
    why: "Scammers cut you off from family and the bank so nobody can warn you. Always tell someone you trust.",
    whyHi: "ठग आपको परिवार और बैंक से दूर रखते हैं ताकि कोई आपको सावधान न कर सके। किसी भरोसेमंद को ज़रूर बताएँ।",
  },
  {
    id: "sextortion",
    weight: 0.7,
    type: "sextortion",
    patterns: [
      /\b(your (video|photos?)|nude|private video|obscene|intimate|webcam)\b[^\n]{0,80}\b(viral|upload|leak|publish|(send|sent|share|shared|forward)(\s+it)? to (all )?(your )?(family|contacts|friends))/i,
      /\b(i (have )?(hacked|recorded|installed)|i know your password)\b[^\n]{0,120}\b(bitcoin|btc|pay|wallet|48 hours|contacts)\b/i,
    ],
    title: "Threatens to leak a private video or photo",
    titleHi: "निजी वीडियो या फ़ोटो लीक करने की धमकी",
    why: "Don't pay: paying only brings more demands. Mass e-mails claiming “I hacked your webcam” are bluffs. Stop replying, keep the messages and report it.",
    whyHi: "पैसे न दें: इससे माँगें और बढ़ती हैं। जवाब देना बंद करें, सबूत रखें और शिकायत करें।",
  },
  {
    id: "fake-care",
    weight: 0.4,
    type: "customer-care",
    patterns: [
      /\b(customer care|customer service|helpline|support team|refund department|cashback team|fraud (team|department))\b[^.\n]{0,40}\b(call|contact|whatsapp|reach|dial)\b[^.\n]{0,25}(\+?\d[\dx\s-]{8,})/i,
      /\b(if (this|it) (was not|wasn'?t) you|didn'?t (make|authori[sz]e) this)\b[^.\n]{0,40}\b(call|dial)\b[^.\n]{0,20}(\+?\d[\d\s()-]{8,})/i,
      /\b(share|sharing) (your )?screen\b/i,
    ],
    title: "Gives you a “support” number to call",
    titleHi: "कॉल करने के लिए “कस्टमर केयर” नंबर दिया गया है",
    why: "A phone number inside a warning message is a common trap: the person who answers is the scammer. Use the number on your card or the company's own website.",
    whyHi: "नकली हेल्पलाइन नंबर आम जाल हैं। नंबर कंपनी की अपनी वेबसाइट या ऐप से लें।",
  },
  {
    id: "chat-app-contact",
    weight: 0.25,
    patterns: [/\b(whatsapp|telegram|signal)\b[^.\n]{0,25}(\+?\d[\d\s-]{8,}|t\.me\/|wa\.me\/)/i, /\b(wa\.me|t\.me)\/\S+/i],
    title: "Moves you to WhatsApp, Telegram or Signal",
    titleHi: "WhatsApp या Telegram पर बुलाया गया है",
    why: "Scammers move chats to apps where they are harder to trace. Banks and governments don't do this.",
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

export const RULE_COUNT = RULES.length;
export const RULE_IDS = RULES.map((r) => r.id);

/** Signs that a message is an ordinary, genuine notification. */
export function findSafeSignals(text: string): string[] {
  const out: string[] = [];
  if (/\b(do not|don't|never)\s+share\b[^.\n]{0,30}\b(otp|pin|password|code|it)\b/i.test(text) || /(साझा न करें|शेयर न करें)/.test(text) || NEVER.test(text))
    out.push("Says “do not share this code”, like real bank and app messages do.");
  if (/\b(debited|credited|purchase|transaction|payment)\b[^.\n]{0,60}\b(a\/c|account|ac|card)\b[^.\n]{0,25}(ending( in)? ?\d{4}|(x+|\*+)\d{3,4})/i.test(text))
    out.push("Looks like a normal account alert with a masked card or account number.");
  if (/\bnot you\?|if not done by you|call the number on the back of your card|if (this|it) wasn'?t you,? (open|use) (the|your) app\b/i.test(text))
    out.push("Points you to your card or app, not to a number or link in the message.");
  if (/\breply stop\b|\btext stop\b|\bstop to (opt out|cancel|unsubscribe)\b/i.test(text)) out.push("Includes a normal opt-out (“Reply STOP”).");
  return out;
}
