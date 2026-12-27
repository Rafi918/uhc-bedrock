// Dual-mode Arabic display helper. Pure JS, no Minecraft imports.
// Source strings stay in logical UTF-8. Native mode returns them unchanged
// (Bedrock 26.70+ after MCPE-235981). Visual-fallback reshapes to Presentation
// Forms-B and reverses Arabic runs for pre-26.70 or unpatched surfaces.

const LETTERS = {
  "\u0621": ["\uFE80"],
  "\u0622": ["\uFE81", "\uFE82"],
  "\u0623": ["\uFE83", "\uFE84"],
  "\u0624": ["\uFE85", "\uFE86"],
  "\u0625": ["\uFE87", "\uFE88"],
  "\u0626": ["\uFE89", "\uFE8A", "\uFE8B", "\uFE8C"],
  "\u0627": ["\uFE8D", "\uFE8E"],
  "\u0628": ["\uFE8F", "\uFE90", "\uFE91", "\uFE92"],
  "\u0629": ["\uFE93", "\uFE94"],
  "\u062A": ["\uFE95", "\uFE96", "\uFE97", "\uFE98"],
  "\u062B": ["\uFE99", "\uFE9A", "\uFE9B", "\uFE9C"],
  "\u062C": ["\uFE9D", "\uFE9E", "\uFE9F", "\uFEA0"],
  "\u062D": ["\uFEA1", "\uFEA2", "\uFEA3", "\uFEA4"],
  "\u062E": ["\uFEA5", "\uFEA6", "\uFEA7", "\uFEA8"],
  "\u062F": ["\uFEA9", "\uFEAA"],
  "\u0630": ["\uFEAB", "\uFEAC"],
  "\u0631": ["\uFEAD", "\uFEAE"],
  "\u0632": ["\uFEAF", "\uFEB0"],
  "\u0633": ["\uFEB1", "\uFEB2", "\uFEB3", "\uFEB4"],
  "\u0634": ["\uFEB5", "\uFEB6", "\uFEB7", "\uFEB8"],
  "\u0635": ["\uFEB9", "\uFEBA", "\uFEBB", "\uFEBC"],
  "\u0636": ["\uFEBD", "\uFEBE", "\uFEBF", "\uFEC0"],
  "\u0637": ["\uFEC1", "\uFEC2", "\uFEC3", "\uFEC4"],
  "\u0638": ["\uFEC5", "\uFEC6", "\uFEC7", "\uFEC8"],
  "\u0639": ["\uFEC9", "\uFECA", "\uFECB", "\uFECC"],
  "\u063A": ["\uFECD", "\uFECE", "\uFECF", "\uFED0"],
  "\u0641": ["\uFED1", "\uFED2", "\uFED3", "\uFED4"],
  "\u0642": ["\uFED5", "\uFED6", "\uFED7", "\uFED8"],
  "\u0643": ["\uFED9", "\uFEDA", "\uFEDB", "\uFEDC"],
  "\u0644": ["\uFEDD", "\uFEDE", "\uFEDF", "\uFEE0"],
  "\u0645": ["\uFEE1", "\uFEE2", "\uFEE3", "\uFEE4"],
  "\u0646": ["\uFEE5", "\uFEE6", "\uFEE7", "\uFEE8"],
  "\u0647": ["\uFEE9", "\uFEEA", "\uFEEB", "\uFEEC"],
  "\u0648": ["\uFEED", "\uFEEE"],
  "\u0649": ["\uFEEF", "\uFEF0"],
  "\u064A": ["\uFEF1", "\uFEF2", "\uFEF3", "\uFEF4"],
};

const LAM_ALEF = {
  "\u0627": ["\uFEFB", "\uFEFC"],
  "\u0623": ["\uFEF7", "\uFEF8"],
  "\u0625": ["\uFEF9", "\uFEFA"],
  "\u0622": ["\uFEF5", "\uFEF6"],
};

const MIRROR = {
  "(": ")",
  ")": "(",
  "[": "]",
  "]": "[",
  "<": ">",
  ">": "<",
  "{": "}",
  "}": "{",
};

const RE_ARABIC = /[\u0600-\u06FF]/;
const RE_ARABIC_ANY = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const RE_MARK = /[\u064B-\u0652\u0670\u0640]/;

const joinsForward = (ch) => !!LETTERS[ch] && LETTERS[ch].length === 4;
const joinsBack = (ch) => !!LETTERS[ch] && LETTERS[ch].length >= 2;
const isArabicChar = (ch) => RE_ARABIC_ANY.test(ch);
const isMark = (ch) => RE_MARK.test(ch);

export function containsArabic(text) {
  return RE_ARABIC.test(String(text ?? ""));
}

export function shapeArabic(text) {
  const chars = [...String(text)].filter((ch) => !isMark(ch));
  const out = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    const prev = chars[i - 1];
    if (ch === "\u0644" && next && LAM_ALEF[next]) {
      out.push(LAM_ALEF[next][prev && joinsForward(prev) ? 1 : 0]);
      i += 1;
      continue;
    }
    const forms = LETTERS[ch];
    if (!forms) {
      out.push(ch);
      continue;
    }
    const prevJoin = !!prev && joinsForward(prev) && forms.length >= 2;
    const nextJoin = !!next && joinsBack(next) && forms.length === 4;
    out.push(prevJoin && nextJoin ? forms[3] : prevJoin ? forms[1] : nextJoin ? forms[2] : forms[0]);
  }
  return out.join("");
}

function visualFallback(text) {
  const runs = [];
  let style = "";
  let current = null;
  const push = (ch, type) => {
    if (current && current.style === style && current.type === type) current.text += ch;
    else {
      current = { style, type, text: ch };
      runs.push(current);
    }
  };

  const source = String(text);
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "§" && i + 1 < source.length) {
      const code = source[i + 1].toLowerCase();
      if ("0123456789abcdef".includes(code)) style = "§" + code;
      else if ("lomnkr".includes(code)) style += "§" + code;
      i += 1;
      current = null;
      continue;
    }
    push(MIRROR[ch] ?? ch, isArabicChar(ch) ? "ar" : "ltr");
  }

  for (const run of runs) {
    if (run.type === "ar") run.text = [...shapeArabic(run.text)].reverse().join("");
  }
  runs.reverse();
  return runs.map((run) => run.style + run.text).join("");
}

const cache = new Map();

/**
 * @param {string} text logical UTF-8
 * @param {{ mode?: "native" | "visual-fallback" }} [opts]
 */
export function displayArabic(text, opts = {}) {
  if (text === undefined || text === null) return text;
  const source = String(text);
  const mode = opts.mode === "visual-fallback" ? "visual-fallback" : "native";
  if (mode === "native" || !containsArabic(source)) return source;

  const key = mode + "\0" + source;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const shaped = visualFallback(source);
  if (cache.size > 1200) cache.clear();
  cache.set(key, shaped);
  return shaped;
}

export function formatMixedLine(arabicLabel, latinToken, opts = {}) {
  const label = displayArabic(arabicLabel, opts);
  const token = String(latinToken ?? "");
  if (!token) return label;
  return `${label} ${token}`;
}
