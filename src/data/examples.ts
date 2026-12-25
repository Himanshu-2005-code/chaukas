import type { RegionId } from "../engine/types";

export interface Example {
  label: string;
  hi?: string;
  sender: string;
  text: string;
}

/** Real-looking examples for each region: four scams and one genuine message. */
export const EXAMPLES: Record<RegionId, Example[]> = {
  IN: [
    { label: "KYC link", hi: "KYC लिंक", sender: "9812345670", text: "Dear customer your SBI account will be blocked today. Update your PAN card KYC immediately at sbi-kyc-update.in" },
    { label: "Digital arrest", hi: "डिजिटल अरेस्ट", sender: "+92 301 2345678", text: "This is Mumbai Police cyber cell. A parcel in your name with drugs was seized by customs. You are under digital arrest. Do not tell your family and stay on the video call." },
    { label: "Bijli bill", hi: "बिजली बिल", sender: "8123456789", text: "Dear consumer, your electricity power will be disconnected tonight at 9.30 pm because your previous month bill was not updated. Please contact our officer 8123456789 immediately." },
    { label: "UPI refund", hi: "UPI रिफ़ंड", sender: "", text: "Sir your refund of Rs 1499 is ready. Scan this QR code and enter UPI PIN to receive the money in your account." },
    { label: "Real bank OTP", hi: "असली बैंक OTP", sender: "AD-HDFCBK-T", text: "482910 is your OTP for a payment of Rs 1,250 at Swiggy. Do not share this OTP with anyone. -HDFC Bank" },
  ],
  US: [
    { label: "Unpaid toll", sender: "tollservice.ny7@icloud.com", text: "E-ZPass: You have an unpaid toll balance of $4.35. To avoid a late fee of $50, pay at ezpass-tollservice.com today." },
    { label: "USPS parcel", sender: "+63 917 555 0123", text: "USPS: The package could not be delivered due to an incomplete address. Please update your information within 24 hours: usps.com-trackwrd.top" },
    { label: "“Your bank” code", sender: "", text: "This is the Chase fraud department. We're blocking a $900 charge. Please read me the 6 digit code we just texted you to confirm it's you." },
    { label: "Zelle mistake", sender: "(646) 555-0142", text: "Hi, I accidentally sent you $300 on Zelle, it was meant for my landlord. Can you please send it back? So sorry!" },
    { label: "Real card alert", sender: "24273", text: "Chase: A $42.18 purchase at Target was made on your card ending 4417. If this wasn't you, call the number on the back of your card." },
  ],
  GB: [
    { label: "Royal Mail fee", sender: "+44 7911 123456", text: "Royal Mail: your parcel is awaiting a £1.99 redelivery fee. Pay now to reschedule: royalmail-redelivery.info" },
    { label: "HMRC refund", sender: "HMRC-Refund", text: "HMRC: You are due a tax refund of £326.40. Claim it online here: hmrc-refund-claim.uk.com" },
    { label: "Hi Mum", sender: "+44 7700 900461", text: "Hi Mum, I dropped my phone in the toilet, this is my new number. Can you text me on WhatsApp? I need help paying a bill today." },
    { label: "Safe account", sender: "", text: "This is the Metropolitan Police fraud unit. Your bank account is compromised and you must move your money to a safe account today. Don't tell the bank staff." },
    { label: "Real delivery", sender: "RoyalMail", text: "Royal Mail: your parcel from ASOS will be delivered today between 10:00 and 13:00." },
  ],
  EU: [
    { label: "Colis en attente", sender: "+33 6 12 34 56 78", text: "Votre colis est en attente. Frais de livraison de 1,99 € à régler: colissimo-suivi.top" },
    { label: "DHL Zoll", sender: "+49 1512 3456789", text: "DHL: Ihr Paket wartet. Zahlen Sie die Zollgebühr von 2 € hier: dhl-paket-zustellung.top" },
    { label: "Cuenta bloqueada", sender: "", text: "BBVA: Su cuenta ha sido bloqueada por seguridad. Ingrese aquí para reactivarla: bbva-seguridad.click" },
    { label: "Parcel + card", sender: "", text: "PostNL: your package could not be delivered. Confirm your address and pay the €1.45 fee: postnl-bezorging.help" },
    { label: "Real delivery", sender: "DHL", text: "Your package from Zalando was delivered by DHL at 11:42." },
  ],
  CA: [
    { label: "CRA refund", sender: "+1 (437) 555-0199", text: "CRA: Your tax refund of $512.87 is pending. Complete your deposit through Interac at cra-refund-deposit.ca" },
    { label: "Canada Post", sender: "", text: "Canada Post: your package is waiting for a $3.50 customs fee. Pay now to release it: canadapost-delivery.ca-track.co" },
    { label: "407 ETR toll", sender: "407etr.notice@gmail.com", text: "407 ETR: you have an unpaid toll invoice. Pay within 24 hours to avoid a $40 penalty: 407etr-pay.info" },
    { label: "Grandparent", sender: "", text: "Grandma, it's me. I've been arrested after an accident and need bail money. Please don't tell Mum." },
    { label: "Real bill", sender: "Bell", text: "Thanks for your payment of $64.20 to Bell. Your bill is now paid in full." },
  ],
  AU: [
    { label: "Linkt toll", sender: "Unverified", text: "Linkt: an unpaid toll notice is due. Avoid a $75 administration fee by paying today at linkt-tolls.com.au-pay.top" },
    { label: "myGov refund", sender: "Unverified", text: "myGov: you're eligible for an ATO tax rebate. Verify your details to receive it: mygov-ato-rebate.com" },
    { label: "AusPost fee", sender: "+61 412 345 678", text: "AusPost: we tried to deliver your parcel. Confirm your address and pay the $2.95 fee: auspost-au.help" },
    { label: "Hi Mum", sender: "+61 487 555 012", text: "Hi Mum, my phone broke, this is my new number. Can you help me pay a bill today? I'll explain later." },
    { label: "Real transfer", sender: "NAB", text: "NAB: You received $250.00 from J SMITH into account ending 5521." },
  ],
  SG: [
    { label: "SingPost", sender: "Likely-SCAM", text: "SingPost: your parcel cannot be delivered due to an incorrect address. Update here within 24 hours: singpost-sg.cc" },
    { label: "DBS locked", sender: "+60 12 345 6789", text: "DBS: your account has been suspended due to unusual activity. Verify your identity at dbs-secure-login.com" },
    { label: "Job scam", sender: "+62 812 3456 7890", text: "Hi, I'm a recruiter. Part time job, earn S$300 daily by rating hotels on Google Maps. Contact our HR on Telegram." },
    { label: "Fake official", sender: "", text: "This is the Singapore Police. Your bank account is linked to money laundering. Transfer your savings to a safe account for investigation. Keep this confidential." },
    { label: "Real PayNow", sender: "DBS", text: "DBS: You made a PayNow transfer of SGD 25.00 to JOHN TAN on 12 Dec. If unauthorised, call 1800 339 6963." },
  ],
  AE: [
    { label: "Police fine", sender: "+971 55 123 4567", text: "Dubai Police: you have a traffic fine of AED 400. Pay within 24 hours to avoid your license being blocked: dubaipolice-fines.top" },
    { label: "Emirates Post", sender: "+234 803 123 4567", text: "Emirates Post: your shipment is held at customs. Pay AED 12 delivery charge to release it." },
    { label: "Salik toll", sender: "", text: "Salik: you have an unpaid toll fine of AED 50. Pay within 24 hours to avoid extra penalty: salik-ae.cc" },
    { label: "Draw prize", sender: "+44 7451 234567", text: "Mubarak! Your number won AED 500,000 in the Emirates draw. Send your Emirates ID and pay the release fee." },
    { label: "Real OTP", sender: "EmiratesNBD", text: "Your Emirates NBD OTP is 551093. Never share it with anyone, including bank staff." },
  ],
};

