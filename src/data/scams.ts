import type { ScamType } from "../engine/types";

export interface ScamInfo {
  type: ScamType;
  name: string;
  nameHi: string;
  icon: string;
  how: string;
  signs: string[];
  doThis: string[];
  /** Example messages, written to match public advisories. Used for teaching and for the AI's pattern library. */
  examples: string[];
}

export const SCAMS: ScamInfo[] = [
  {
    type: "kyc",
    name: "Fake KYC / account blocked",
    nameHi: "नकली KYC / खाता बंद",
    icon: "🏦",
    how: "A message says your bank account, card or SIM will be blocked unless you “update KYC” through a link. The link is a copy of your bank's site that steals your login and OTP.",
    signs: ["Link to a site that is not your bank's real domain", "Threat to block your account today", "Sent from a mobile number, not a bank header"],
    doThis: ["Do not open the link", "Open your bank's own app or visit the branch", "Report the message on Chakshu (sancharsaathi.gov.in)"],
    examples: [
      "Dear customer your SBI account will be blocked today. Update your PAN card KYC immediately at sbi-kyc-update.in",
      "HDFC: Your NetBanking is suspended due to incomplete KYC. Click hdfc-verify.top to reactivate within 24 hours.",
      "Your YONO account has been deactivated. Please update your Aadhaar link here bit.ly/yono-kyc",
      "Aapka bank khata aaj band ho jayega. KYC turant update karein: kyc-sbi.xyz",
      "Your debit card is blocked due to KYC pending. Call our officer on 9876543210 to unblock.",
    ],
  },
  {
    type: "upi",
    name: "UPI collect / QR / refund trick",
    nameHi: "UPI कलेक्ट / QR / रिफ़ंड चाल",
    icon: "📲",
    how: "The scammer says they are sending you money, a refund or a prize, then sends a UPI collect request or a QR code. Approving it or entering your PIN sends your money to them.",
    signs: ["“Enter your PIN to receive”", "“Scan this QR to get the refund”", "“I sent money by mistake, please return”"],
    doThis: ["Never enter your UPI PIN to receive money", "Decline unknown collect requests", "Check your balance in your bank app, not in an SMS"],
    examples: [
      "I have sent you a collect request of Rs 5000 for the OLX item. Please approve it and enter PIN to receive the payment.",
      "Scan this QR code to receive your Rs 2000 cashback reward instantly.",
      "Sir I transferred Rs 10000 to your number by mistake, please send it back to my UPI id rahul.k@ybl",
      "Your refund of Rs 1499 is ready. Approve the payment request on PhonePe to get it credited.",
      "Rs 25,000 credited to your a/c by mistake. Kindly return it urgently, my mother is in hospital.",
    ],
  },
  {
    type: "digital-arrest",
    name: "“Digital arrest” / fake police",
    nameHi: "“डिजिटल अरेस्ट” / नकली पुलिस",
    icon: "🚔",
    how: "Callers pretending to be CBI, customs, police or TRAI say your Aadhaar or a parcel is linked to drugs or money laundering. They keep you on a video call and demand money to “clear your name”.",
    signs: ["Talk of arrest, warrant, drugs or money laundering", "Video call with uniforms and fake documents", "Tells you not to tell your family"],
    doThis: ["Hang up. There is no “digital arrest” in Indian law", "Tell your family", "Report on cybercrime.gov.in or call 1930"],
    examples: [
      "This is Mumbai Police cyber cell. A parcel in your name with drugs was seized by customs. You are under digital arrest, do not disconnect the call.",
      "CBI notice: your Aadhaar is linked to a money laundering case. An arrest warrant is issued. Transfer the amount for verification and do not tell anyone.",
      "TRAI: your mobile number will be disconnected in 2 hours due to illegal activities. Press 9 to talk to the officer.",
      "Enforcement Directorate has registered an FIR against you. Join the video call now and keep this confidential.",
    ],
  },
  {
    type: "job",
    name: "Part-time job / task scam",
    nameHi: "पार्ट-टाइम नौकरी / टास्क ठगी",
    icon: "💼",
    how: "You are paid a little for liking YouTube videos or rating hotels, then moved to a Telegram “task group” where you must pay in to unlock bigger tasks. The money never comes back.",
    signs: ["Earn thousands a day for easy tasks", "Recruiter on WhatsApp or Telegram", "You must pay to “unlock” tasks"],
    doThis: ["Never pay to get a job", "Check the company on its own website", "Report the number on Chakshu"],
    examples: [
      "Part time job: earn Rs 3000 to 8000 daily by liking YouTube videos. Contact HR on WhatsApp +91 98xxxxxx21",
      "Hello, I am Priya from Amazon HR. Work from home, rate products on Google Maps and earn commission. Join our Telegram group.",
      "Complete the prepaid task of Rs 1000 and get Rs 1300 back. VIP merchant task available now.",
      "Ghar baithe kamaye 5000 rupaye roz, bas hotels ko review dena hai. Telegram par judiye.",
    ],
  },
  {
    type: "investment",
    name: "Fake trading / investment group",
    nameHi: "नकली ट्रेडिंग / निवेश ग्रुप",
    icon: "📈",
    how: "A “stock market expert” adds you to a VIP WhatsApp group and an app that shows huge profits. When you try to withdraw, you are asked to pay tax or fees, and the app vanishes.",
    signs: ["Guaranteed or very high returns", "VIP group, IPO allotment, crypto", "App not from a SEBI-registered broker"],
    doThis: ["Only invest through SEBI-registered brokers", "Never move money to an individual's account", "Report on cybercrime.gov.in"],
    examples: [
      "Join our VIP stock tips group and get guaranteed 30% returns monthly. Limited seats, invest now.",
      "Congratulations, you got IPO allotment through our institutional account. Deposit Rs 50000 today to claim your shares.",
      "Double your money in 7 days with our crypto trading app. Assured daily profit of 5%.",
      "Invest just 10000 and earn 3000 daily profit with our expert forex signals.",
    ],
  },
  {
    type: "lottery",
    name: "Prize, lottery or KBC win",
    nameHi: "इनाम, लॉटरी या KBC",
    icon: "🎁",
    how: "You are told you won a car, a lucky draw or KBC money. To release it you must pay a processing fee, GST or customs, again and again.",
    signs: ["A prize for a contest you never entered", "A fee or tax to release it", "Officer on WhatsApp with a logo"],
    doThis: ["Ignore it: you can't win what you didn't enter", "Never pay to get a prize", "Report the number on Chakshu"],
    examples: [
      "Congratulations! Your number won Rs 25 lakh in the KBC lucky draw. Call Rana Pratap on WhatsApp to claim. Pay processing fee of Rs 12500.",
      "You have won a Tata Nexon in our Diwali lucky draw. Pay GST of Rs 9,999 to receive your car.",
      "Bumper prize! You are selected for a cash prize of 5,00,000. Send your bank details and registration fee.",
    ],
  },
  {
    type: "courier",
    name: "Parcel held / courier fee",
    nameHi: "पार्सल रुका / कूरियर फ़ीस",
    icon: "📦",
    how: "A message says your parcel is held for an incomplete address or customs duty. The link asks for a small fee and your card details, which are then misused.",
    signs: ["Parcel you didn't order", "Small re-delivery or customs fee", "Link that isn't the courier's real site"],
    doThis: ["Track parcels only on the courier's own site or app", "Never pay a fee through a link", "Report the message on Chakshu"],
    examples: [
      "India Post: your package is on hold due to incomplete address. Update within 48 hours: indiapost-redelivery.top",
      "FedEx: your shipment has been seized by customs. Pay clearance charges of Rs 4,500 to release it.",
      "Your parcel delivery failed. Pay Rs 25 delivery fee to reschedule: bit.ly/parcel-pay",
    ],
  },
  {
    type: "electricity",
    name: "Electricity bill disconnection",
    nameHi: "बिजली बिल कटौती",
    icon: "💡",
    how: "An SMS from a mobile number says your power will be cut tonight because last month's bill was not updated, and asks you to call an “officer”, who then asks you to install an app or pay.",
    signs: ["Power cut “tonight at 9.30”", "Sent from a mobile number", "Call this officer"],
    doThis: ["Check your bill on your power company's official app or site", "Don't call the number", "Report on Chakshu"],
    examples: [
      "Dear consumer, your electricity power will be disconnected tonight at 9.30 pm because your previous month bill was not updated. Please contact our electricity officer 8xxxxxx123 immediately.",
      "BESCOM: your light connection will be cut today. Update your bill immediately, call 9xxxxxx456.",
      "Aapki bijli aaj raat kaat di jayegi kyunki pichla bill update nahi hua. Turant officer se sampark karein.",
    ],
  },
  {
    type: "loan",
    name: "Instant loan app",
    nameHi: "तुरंत लोन ऐप",
    icon: "💸",
    how: "An app or message offers an instant loan with no documents. It takes a fee, copies your contacts and photos, and later harasses you and your family for much more money.",
    signs: ["Pre-approved, no CIBIL, no documents", "Fee before the loan", "App from a link, not the Play Store"],
    doThis: ["Borrow only from RBI-registered lenders", "Never install loan apps from links", "Report harassment on cybercrime.gov.in"],
    examples: [
      "Pre-approved instant loan of Rs 2,00,000 without documents. No CIBIL check. Download the app: quickcash-loan.apk",
      "Your loan of Rs 50,000 is approved. Pay processing fee of Rs 2,999 to get it credited today.",
    ],
  },
  {
    type: "customer-care",
    name: "Fake customer care / remote app",
    nameHi: "नकली कस्टमर केयर / रिमोट ऐप",
    icon: "🎧",
    how: "You search for a helpline online or get a call from “support”. They ask you to install AnyDesk or a similar app to “fix” a refund, then watch your screen and take your OTPs.",
    signs: ["Asks you to install AnyDesk, TeamViewer or QuickSupport", "Refund that needs your card details", "Helpline number from a random website"],
    doThis: ["Get helpline numbers only from the company's own app or site", "Never install screen-sharing apps for a stranger", "If you did, uninstall it and call your bank"],
    examples: [
      "Your refund is pending. Please install AnyDesk app and share the code so our support team can process it.",
      "Amazon customer care: to cancel the unauthorised order, call our helpline 9xxxxxx789 and share screen.",
    ],
  },
  {
    type: "otp",
    name: "OTP / PIN request",
    nameHi: "OTP / PIN माँगना",
    icon: "🔢",
    how: "Someone pretending to be your bank, a delivery agent or even a friend asks you to read out or forward an OTP. That OTP approves a payment or a login from your account.",
    signs: ["Any request to share an OTP or PIN", "“I sent it to your number by mistake”", "“Just tell me the code to verify”"],
    doThis: ["Never share an OTP with anyone", "If you shared one, call your bank and 1930 now", "Report the number on Chakshu"],
    examples: [
      "Sir I am calling from SBI. To stop your card being blocked please tell me the OTP you just received.",
      "Hi, I accidentally sent my OTP to your number. Please forward it to me.",
      "Delivery agent: please share the OTP sent to your phone to confirm your order address.",
    ],
  },
  {
    type: "sextortion",
    name: "Video-call blackmail",
    nameHi: "वीडियो कॉल ब्लैकमेल",
    icon: "🚫",
    how: "After a video call from a stranger, you get a morphed or recorded video and a threat to send it to your family unless you pay.",
    signs: ["Threat to make a video viral", "Demand for money to delete it", "Fake “police” follow-up call"],
    doThis: ["Do not pay, it only brings more demands", "Stop replying and keep screenshots", "Report on cybercrime.gov.in or call 1930"],
    examples: [
      "I have recorded your private video. Pay Rs 20000 or I will upload it and send it to all your family contacts.",
      "Your obscene video will go viral on YouTube today. Contact this number to delete it.",
    ],
  },
];

