/**
 * Password strength, estimated the way attackers guess: common passwords,
 * names and words first, then patterns (dates, keyboard runs, repeats),
 * then brute force. Runs only on this device.
 */

const COMMON = new Set(
  `123456 123456789 12345 qwerty password 12345678 111111 123123 1234567890 1234567 qwerty123 000000 1q2w3e aa12345678 abc123 password1 1234 qwertyuiop 123321
654321 666666 123654 7777777 987654321 1qaz2wsx 121212 iloveyou admin welcome monkey dragon letmein football baseball sunshine princess master shadow superman
michael trustno1 charlie jordan hunter killer batman starwars whatever freedom ashley bailey passw0rd hello123 login welcome1 zaq12wsx asdfgh asdfghjkl zxcvbnm
pokemon secret summer winter spring autumn love123 india123 india pakistan cricket sachin krishna ganesh om sairam jaishriram mumbai delhi password123 admin123 test
test123 guest changeme default p@ssw0rd p@ssword qwe123 1q2w3e4r 1q2w3e4r5t q1w2e3r4 aaaaaa abcdef abcd1234 a1b2c3 iloveu loveyou lovely flower banana chocolate
cookie computer internet samsung apple google facebook instagram whatsapp liverpool chelsea arsenal manchester barcelona madrid juventus soccer hockey tigers
lakers cowboys yankees eagles patriots maverick jessica jennifer amanda andrew daniel thomas robert soccer1 princess1 qazwsx 159753 147258369 789456123 112233`.split(/\s+/),
);
const WORDS = `love password admin welcome hello summer winter spring autumn monkey dragon master shadow sunshine princess football baseball soccer cricket secret
qwerty letmein freedom flower money happy angel baby lucky family friend india london paris tiger lion star moon sun king queen girl boy test user guest
login pass word super power magic music dance smile heart sweet honey cookie apple banana orange cherry mango samsung google facebook gaming`.split(/\s+/);
const KEYBOARD = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "0987654321", "qazwsxedc", "1qaz2wsx3edc", "!@#$%^&*()"];

export interface Strength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  labelHi: string;
  /** log10 of the guesses needed. */
  guessesLog10: number;
  crackTime: string;
  tips: string[];
}

function unleet(s: string) {
  return s.toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/\$/g, "s").replace(/5/g, "s").replace(/7/g, "t").replace(/4/g, "a");
}

function charset(pw: string) {
  let n = 0;
  if (/[a-z]/.test(pw)) n += 26;
  if (/[A-Z]/.test(pw)) n += 26;
  if (/\d/.test(pw)) n += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) n += 33;
  return n || 1;
}

function human(seconds: number): string {
  if (seconds < 1) return "instantly";
  const units: Array<[number, string]> = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [30, "day"],
    [12, "month"],
    [100, "year"],
  ];
  let v = seconds;
  for (const [k, name] of units) {
    if (v < k) return `${Math.round(v)} ${name}${Math.round(v) === 1 ? "" : "s"}`;
    v /= k;
  }
  return v < 1e6 ? `${Math.round(v)} centuries` : "longer than the universe has existed";
}