export const EMAIL_EXAMPLES: Example[] = [
  {
    label: "PayPal “limited”",
    sender: "",
    text: `Return-Path: <bounce@mailer-xy.ru>
Authentication-Results: mx.google.com; spf=fail smtp.mailfrom=paypal.com; dkim=none; dmarc=fail header.from=paypal.com
From: "PayPal Service" <service@paypal-resolution-center.com>
Reply-To: help@secure-mail.top
To: you@example.com
Subject: Your account has been limited
Content-Type: text/html; charset=utf-8

<p>We noticed unusual activity on your account. Your account has been limited.</p>
<p>Verify your identity within 24 hours: <a href="http://paypal-resolution-center.com/verify">www.paypal.com</a></p>
<p>Attachment: Invoice_8842.html</p>`,
  },
  {
    label: "“Bank details changed”",
    sender: "",
    text: `From: Accounts <accounts@harbourline-supplies.co>
Reply-To: accounts.harbourline@outlook.com
Subject: Updated remittance details - urgent

Hello,
Please note our bank details have changed due to an audit. Kindly remit the attached invoice to the new account below today to avoid a late fee.
Regards, Accounts Team`,
  },
  {
    label: "Real shipping e-mail",
    sender: "",
    text: `From: Amazon.com <shipment-tracking@amazon.com>
Subject: Your package has shipped
Authentication-Results: mx.google.com; spf=pass; dkim=pass; dmarc=pass

Hello, your order of 2 items has shipped and will arrive Thursday. Track it in Your Orders.`,
  },
];

export const QR_EXAMPLES: Array<Example & { context: "public" | "message" | "unknown" }> = [
  { label: "Parking meter sticker", sender: "", context: "public", text: "https://parkingpay-city.top/meter/2231" },
  { label: "Buyer's “refund” QR", hi: "“रिफ़ंड” QR", sender: "", context: "message", text: "upi://pay?pa=refund.desk@ybl&pn=Refund%20Desk&am=4999&tn=Receive%20refund" },
  { label: "Crypto “fine”", sender: "", context: "message", text: "bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.01" },
  { label: "Real government link", sender: "", context: "public", text: "https://www.gov.uk/pay-dartford-crossing-charge" },
];

export const PHONE_EXAMPLES: Array<Example & { context: "missed-call" | "says-bank" | "says-government" | "texted-me" | "unknown" }> = [
  { label: "3 am missed call", sender: "", context: "missed-call", text: "+222 45 12 34 56" },
  { label: "“Your bank” from abroad", sender: "", context: "says-bank", text: "+855 12 345 678" },
  { label: "UK premium number", sender: "", context: "texted-me", text: "+44 909 879 0000" },
  { label: "Local number", sender: "", context: "unknown", text: "+1 415 555 2671" },
];
