import type { RegionId } from "./types";

/**
 * What Unbait knows about each region: where real organisations live on the
 * web, how their texts arrive, and who to call. Reporting facts were checked
 * against each authority's own site in December 2026 (see README, Sources).
 */

export interface Step {
  en: string;
  hi?: string;
  url?: string;
  tel?: string;
}

export interface Region {
  id: RegionId;
  name: string;
  nameHi: string;
  flag: string;
  /** Calling codes that count as "local" for this region. */
  callingCodes: string[];
  /** Domain endings only real government bodies can use. */
  gov: string[];
  govLabel: string;
  /** Brands scammers copy most often here, with their real domains. */
  brands: Record<string, string[]>;
  emergency: string;
  /** The single most useful number or site when money is gone. */
  hotline: { label: string; tel?: string; url?: string };
  /** Money lost, or a code or card shared. Most urgent first. */
  lost: Step[];
  /** Nothing lost: report and block. */
  notLost: Step[];
  /** Where to forward a scam text, if the region has one. */
  forwardText?: string;
  /** How real organisations' texts look here. */
  senderRule: string;
  rules: string[];
  timeZones: RegExp;
}

/** Brands copied everywhere, with their real domains. */
export const GLOBAL_BRANDS: Record<string, string[]> = {
  paypal: ["paypal.com", "paypal.me"],
  apple: ["apple.com", "icloud.com"],
  icloud: ["icloud.com", "apple.com"],
  microsoft: ["microsoft.com", "live.com", "outlook.com", "office.com", "microsoftonline.com", "microsoft365.com"],
  outlook: ["outlook.com", "live.com", "microsoft.com"],
  office365: ["office.com", "microsoft.com", "microsoftonline.com"],
  google: ["google.com", "gmail.com", "youtube.com", "goo.gl", "g.co"],
  gmail: ["gmail.com", "google.com"],
  amazon: ["amazon.com", "amazon.in", "amazon.co.uk", "amazon.de", "amazon.fr", "amazon.es", "amazon.it", "amazon.ca", "amazon.com.au", "amazon.sg", "amazon.ae", "amazon.nl", "amzn.to", "a.co"],
  netflix: ["netflix.com"],
  facebook: ["facebook.com", "fb.com", "meta.com"],
  instagram: ["instagram.com"],
  whatsapp: ["whatsapp.com", "wa.me"],
  meta: ["meta.com", "facebook.com"],
  dhl: ["dhl.com", "dhl.de", "dhl.co.uk"],
  fedex: ["fedex.com"],
  ups: ["ups.com"],
  binance: ["binance.com"],
  coinbase: ["coinbase.com"],
  ebay: ["ebay.com", "ebay.co.uk", "ebay.de", "ebay.com.au", "ebay.ca", "ebay.fr"],
  docusign: ["docusign.com", "docusign.net"],
  linkedin: ["linkedin.com"],
  spotify: ["spotify.com"],
  steam: ["steampowered.com", "steamcommunity.com"],
  wise: ["wise.com"],
  revolut: ["revolut.com"],
  booking: ["booking.com"],
  airbnb: ["airbnb.com"],
  tiktok: ["tiktok.com"],
  telegram: ["telegram.org", "t.me"],
  dropbox: ["dropbox.com"],
  adobe: ["adobe.com"],
  norton: ["norton.com"],
  mcafee: ["mcafee.com"],
  aramex: ["aramex.com"],
};