export function passwordStrength(pw: string): Strength {
  const tips: string[] = [];
  const lower = pw.toLowerCase();
  const plain = unleet(pw);
  let log10: number;
  if (!pw) log10 = 0;
  else if (COMMON.has(lower) || COMMON.has(plain)) {
    log10 = 2;
    tips.push("This is one of the most used passwords in the world. Attackers try it first.");
  } else {
    // Brute force as the ceiling.
    log10 = pw.length * Math.log10(charset(pw));
    // Pattern guessing: strip out what attackers try first, and price each piece.
    let rest = lower.replace(/(19|20)\d{2}/g, "¤").replace(/(.)\1{2,}/g, "¤");
    rest = unleet(rest);
    let cost = 0;
    let pieces = 0;
    for (const w of [...WORDS, ...COMMON].sort((a, b) => b.length - a.length))
      while (w.length >= 4 && rest.includes(w)) {
        rest = rest.replace(w, "§");
        cost += 3.5;
        pieces++;
      }
    for (const w of PASSPHRASE_WORDS)
      while (w.length >= 3 && new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(rest)) {
        rest = rest.replace(new RegExp(`(^|[^a-z])${w}([^a-z]|$)`), "$1§$2");
        cost += Math.log10(PASSPHRASE_WORDS.length);
        pieces++;
      }
    for (const k of KEYBOARD)
      for (let len = k.length; len >= 4; len--)
        for (let i = 0; i + len <= k.length; i++)
          if (rest.includes(k.slice(i, i + len))) {
            rest = rest.replace(k.slice(i, i + len), "§");
            cost += 2;
            pieces++;
          }
    const years = (rest.match(/¤/g) ?? []).length;
    cost += years * 2.3;
    const leftover = rest.replace(/[§¤]/g, "");
    if (pieces || years) {
      const patternGuess = cost + leftover.length * Math.log10(Math.max(10, charset(leftover))) + (/[A-Z]/.test(pw) ? 0.3 : 0);
      log10 = Math.min(log10, patternGuess);
      if (pieces && cost / Math.max(1, pieces) > 3) tips.push("It's built from a common word, name, year or keyboard run. Attackers try those first.");
    }
    if (pw.length < 12) tips.push("Make it longer: 15 or more characters beats any number of symbols.");
    if (/^[A-Z][a-z]+\d{1,4}[!@#$.]?$/.test(pw)) tips.push("“Word + numbers + !” is the first pattern cracking tools try.");
  }
  // An offline attacker with a fast GPU rig: about 10 billion guesses a second.
  const seconds = Math.pow(10, log10) / 1e10;
  const score = (log10 < 6 ? 0 : log10 < 9 ? 1 : log10 < 12 ? 2 : log10 < 15 ? 3 : 4) as Strength["score"];
  const [label, labelHi] = (
    [
      ["Very weak", "बहुत कमज़ोर"],
      ["Weak", "कमज़ोर"],
      ["Fair", "ठीक-ठाक"],
      ["Strong", "मज़बूत"],
      ["Very strong", "बहुत मज़बूत"],
    ] as const
  )[score];
  if (score >= 3 && !tips.length) tips.push("Good. Use it for one account only, and turn on two-step sign-in.");
  return { score, label, labelHi, guessesLog10: log10, crackTime: human(seconds), tips };
}

/** Simple words that are easy to type and remember. 256 words = 8 bits each. */
export const PASSPHRASE_WORDS = `able acid aged also area army away baby back ball band bank base bath bean bear beat bell belt bird blue boat body bone book boot bowl
brick bread bridge brush cake calm camp card care cart cash cave chair chalk cheek chess chin city clay cliff clock cloud coal coast coat code coin
cold cook corn cost crab crow cube cup dark dawn deer desk dial dish dock door dove drum duck dune dust eagle earth echo edge egg elbow elk ember
fable face farm fern field fig film fire fish flag flame flute foam fog fork fox frog fruit game gate gift glass glove goat gold grape grass gulf hail
hair hand harp hat hawk heart hill honey hook horn horse house ice idea inch iron island jade jam jar jet joke kale kettle key kite knee knot lab lace
lake lamp leaf lemon lens lily lime lion lock loom lunar map maple marsh mask meadow melon milk mint mist moon moss mouse mud nail nest net night nut
oak oar ocean olive onion orbit otter owl palm pan paper park peach pear pearl pen pepper piano pine pipe plum pond pony pot quiet quill rabbit rain
reef rice ring river road robin rock roof rope rose ruby sail salt sand scarf seed shell ship shoe silk sky slate snow sock sofa soup spark spoon star
stem stone storm straw sugar sun swan table tea tent thorn tide tiger toast tower town train tree tulip valley violet wagon wave wheat whale wind wolf
wool yard yarn zebra zinc`
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 256);

/** A random passphrase made with the browser's secure random numbers. */
export function makePassphrase(words = 5): string {
  const list = PASSPHRASE_WORDS;
  const buf = new Uint32Array(words + 1);
  crypto.getRandomValues(buf);
  const picked = Array.from(buf.slice(0, words), (n) => list[n % list.length]);
  picked[Math.floor((buf[words] % 1000) / 1000 * words)] += String(buf[words] % 10);
  return picked.map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join("-");
}