/** Ordinary, genuine messages: the AI must learn what “safe” looks like too. */
export const SAFE_EXAMPLES: string[] = [
  "123456 is your OTP for login to your HDFC Bank NetBanking. Do not share it with anyone. -HDFC Bank",
  "Rs 500.00 debited from A/c XX1234 on 12-12-26 to VPA swiggy@icici. Not you? Call 1800 1234. -SBI",
  "Your Amazon order #402-123 has been shipped and will arrive on Thursday.",
  "Hi! Are we still meeting at 6 for dinner? I'll book the table.",
  "Your Jio recharge of Rs 299 is successful. Validity till 15 Jan.",
  "Reminder: your appointment with Dr Mehta is tomorrow at 10:30 am.",
  "Mom: reached home safely, call me when you are free.",
  "Your electricity bill of Rs 1,240 for December is generated. Pay by 5 Jan on the official app.",
  "Your IRCTC ticket PNR 4512345678 is confirmed. Coach B2 seat 34.",
  "Rs 2,000 credited to A/c XX9876 by UPI from RAHUL K. Avl bal Rs 12,450. -ICICI Bank",
  "Class is cancelled today, the assignment deadline is moved to Monday.",
  "Your OTP for Flipkart is 482910. Never share your OTP with anyone, not even Flipkart staff.",
  "Happy birthday! Have a great year ahead.",
  "Your Swiggy order is out for delivery. Track it in the app.",
  "Your credit card statement is ready. Total due Rs 8,450, pay by 20 Dec.",
  "Bhai kal cricket khelne chalega? Subah 7 baje ground pe milte hai.",
];