export const REGIONS: Record<RegionId, Region> = {
  IN: {
    id: "IN",
    name: "India",
    nameHi: "भारत",
    flag: "🇮🇳",
    callingCodes: ["91"],
    gov: ["gov.in", "nic.in", "bank.in"],
    govLabel: ".gov.in",
    brands: {
      sbi: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "yonosbi.com"],
      hdfc: ["hdfcbank.com", "hdfc.bank.in", "hdfcsec.com"],
      icici: ["icicibank.com", "icici.bank.in"],
      axis: ["axisbank.com", "axis.bank.in"],
      kotak: ["kotak.com", "kotak.bank.in"],
      pnb: ["pnbindia.in", "pnb.bank.in"],
      paytm: ["paytm.com", "paytmbank.com"],
      phonepe: ["phonepe.com"],
      gpay: ["pay.google.com", "google.com"],
      npci: ["npci.org.in", "bhimupi.org.in"],
      irctc: ["irctc.co.in"],
      indiapost: ["indiapost.gov.in"],
      aadhaar: ["uidai.gov.in"],
      aadhar: ["uidai.gov.in"],
      uidai: ["uidai.gov.in"],
      incometax: ["incometax.gov.in"],
      epfo: ["epfindia.gov.in"],
      flipkart: ["flipkart.com"],
      bescom: ["bescom.co.in"],
      tatapower: ["tatapower.com"],
      bses: ["bsesdelhi.com"],
      jio: ["jio.com"],
      airtel: ["airtel.in"],
      rbi: ["rbi.org.in"],
      parivahan: ["parivahan.gov.in"],
      echallan: ["echallan.parivahan.gov.in"],
      bluedart: ["bluedart.com"],
    },
    emergency: "112",
    hotline: { label: "1930 cyber fraud helpline", tel: "1930", url: "https://cybercrime.gov.in/" },
    lost: [
      { en: "Call 1930, the national cyber fraud helpline. The first hour matters most.", hi: "1930 पर कॉल करें, यह राष्ट्रीय साइबर फ्रॉड हेल्पलाइन है। पहला घंटा सबसे अहम है।", tel: "1930" },
      { en: "Call your bank on the number on your card and block the card or UPI.", hi: "कार्ड पर लिखे नंबर से बैंक को कॉल करें और कार्ड या UPI बंद कराएँ।" },
      { en: "File a complaint at cybercrime.gov.in.", hi: "cybercrime.gov.in पर शिकायत दर्ज करें।", url: "https://cybercrime.gov.in/" },
    ],
    notLost: [
      { en: "Report the number on Chakshu (Sanchar Saathi) so it can be blocked.", hi: "नंबर की शिकायत चक्षु (संचार साथी) पर करें ताकि वह बंद हो सके।", url: "https://sancharsaathi.gov.in/sfc/" },
      { en: "Block the sender, delete the message and warn your family.", hi: "भेजने वाले को ब्लॉक करें, संदेश हटाएँ और परिवार को बताएँ।" },
    ],
    senderRule: "Business SMS senders end in -P (promotional), -S (service), -T (transactional) or -G (government).",
    rules: [
      "Never share an OTP, PIN, CVV or password. Nobody genuine asks.",
      "You never need a UPI PIN or a QR scan to receive money.",
      "There is no “digital arrest”. Police don't arrest you on a video call.",
      "Business SMS senders end in -S, -T, -G or -P. A bank warning from a 10-digit mobile is fake.",
    ],
    timeZones: /^(Asia\/(Calcutta|Kolkata))$/,
  },
  US: {
    id: "US",
    name: "United States",
    nameHi: "अमेरिका",
    flag: "🇺🇸",
    callingCodes: ["1"],
    gov: ["gov", "mil", "fed.us"],
    govLabel: ".gov",
    brands: {
      usps: ["usps.com"],
      irs: ["irs.gov"],
      ssa: ["ssa.gov"],
      medicare: ["medicare.gov"],
      ezpass: ["e-zpassny.com", "ezpassnj.com", "e-zpassiag.com", "ezpassva.com", "ezpassmd.com", "ezpassde.com", "paturnpike.com"],
      sunpass: ["sunpass.com"],
      fastrak: ["bayareafastrak.org", "thetollroads.com"],
      txtag: ["txtag.org"],
      chase: ["chase.com"],
      wellsfargo: ["wellsfargo.com"],
      bankofamerica: ["bankofamerica.com", "bofa.com"],
      citi: ["citi.com", "citibank.com"],
      capitalone: ["capitalone.com"],
      venmo: ["venmo.com"],
      zelle: ["zellepay.com"],
      cashapp: ["cash.app"],
      verizon: ["verizon.com"],
      tmobile: ["t-mobile.com"],
      geeksquad: ["bestbuy.com", "geeksquad.com"],
      walmart: ["walmart.com"],
      costco: ["costco.com"],
    },
    emergency: "911",
    hotline: { label: "ReportFraud.ftc.gov", url: "https://reportfraud.ftc.gov/" },
    lost: [
      { en: "Call your bank or card company's fraud line (the number on your card) and ask them to stop or reverse the payment.", hi: "अपने बैंक या कार्ड कंपनी की फ्रॉड लाइन (कार्ड पर लिखा नंबर) पर कॉल करें और भुगतान रुकवाएँ।" },
      { en: "Report it to the FTC at ReportFraud.ftc.gov.", hi: "FTC को ReportFraud.ftc.gov पर बताएँ।", url: "https://reportfraud.ftc.gov/" },
      { en: "If it happened online, also file at the FBI's IC3.gov.", hi: "ऑनलाइन हुआ हो तो FBI के IC3.gov पर भी शिकायत करें।", url: "https://www.ic3.gov/" },
      { en: "Shared your Social Security number? Make a recovery plan at IdentityTheft.gov.", hi: "Social Security नंबर दे दिया? IdentityTheft.gov पर योजना बनाएँ।", url: "https://www.identitytheft.gov/" },
    ],
    notLost: [
      { en: "Forward the text to 7726 (SPAM) so your carrier can block it, then delete it.", hi: "टेक्स्ट को 7726 (SPAM) पर फ़ॉरवर्ड करें, फिर हटा दें।", tel: "7726" },
      { en: "Report it at ReportFraud.ftc.gov.", hi: "ReportFraud.ftc.gov पर रिपोर्ट करें।", url: "https://reportfraud.ftc.gov/" },
    ],
    forwardText: "7726",
    senderRule: "Real companies text from 5–6 digit short codes. Toll and parcel texts from an email address or a random 10-digit number are a classic scam.",
    rules: [
      "Government agencies never ask for payment by gift card, crypto, wire or a Bitcoin ATM.",
      "Toll agencies and USPS don't text links asking for a small fee.",
      "Never read out a code that was texted to you. That code is the key to your account.",
      "If a call says it's your bank, hang up and call the number on your card.",
    ],
    timeZones: /^America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Indiana|Kentucky|Boise|Juneau|Sitka|Adak|Nome|Menominee|North_Dakota)|^Pacific\/Honolulu$/,
  },
  GB: {
    id: "GB",
    name: "United Kingdom",
    nameHi: "ब्रिटेन",
    flag: "🇬🇧",
    callingCodes: ["44"],
    gov: ["gov.uk", "police.uk", "nhs.uk", "nhs.net", "mod.uk", "parliament.uk"],
    govLabel: ".gov.uk",
    brands: {
      royalmail: ["royalmail.com"],
      evri: ["evri.com"],
      dpd: ["dpd.co.uk"],
      hmrc: ["gov.uk"],
      dvla: ["gov.uk"],
      nhs: ["nhs.uk"],
      barclays: ["barclays.co.uk", "barclays.com"],
      hsbc: ["hsbc.co.uk", "hsbc.com"],
      lloyds: ["lloydsbank.com"],
      natwest: ["natwest.com"],
      santander: ["santander.co.uk"],
      monzo: ["monzo.com"],
      halifax: ["halifax.co.uk"],
      nationwide: ["nationwide.co.uk"],
      tvlicensing: ["tvlicensing.co.uk"],
      vodafone: ["vodafone.co.uk"],
    },
    emergency: "999",
    hotline: { label: "Report Fraud 0300 123 2040", tel: "03001232040", url: "https://www.reportfraud.police.uk/" },
    lost: [
      { en: "Call 159 to reach your bank's fraud team safely, or the number on your card.", hi: "बैंक की फ्रॉड टीम तक सुरक्षित पहुँचने के लिए 159 पर या कार्ड पर लिखे नंबर पर कॉल करें।", tel: "159" },
      { en: "Report it to Report Fraud (England, Wales, Northern Ireland) at reportfraud.police.uk or 0300 123 2040. In Scotland call Police Scotland on 101.", hi: "Report Fraud पर रिपोर्ट करें: reportfraud.police.uk या 0300 123 2040. स्कॉटलैंड में 101.", url: "https://www.reportfraud.police.uk/", tel: "03001232040" },
    ],
    notLost: [
      { en: "Forward scam texts to 7726, then delete them.", hi: "स्कैम टेक्स्ट 7726 पर फ़ॉरवर्ड करें, फिर हटाएँ।", tel: "7726" },
      { en: "Forward scam emails to report@phishing.gov.uk.", hi: "स्कैम ईमेल report@phishing.gov.uk पर भेजें।", url: "mailto:report@phishing.gov.uk" },
    ],
    forwardText: "7726",
    senderRule: "Banks and Royal Mail text from a named sender, never from an 07 mobile number.",
    rules: [
      "Your bank will never ask you to move money to a “safe account”.",
      "HMRC doesn't text about tax refunds with a link.",
      "Not sure a call is real? Hang up and call 159.",
      "Never read out a code from a text, even to “your bank”.",
    ],
    timeZones: /^Europe\/(London|Belfast)$/,
  },
  EU: {
    id: "EU",
    name: "European Union",
    nameHi: "यूरोपीय संघ",
    flag: "🇪🇺",
    callingCodes: ["30", "31", "32", "33", "34", "351", "352", "353", "356", "357", "358", "359", "36", "370", "371", "372", "385", "386", "39", "40", "420", "421", "43", "45", "46", "48", "49"],
    gov: ["europa.eu", "gouv.fr", "bund.de", "gob.es", "gov.it", "overheid.nl", "rijksoverheid.nl", "gov.ie", "gov.pl", "gv.at", "belgium.be", "gov.pt", "government.se", "gov.gr", "valtioneuvosto.fi", "gov.cz"],
    govLabel: ".gouv.fr, .bund.de, .gob.es, .gov.it, europa.eu…",
    brands: {
      laposte: ["laposte.fr"],
      colissimo: ["colissimo.fr", "laposte.fr"],
      chronopost: ["chronopost.fr"],
      ameli: ["ameli.fr"],
      impots: ["impots.gouv.fr"],
      antai: ["antai.gouv.fr"],
      deutschepost: ["deutschepost.de"],
      sparkasse: ["sparkasse.de"],
      postnl: ["postnl.nl"],
      ing: ["ing.com", "ing.nl", "ing.de", "ing.es", "ing.be"],
      bnp: ["bnpparibas", "bnpparibas.com", "mabanque.bnpparibas"],
      bbva: ["bbva.es", "bbva.com"],
      caixabank: ["caixabank.es"],
      correos: ["correos.es"],
      poste: ["poste.it"],
      intesa: ["intesasanpaolo.com"],
      n26: ["n26.com"],
      bunq: ["bunq.com"],
      anpost: ["anpost.com"],
      bpost: ["bpost.be"],
    },
    emergency: "112",
    hotline: { label: "Your national police (online report)" },
    lost: [
      { en: "Call your bank's fraud line now and ask them to stop or recall the transfer.", hi: "अभी अपने बैंक की फ्रॉड लाइन पर कॉल करें और ट्रांसफ़र रुकवाएँ।" },
      { en: "File a report with your national police. France: 17cyber.gouv.fr. Spain: INCIBE helpline 017. Italy: commissariatodips.it. Netherlands: fraudehelpdesk.nl. Germany: your state police's Onlinewache.", hi: "अपनी राष्ट्रीय पुलिस को रिपोर्ट करें (फ्रांस 17cyber.gouv.fr, स्पेन 017, इटली commissariatodips.it, नीदरलैंड fraudehelpdesk.nl, जर्मनी Onlinewache)।" },
    ],
    notLost: [
      { en: "France: forward scam texts to 33700 and scam emails to Signal Spam.", hi: "फ्रांस: स्कैम टेक्स्ट 33700 पर भेजें।", tel: "33700", url: "https://www.signal-spam.fr/" },
      { en: "Elsewhere: use your phone's “Report junk”, block the sender and delete it.", hi: "दूसरी जगह: फ़ोन में “Report junk” से रिपोर्ट करें और ब्लॉक करें।" },
    ],
    senderRule: "Banks, post and tax offices text from a named sender. A “parcel fee” or “tax refund” text from a foreign mobile number is a scam.",
    rules: [
      "Your bank will never ask you to read out a code or approve a payment you didn't start.",
      "Parcel and customs fees are never paid through a text link.",
      "Tax offices don't send refunds by text or email link.",
      "Calls from “Europol” or “Interpol” asking for money are always fake.",
    ],
    timeZones: /^Europe\/(Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Dublin|Lisbon|Stockholm|Copenhagen|Helsinki|Warsaw|Prague|Budapest|Athens|Bucharest|Sofia|Zagreb|Ljubljana|Bratislava|Vilnius|Riga|Tallinn|Luxembourg|Malta|Nicosia)$|^Atlantic\/(Canary|Madeira|Azores)$/,
  },
  CA: {
    id: "CA",
    name: "Canada",
    nameHi: "कनाडा",
    flag: "🇨🇦",
    callingCodes: ["1"],
    gov: ["gc.ca", "canada.ca"],
    govLabel: "canada.ca or .gc.ca",
    brands: {
      canadapost: ["canadapost-postescanada.ca", "canadapost.ca"],
      cra: ["canada.ca", "cra-arc.gc.ca"],
      servicecanada: ["canada.ca"],
      rbc: ["rbc.com", "rbcroyalbank.com"],
      scotiabank: ["scotiabank.com"],
      bmo: ["bmo.com"],
      cibc: ["cibc.com"],
      interac: ["interac.ca"],
      etr407: ["407etr.com"],
      rogers: ["rogers.com"],
      bell: ["bell.ca"],
    },
    emergency: "911",
    hotline: { label: "Canadian Anti-Fraud Centre 1-888-495-8501", tel: "18884958501", url: "https://reportcyberandfraud.canada.ca/" },
    lost: [
      { en: "Call your bank or card company's fraud line right away.", hi: "तुरंत अपने बैंक या कार्ड कंपनी की फ्रॉड लाइन पर कॉल करें।" },
      { en: "Report to your local police and at reportcyberandfraud.canada.ca, or call the Canadian Anti-Fraud Centre on 1-888-495-8501.", hi: "स्थानीय पुलिस और reportcyberandfraud.canada.ca पर रिपोर्ट करें, या 1-888-495-8501 पर कॉल करें।", url: "https://reportcyberandfraud.canada.ca/", tel: "18884958501" },
      { en: "Ask Equifax and TransUnion to add a fraud alert to your credit file.", hi: "Equifax और TransUnion से क्रेडिट फ़ाइल पर फ्रॉड अलर्ट लगवाएँ।" },
    ],
    notLost: [
      { en: "Forward scam texts to 7726, then delete them.", hi: "स्कैम टेक्स्ट 7726 पर फ़ॉरवर्ड करें, फिर हटाएँ।", tel: "7726" },
      { en: "You can still report it, even with no loss, at reportcyberandfraud.canada.ca.", hi: "नुकसान न हो तब भी reportcyberandfraud.canada.ca पर रिपोर्ट कर सकते हैं।", url: "https://reportcyberandfraud.canada.ca/" },
    ],
    forwardText: "7726",
    senderRule: "Government of Canada sites start with canada.ca or end in .gc.ca. Watch for hyphens like “-gc-ca”.",
    rules: [
      "The CRA never asks for payment by gift card, crypto or e-transfer to a stranger.",
      "Canada Post doesn't text links asking for a redelivery fee.",
      "The Anti-Fraud Centre never calls you to ask for money.",
      "Hang up on “your bank” and call the number on your card.",
    ],
    timeZones: /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit)$/,
  },
  AU: {
    id: "AU",
    name: "Australia",
    nameHi: "ऑस्ट्रेलिया",
    flag: "🇦🇺",
    callingCodes: ["61"],
    gov: ["gov.au"],
    govLabel: ".gov.au",
    brands: {
      auspost: ["auspost.com.au"],
      mygov: ["my.gov.au", "servicesaustralia.gov.au"],
      ato: ["ato.gov.au"],
      linkt: ["linkt.com.au"],
      commbank: ["commbank.com.au"],
      westpac: ["westpac.com.au"],
      anz: ["anz.com.au", "anz.com"],
      nab: ["nab.com.au"],
      telstra: ["telstra.com.au"],
      optus: ["optus.com.au"],
      medicare: ["servicesaustralia.gov.au"],
    },
    emergency: "000",
    hotline: { label: "IDCARE 1800 595 160", tel: "1800595160", url: "https://www.scamwatch.gov.au/report-a-scam" },
    lost: [
      { en: "Call your bank now and ask them to stop the payment.", hi: "अभी अपने बैंक को कॉल करें और भुगतान रुकवाएँ।" },
      { en: "Report it to ReportCyber (cyber.gov.au). Reports can go to police.", hi: "ReportCyber (cyber.gov.au) पर रिपोर्ट करें।", url: "https://www.cyber.gov.au/report-and-recover/report" },
      { en: "Call IDCARE on 1800 595 160 for a free plan to protect your identity.", hi: "पहचान बचाने की मुफ़्त योजना के लिए IDCARE 1800 595 160 पर कॉल करें।", tel: "1800595160" },
    ],
    notLost: [
      { en: "Report it to Scamwatch to help warn others, even with no loss.", hi: "Scamwatch पर रिपोर्ट करें, भले नुकसान न हुआ हो।", url: "https://www.scamwatch.gov.au/report-a-scam" },
      { en: "Block the sender and delete the message.", hi: "भेजने वाले को ब्लॉक करें और संदेश हटाएँ।" },
    ],
    senderRule: "Since 1 July 2026, texts from unregistered brand names show as “Unverified”. Treat any “Unverified” text as a likely scam.",
    rules: [
      "A text labelled “Unverified” is not from the brand it names.",
      "myGov, the ATO and Linkt don't text links asking you to sign in or pay.",
      "Your bank will never ask you to move money to keep it safe.",
      "Never read out a code from a text.",
    ],
    timeZones: /^Australia\//,
  },
  SG: {
    id: "SG",
    name: "Singapore",
    nameHi: "सिंगापुर",
    flag: "🇸🇬",
    callingCodes: ["65"],
    gov: ["gov.sg"],
    govLabel: ".gov.sg",
    brands: {
      singpost: ["singpost.com"],
      singpass: ["singpass.gov.sg"],
      dbs: ["dbs.com.sg", "dbs.com"],
      posb: ["posb.com.sg"],
      ocbc: ["ocbc.com"],
      uob: ["uobgroup.com", "uob.com.sg"],
      lta: ["lta.gov.sg"],
      iras: ["iras.gov.sg"],
      cpf: ["cpf.gov.sg"],
      ica: ["ica.gov.sg"],
      shopee: ["shopee.sg"],
      carousell: ["carousell.sg", "carousell.com"],
    },
    emergency: "999",
    hotline: { label: "ScamShield helpline 1799", tel: "1799", url: "https://www.scamshield.gov.sg/" },
    lost: [
      { en: "Call your bank's 24-hour fraud hotline now and freeze your accounts.", hi: "अभी बैंक की 24 घंटे फ्रॉड हॉटलाइन पर कॉल करें और खाते फ़्रीज़ कराएँ।" },
      { en: "File a police report online.", hi: "ऑनलाइन पुलिस रिपोर्ट दर्ज करें।", url: "https://eservices1.police.gov.sg/phub/eservices/homepage" },
      { en: "Call the ScamShield helpline on 1799 for advice.", hi: "सलाह के लिए ScamShield हेल्पलाइन 1799 पर कॉल करें।", tel: "1799" },
    ],
    notLost: [
      { en: "Not sure? Check with the ScamShield helpline on 1799 or scamshield.gov.sg.", hi: "पक्का नहीं? ScamShield 1799 या scamshield.gov.sg से पूछें।", tel: "1799", url: "https://www.scamshield.gov.sg/" },
      { en: "Report and block the sender in the ScamShield app.", hi: "ScamShield ऐप में भेजने वाले को रिपोर्ट और ब्लॉक करें।" },
    ],
    senderRule: "Government texts come from the “gov.sg” sender. Unregistered senders show as “Likely-SCAM”.",
    rules: [
      "Government officials never ask you to transfer money or share bank log-ins over a call.",
      "A text from “Likely-SCAM” is not from the brand it names.",
      "Never share your Singpass details or approve a Singpass request you didn't start.",
      "Install apps only from the official app stores.",
    ],
    timeZones: /^Asia\/Singapore$/,
  },
  AE: {
    id: "AE",
    name: "United Arab Emirates",
    nameHi: "संयुक्त अरब अमीरात",
    flag: "🇦🇪",
    callingCodes: ["971"],
    gov: ["gov.ae", "u.ae"],
    govLabel: ".gov.ae",
    brands: {
      emiratespost: ["emiratespost.ae"],
      uaepass: ["uaepass.ae"],
      icp: ["icp.gov.ae"],
      emiratesnbd: ["emiratesnbd.com"],
      adcb: ["adcb.com"],
      bankfab: ["bankfab.com"],
      mashreq: ["mashreq.com"],
      salik: ["salik.ae"],
      etisalat: ["etisalat.ae", "eand.com"],
      rta: ["rta.ae"],
      dewa: ["dewa.gov.ae"],
    },
    emergency: "999",
    hotline: { label: "Dubai Police eCrime / Abu Dhabi Aman 800 2626", tel: "8002626", url: "https://www.ecrime.ae/" },
    lost: [
      { en: "Call your bank's 24-hour fraud line to freeze the card or stop the transfer.", hi: "कार्ड फ़्रीज़ करने या ट्रांसफ़र रोकने के लिए बैंक की 24 घंटे फ्रॉड लाइन पर कॉल करें।" },
      { en: "Dubai and other emirates: report on the eCrime platform (ecrime.ae). Abu Dhabi: call Aman on 800 2626.", hi: "दुबई: ecrime.ae पर रिपोर्ट करें। अबू धाबी: Aman 800 2626 पर कॉल करें।", url: "https://www.ecrime.ae/", tel: "8002626" },
    ],
    notLost: [
      { en: "Block the number and report it on the eCrime platform.", hi: "नंबर ब्लॉक करें और eCrime प्लेटफ़ॉर्म पर रिपोर्ट करें।", url: "https://www.ecrime.ae/" },
    ],
    senderRule: "Banks and government send texts from named senders. A “fine” or “parcel fee” from a mobile number is a scam.",
    rules: [
      "Police and government never collect fines through a text link.",
      "Never share your UAE Pass, card PIN or a code with a caller.",
      "Banks will never ask you to update your Emirates ID by phone.",
      "Install apps only from the official app stores.",
    ],
    timeZones: /^Asia\/Dubai$/,
  },
};

const NICE: Record<string, string> = {
  paypal: "PayPal", ezpass: "E-ZPass", sunpass: "SunPass", fastrak: "FasTrak", txtag: "TxTag", wellsfargo: "Wells Fargo", bankofamerica: "Bank of America",
  capitalone: "Capital One", cashapp: "Cash App", tmobile: "T-Mobile", geeksquad: "Geek Squad", royalmail: "Royal Mail", tvlicensing: "TV Licensing",
  canadapost: "Canada Post", servicecanada: "Service Canada", etr407: "407 ETR", auspost: "Australia Post", mygov: "myGov", commbank: "CommBank",
  singpost: "SingPost", singpass: "Singpass", emiratespost: "Emirates Post", uaepass: "UAE Pass", emiratesnbd: "Emirates NBD", bankfab: "FAB",
  laposte: "La Poste", deutschepost: "Deutsche Post", postnl: "PostNL", anpost: "An Post", indiapost: "India Post", incometax: "Income Tax Department",
  phonepe: "PhonePe", gpay: "Google Pay", tatapower: "Tata Power", icloud: "iCloud", office365: "Office 365", linkedin: "LinkedIn", tiktok: "TikTok",
  docusign: "DocuSign", whatsapp: "WhatsApp", youtube: "YouTube", bluedart: "Blue Dart", echallan: "e-Challan", ebay: "eBay",
};
/** A brand key as people write it: "paypal" → "PayPal", "usps" → "USPS". */
export function brandName(key: string): string {
  return NICE[key] ?? (key.length <= 4 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1));
}

export const REGION_IDS = Object.keys(REGIONS) as RegionId[];

/** Guess the region from the device's time zone, falling back to the browser language. */
export function detectRegion(): RegionId {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    for (const r of Object.values(REGIONS)) if (r.timeZones.test(tz)) return r.id;
    const lang = (navigator.language ?? "").toUpperCase();
    const cc = lang.split("-")[1];
    if (cc && cc in REGIONS) return cc as RegionId;
    if (cc === "UK") return "GB";
  } catch {
    /* ignore */
  }
  return "US";
}

/** Every official domain Unbait knows, from every region. */
export const ALL_BRANDS: Record<string, string[]> = (() => {
  const out: Record<string, string[]> = { ...GLOBAL_BRANDS };
  for (const r of Object.values(REGIONS)) for (const [b, d] of Object.entries(r.brands)) out[b] = [...new Set([...(out[b] ?? []), ...d])];
  return out;
})();

export const ALL_GOV = [...new Set(Object.values(REGIONS).flatMap((r) => r.gov))];

/** Regions whose government domains a host belongs to. */
export function govRegionOf(host: string): RegionId | null {
  for (const r of Object.values(REGIONS)) if (r.gov.some((g) => host === g || host.endsWith("." + g))) return r.id;
  return null;
}
