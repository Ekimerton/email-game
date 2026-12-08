/**
 * generatePuzzles.ts
 *
 * Fetches the MIT 10k word list, shuffles it with a seeded random, then
 * queries definitions until candidate puzzles are found.
 *
 * Filters applied:
 *   - Words must be >= MIN_WORD_LENGTH characters (default 4) and <= MAX_WORD_LENGTH (default 8)
 *   - Words that look like inflected forms are skipped
 *   - Words must have >= MIN_DEFINITIONS (default 4) distinct, non-redundant definitions
 *   - Stems, roots, substrings, and inflections of the target word are strictly prohibited from definition texts
 *   - Multi-sense & Part-of-Speech variety: definitions must span at least 2 parts of speech / distinct senses
 *   - Non-redundant clues: content-word stemmed Jaccard & overlap deduplication filters out similar definitions
 *   - Note: Synonyms are secondary; candidates are never filtered out or discarded due to having few or no synonyms.
 *
 * Usage:
 *   npx tsx scripts/helpers/generatePuzzles.ts --target=50 --seed=1337 --out=puzzles_generated.json
 */

import { writeFileSync } from 'fs'
import { PUZZLES } from '../../src/game/puzzles'

const WORD_LIST_URL = 'https://www.mit.edu/~ecprice/wordlist.10000'
const DICT_API = 'https://api.dictionaryapi.dev/api/v2/entries/en'
const DATAMUSE_API = 'https://api.datamuse.com/words'
const MIN_WORD_LENGTH = 4
const MAX_WORD_LENGTH = 8
const MIN_DEFINITIONS = 4
const MAX_DEFINITIONS = 5
const MAX_SYNONYMS = 8
const MIN_POS_VARIETY = 2
const MAX_DEFINITION_LENGTH = 120
const MIN_DEFINITION_LENGTH = 12
const RATE_LIMIT_MS = 150

const BLOCKED_WORDS = new Set([
  'anal', 'arse', 'ass', 'bastard', 'bdsm', 'bitch', 'boob', 'boobs', 'cock', 'crap', 'cunt',
  'dick', 'dildo', 'erotic', 'fag', 'fetish', 'fuck', 'hentai', 'horny', 'incest', 'kinky',
  'knocker', 'milf', 'nazi', 'nsfw', 'nude', 'orgy', 'penis', 'piss', 'porn', 'pussy', 'rape',
  'sexy', 'shag', 'shit', 'slut', 'suck', 'tits', 'vagina', 'whore',
])

const args = process.argv.slice(2)
const seedArg         = args.find(a => a.startsWith('--seed='))
const targetArg       = args.find(a => a.startsWith('--target='))
const outArg          = args.find(a => a.startsWith('--out='))
const INCLUDE_EXISTING = args.includes('--include-existing')
const SEED            = seedArg   ? parseInt(seedArg.split('=')[1], 10)   : 1337
const TARGET          = targetArg ? parseInt(targetArg.split('=')[1], 10) : 50
const OUT_FILE        = outArg ? outArg.split('=')[1] : null

// ── Seeded pseudo-random (mulberry32) ────────────────────────────────────────
function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ── Inflection filter for target words ──────────────────────────────────────
const INFLECTION_SUFFIXES = ['ings', 'tion', 'tions', 'ness', 'nesses', 'ment', 'ments']
const NON_INFLECTED_ING_WORDS = new Set([
  'bring', 'spring', 'string', 'thing', 'swing', 'sting', 'sling', 'cling', 'fling', 'wring',
  'ceiling', 'morning', 'evening', 'darling', 'sterling', 'shilling', 'sibling', 'pudding',
  'wedding', 'lightning', 'nothing',
])
const NON_SUPERLATIVE_EST_WORDS = new Set([
  'forest', 'modest', 'protest', 'contest', 'earnest', 'tempest', 'interest', 'manifest',
  'honest', 'digest', 'invest', 'arrest', 'harvest', 'attest', 'detest', 'request',
])
const IRREGULAR_INFLECTED_WORDS = new Set([
  'born', 'went', 'gone', 'done', 'been', 'seen', 'paid', 'said', 'made', 'came', 'took', 'gave',
  'knew', 'grew', 'wrote', 'spoke', 'broke', 'drove', 'built', 'heard', 'bought', 'brought',
  'caught', 'taught', 'thought', 'taken', 'given', 'known', 'grown', 'written', 'spoken',
  'broken', 'chosen', 'driven', 'eaten', 'fallen', 'forgotten', 'hidden', 'stolen', 'frozen',
  'sworn', 'worn', 'torn', 'woken', 'bitten', 'shaken', 'flown', 'thrown', 'blown', 'drawn',
  'shown', 'drunk', 'drank', 'sang', 'sung', 'swam', 'swum', 'began', 'begun', 'slept', 'swept',
  'kept', 'held', 'sent', 'spent', 'felt', 'sold', 'told', 'stood', 'fought', 'sought',
])
const INFLECTION_PATTERNS = [
  /^(.{2,}[^su])s$/,
  /^(.{3,})es$/,
  /^(.{3,})ies$/,
  /^(.{2,}[^e])ed$/,
  /^(.{3,})ers$/,
  /^(.{4,})ly$/,
]

export function looksInflected(word: string, wordList?: Set<string>): boolean {
  const w = word.toLowerCase().trim()
  if (IRREGULAR_INFLECTED_WORDS.has(w)) return true
  if (INFLECTION_SUFFIXES.some(s => w.endsWith(s))) return true

  if (w.endsWith('ing') && !NON_INFLECTED_ING_WORDS.has(w)) {
    if (w.length >= 6) return true
    if (wordList && w.length >= 5) {
      const base = w.slice(0, -3)
      if (
        wordList.has(base) ||
        wordList.has(base + 'e') ||
        (base.length >= 3 && base[base.length - 1] === base[base.length - 2] && wordList.has(base.slice(0, -1)))
      ) {
        return true
      }
    }
  }

  if (w.endsWith('est') && !NON_SUPERLATIVE_EST_WORDS.has(w)) {
    if (w.length >= 7) return true
    if (wordList && w.length >= 6) {
      if (wordList.has(w.slice(0, -3)) || wordList.has(w.slice(0, -2))) return true
    }
  }

  return INFLECTION_PATTERNS.some(p => p.test(w))
}

// ── Stem, Lemma, Spelling Variant, and Substring Extraction ─────────────────
const IRREGULAR_WORD_FAMILIES: string[][] = [
  ['drive', 'drove', 'driven'],
  ['speak', 'spoke', 'spoken', 'speech', 'speeches'],
  ['break', 'broke', 'broken'],
  ['steal', 'stole', 'stolen'],
  ['choose', 'chose', 'chosen', 'choice', 'choices'],
  ['write', 'wrote', 'written'],
  ['ride', 'rode', 'ridden'],
  ['rise', 'rose', 'risen'],
  ['blow', 'blew', 'blown'],
  ['grow', 'grew', 'grown', 'growth'],
  ['know', 'knew', 'known'],
  ['throw', 'threw', 'thrown'],
  ['draw', 'drew', 'drawn'],
  ['wear', 'wore', 'worn'],
  ['tear', 'tore', 'torn'],
  ['swear', 'swore', 'sworn'],
  ['bear', 'bore', 'borne', 'born'],
  ['eat', 'ate', 'eaten'],
  ['take', 'took', 'taken'],
  ['shake', 'shook', 'shaken'],
  ['give', 'gave', 'given'],
  ['fall', 'fell', 'fallen'],
  ['hold', 'held'],
  ['keep', 'kept'],
  ['sleep', 'slept'],
  ['sweep', 'swept'],
  ['creep', 'crept'],
  ['weep', 'wept'],
  ['feel', 'felt'],
  ['kneel', 'knelt'],
  ['deal', 'dealt'],
  ['mean', 'meant'],
  ['leave', 'left'],
  ['lose', 'lost', 'loss', 'losses'],
  ['shoot', 'shot', 'shots'],
  ['meet', 'met'],
  ['feed', 'fed'],
  ['bleed', 'bled', 'blood', 'bloody'],
  ['breed', 'bred'],
  ['lead', 'led'],
  ['speed', 'sped'],
  ['slide', 'slid'],
  ['hide', 'hid', 'hidden'],
  ['bite', 'bit', 'bitten'],
  ['find', 'found'],
  ['bind', 'bound'],
  ['grind', 'ground'],
  ['wind', 'wound'],
  ['stand', 'stood'],
  ['send', 'sent'],
  ['spend', 'spent'],
  ['lend', 'lent'],
  ['bend', 'bent'],
  ['build', 'built'],
  ['catch', 'caught'],
  ['teach', 'taught'],
  ['think', 'thought'],
  ['fight', 'fought'],
  ['bring', 'brought'],
  ['seek', 'sought'],
  ['sell', 'sold'],
  ['tell', 'told'],
  ['make', 'made'],
  ['come', 'came'],
  ['swim', 'swam', 'swum'],
  ['sing', 'sang', 'sung', 'song', 'songs'],
  ['ring', 'rang', 'rung'],
  ['sink', 'sank', 'sunk', 'sunken'],
  ['drink', 'drank', 'drunk', 'drunken'],
  ['shrink', 'shrank', 'shrunk', 'shrunken'],
  ['spring', 'sprang', 'sprung'],
  ['stink', 'stank', 'stunk'],
  ['begin', 'began', 'begun'],
  ['strike', 'struck', 'stricken'],
  ['stick', 'stuck'],
  ['hang', 'hung'],
  ['swing', 'swung'],
  ['cling', 'clung'],
  ['fling', 'flung'],
  ['sling', 'slung'],
  ['sting', 'stung'],
  ['wring', 'wrung'],
  ['spin', 'spun'],
  ['shine', 'shone'],
  ['hear', 'heard'],
  ['freeze', 'froze', 'frozen'],
  ['weave', 'wove', 'woven'],
  ['wake', 'woke', 'woken'],
  ['stride', 'strode', 'stridden'],
  ['strive', 'strove', 'striven'],
  ['tread', 'trod', 'trodden'],
  ['forget', 'forgot', 'forgotten'],
  ['forbid', 'forbade', 'forbidden'],
  ['forgive', 'forgave', 'forgiven'],
  ['prove', 'proven', 'proof', 'proofs'],
  ['swell', 'swollen'],
  ['spit', 'spat'],
  ['fly', 'flew', 'flown', 'flight', 'flights'],
  ['truth', 'true', 'truly', 'truer', 'truest'],
  ['high', 'height', 'heights', 'heighten'],
  ['long', 'length', 'lengths', 'lengthen'],
  ['wide', 'width', 'widths', 'widen'],
  ['broad', 'breadth', 'broaden'],
  ['deep', 'depth', 'depths', 'deepen'],
  ['strong', 'strength', 'strengthen'],
  ['young', 'youth', 'youths', 'youthful'],
  ['proud', 'pride'],
  ['dead', 'death', 'deaths', 'die', 'dying'],
  ['live', 'life', 'lives'],
  ['believe', 'belief', 'beliefs'],
  ['relieve', 'relief'],
  ['grieve', 'grief'],
  ['deceive', 'deceit', 'deception'],
  ['receive', 'receipt', 'reception'],
  ['conceive', 'conceit', 'conception'],
  ['perceive', 'perception'],
  ['explain', 'explanation', 'explanatory'],
  ['maintain', 'maintenance'],
  ['retain', 'retention'],
  ['detain', 'detention'],
  ['pronounce', 'pronunciation'],
  ['denounce', 'denunciation'],
  ['solve', 'solution', 'solutions'],
  ['resolve', 'resolution'],
  ['dissolve', 'dissolution'],
  ['evolve', 'evolution'],
  ['revolve', 'revolution'],
  ['destroy', 'destruction', 'destructive'],
  ['describe', 'description', 'descriptive'],
  ['prescribe', 'prescription'],
  ['subscribe', 'subscription'],
  ['produce', 'production', 'product', 'products', 'productive'],
  ['reduce', 'reduction', 'reductive'],
  ['induce', 'induction'],
  ['deduce', 'deduction'],
  ['seduce', 'seduction'],
  ['consume', 'consumption'],
  ['assume', 'assumption'],
  ['presume', 'presumption'],
  ['resume', 'resumption'],
  ['absorb', 'absorption'],
  ['apply', 'application', 'applicable', 'applicant'],
  ['imply', 'implication', 'implicit'],
  ['comply', 'compliance', 'compliant'],
  ['repeat', 'repetition', 'repetitive'],
  ['compete', 'competition', 'competitive', 'competitor'],
  ['practice', 'practise', 'practitioner', 'practitioners'],
  ['child', 'children'],
  ['foot', 'feet'],
  ['tooth', 'teeth'],
  ['goose', 'geese'],
  ['mouse', 'mice'],
  ['woman', 'women'],
  ['wolf', 'wolves'],
  ['leaf', 'leaves'],
  ['loaf', 'loaves'],
  ['calf', 'calves'],
  ['half', 'halves'],
  ['self', 'selves'],
  ['shelf', 'shelves'],
  ['thief', 'thieves', 'thieve'],
  ['knife', 'knives'],
  ['wife', 'wives'],
  ['scarf', 'scarves'],
  ['trust', 'trustee', 'trustees'],
  ['silent', 'silence'],
  ['gray', 'grey'],
  ['mold', 'mould'],
  ['plow', 'plough'],
  ['check', 'cheque'],
  ['tire', 'tyre'],
  ['curb', 'kerb'],
  ['draft', 'draught'],
  ['cozy', 'cosy'],
  ['skeptic', 'sceptic'],
  ['sulfur', 'sulphur'],
  ['aging', 'ageing'],
  ['judgment', 'judgement'],
  ['program', 'programme'],
]

const IRREGULAR_WORD_MAP = new Map<string, Set<string>>()
for (const family of IRREGULAR_WORD_FAMILIES) {
  for (const term of family) {
    if (!IRREGULAR_WORD_MAP.has(term)) {
      IRREGULAR_WORD_MAP.set(term, new Set<string>())
    }
    const group = IRREGULAR_WORD_MAP.get(term)!
    for (const member of family) {
      group.add(member)
    }
  }
}

export function getSpellingVariants(word: string): Set<string> {
  const w = word.toLowerCase().trim()
  const variants = new Set<string>([w])
  if (w.endsWith('our') && w.length >= 5) variants.add(w.slice(0, -3) + 'or')
  if (w.endsWith('or') && w.length >= 4) variants.add(w.slice(0, -2) + 'our')
  if (w.endsWith('ise') && w.length >= 5) variants.add(w.slice(0, -3) + 'ize')
  if (w.endsWith('ize') && w.length >= 5) variants.add(w.slice(0, -3) + 'ise')
  if (w.endsWith('yse') && w.length >= 5) variants.add(w.slice(0, -3) + 'yze')
  if (w.endsWith('yze') && w.length >= 5) variants.add(w.slice(0, -3) + 'yse')
  if (w.endsWith('ence') && w.length >= 6) variants.add(w.slice(0, -4) + 'ense')
  if (w.endsWith('ense') && w.length >= 6) variants.add(w.slice(0, -4) + 'ence')
  if (w.endsWith('ice') && w.length >= 6) variants.add(w.slice(0, -3) + 'ise')
  if (w.endsWith('ise') && w.length >= 6) variants.add(w.slice(0, -3) + 'ice')
  if (/(?:tre|bre|gre|vre)$/.test(w) && w.length >= 5) variants.add(w.slice(0, -2) + 'er')
  if (/(?:ter|ber|ger|ver)$/.test(w) && w.length >= 5) variants.add(w.slice(0, -2) + 're')
  if (w.endsWith('logue') && w.length >= 7) variants.add(w.slice(0, -2))
  if (w.endsWith('log') && w.length >= 5) variants.add(w + 'ue')
  return variants
}

const VOWEL_SILENT_E_SUFFIXES = [
  'ifications', 'ification', 'izations', 'ization', 'isations', 'isation',
  'abilities', 'ability', 'ibilities', 'ibility',
  'ingly', 'ings', 'ing', 'ations', 'ation', 'atory', 'ators', 'ator', 'atively', 'ative',
  'able', 'ably', 'ible', 'ibly', 'ally', 'ially', 'ual', 'ually', 'ial', 'al', 'als',
  'ances', 'ance', 'ancy', 'antly', 'ants', 'ant', 'ences', 'ence', 'ency', 'ently', 'ents', 'ent',
  'ages', 'age', 'urability', 'urably', 'urable', 'ures', 'ure', 'ural', 'urous',
  'ified', 'ifies', 'ifying', 'ify', 'ized', 'izes', 'izing', 'ize', 'ised', 'ises', 'ising', 'ise',
  'ously', 'ousness', 'ous', 'iously', 'ious', 'eously', 'eous',
  'ities', 'ity', 'ary', 'ory', 'ery', 'ish', 'ists', 'ist', 'isms', 'ism',
  'ically', 'ical', 'ics', 'ic', 'ily', 'iness',
  'inary', 'ination', 'ining', 'ined', 'ine'
]

const NON_SILENT_E_Y_WORDS = new Set([
  'story', 'glory', 'ivory', 'sorry', 'worry', 'curry', 'hurry', 'berry', 'ferry',
  'merry', 'marry', 'carry', 'parry', 'tarry', 'flurry', 'scurry'
])

const GENERAL_TOKEN_SUFFIXES = [
  'ings', 'ing', 'ingly', 'ers', 'er', 'est', 'ed', 'edly', 'es', 's', 'ly',
  'ful', 'less', 'ness', 'nesses', 'ment', 'ments', 'able', 'ible', 'al', 'als',
  'ate', 'ated', 'ating', 'ates'
]

const VOWEL_INITIAL_TOKEN_SUFFIXES = new Set([
  'ed', 'edly', 'er', 'ers', 'est', 'es', 'ing', 'ings', 'ingly',
  'able', 'ible', 'ate', 'ated', 'ating', 'ates'
])

const I_TO_Y_SUFFIXES = [
  'ied', 'ies', 'ier', 'iers', 'iest', 'ily', 'iness', 'inesses', 'iless',
  'iment', 'iments', 'iage', 'iages', 'iability', 'iabilities', 'ial', 'ious',
  'iously', 'iful', 'iance', 'iant', 'iable', 'ication', 'ications',
  'ifier', 'ifiers', 'ifying'
]

const TARGET_STRIP_SUFFIXES = [
  'ings', 'ing', 'tions', 'tion', 'sions', 'sion', 'nesses', 'ness', 'ments', 'ment',
  'abilities', 'ability', 'ities', 'ity', 'able', 'ible', 'ful', 'less', 'ees', 'ee',
  'est', 'ies', 'ed', 'ly', 'ize', 'ise', 'ous', 'ious', 'ive', 'ish'
]

const COMMON_PREFIXES = [
  'counter', 'under', 'inter', 'super', 'trans', 'multi', 'micro', 'macro', 'photo', 'hyper',
  'over', 'self', 'semi', 'anti', 'auto', 'tele', 'post', 'fore', 'back', 'down', 'hard', 'soft',
  'out', 'off', 'pre', 'sub', 'non', 'dis', 'mis', 'bio', 'geo',
  're', 'un', 'in', 'im', 'ir', 'il', 'de', 'en', 'em', 'ex', 'co', 'on', 'up'
]

export function getTokenCandidateLemmas(token: string): Set<string> {
  const t = token.toLowerCase().trim()
  const lemmas = new Set<string>([t])

  const addWithDedouble = (base: string) => {
    if (base.length >= 3) {
      lemmas.add(base)
      if (base.length >= 4 && base[base.length - 1] === base[base.length - 2]) {
        lemmas.add(base.slice(0, -1))
      }
    }
  }

  // 1. Silent-e restoration from vowel suffixes (e.g. driving -> drive, removal -> remove)
  for (const suf of VOWEL_SILENT_E_SUFFIXES) {
    if (t.endsWith(suf) && t.length - suf.length >= 3) {
      lemmas.add(t.slice(0, -suf.length) + 'e')
    }
  }

  // 2. -ate/-ute/-ite/-ote -> -ion/-ive/-or (e.g. creation -> create, separation -> separate)
  for (const suf of ['ions', 'ion', 'ively', 'iveness', 'ive', 'ors', 'or']) {
    if (t.endsWith(suf) && t.length - suf.length >= 5) {
      const base = t.slice(0, -suf.length)
      if (/(?:at|ut|it|ot)$/.test(base)) {
        lemmas.add(base + 'e')
      }
    }
  }

  // 3. Silent-e -y adjectives (e.g. shady -> shade, stony -> stone)
  if (t.endsWith('y') && t.length >= 5 && !NON_SILENT_E_Y_WORDS.has(t)) {
    const base = t.slice(0, -1)
    if (base.length >= 4) {
      lemmas.add(base + 'e')
    }
  }

  // 4. -ly -> -le (e.g. doubly -> double, simply -> simple, gently -> gentle)
  if (t.endsWith('ly') && !t.endsWith('lly') && t.length >= 5) {
    const base = t.slice(0, -2)
    if (/[bcdfgkptz]$/.test(base)) {
      lemmas.add(base + 'le')
    }
  }

  // 5. General inflection stripping + consonant dedoubling + silent-e restoration
  for (const suf of GENERAL_TOKEN_SUFFIXES) {
    if (t.endsWith(suf) && t.length - suf.length >= 3) {
      const base = t.slice(0, -suf.length)
      addWithDedouble(base)
      if (VOWEL_INITIAL_TOKEN_SUFFIXES.has(suf)) {
        lemmas.add(base + 'e')
      }
    }
  }

  // 6. -i -> -y restoration (e.g. copied -> copy, carriage -> carry)
  for (const suf of I_TO_Y_SUFFIXES) {
    if (t.endsWith(suf) && t.length - suf.length >= 3) {
      lemmas.add(t.slice(0, -suf.length) + 'y')
    }
  }

  // 7. -ic/-ical/-ically -> -y (e.g. historic -> history, strategic -> strategy)
  for (const suf of ['ically', 'ical', 'ic']) {
    if (t.endsWith(suf) && t.length - suf.length >= 4) {
      lemmas.add(t.slice(0, -suf.length) + 'y')
    }
  }

  // 8. -ying -> -ie (e.g. dying -> die, lying -> lie)
  if (t.endsWith('ying') && t.length >= 5) {
    lemmas.add(t.slice(0, -4) + 'ie')
  }

  // 9. -ves -> -f/-fe/-ve (e.g. wolves -> wolf, knives -> knife, leaves -> leaf/leave)
  if (t.endsWith('ves') && t.length >= 5) {
    const base = t.slice(0, -3)
    lemmas.add(base + 'f')
    lemmas.add(base + 'fe')
    lemmas.add(base + 've')
  }

  // 10. -tic / -tial -> -ce and -acy -> -ate (e.g. romantic -> romance, substantial -> substance, privacy -> private)
  for (const suf of ['tically', 'ticize', 'ticise', 'ticism', 'tics', 'tic']) {
    if (t.endsWith(suf) && t.length - suf.length >= 4) {
      lemmas.add(t.slice(0, -suf.length) + 'ce')
    }
  }
  for (const suf of ['tially', 'tial']) {
    if (t.endsWith(suf) && t.length - suf.length >= 4) {
      lemmas.add(t.slice(0, -suf.length) + 'ce')
    }
  }
  if (t.endsWith('acy') && t.length - 3 >= 3) {
    lemmas.add(t.slice(0, -3) + 'ate')
  }

  // 11. -ance/-ant and -ence/-ent alternations
  for (const [from, to] of [
    ['ances', 'ant'], ['ance', 'ant'], ['ancy', 'ant'], ['antly', 'ance'], ['ants', 'ance'], ['ant', 'ance'],
    ['ences', 'ent'], ['ence', 'ent'], ['ency', 'ent'], ['ently', 'ence'], ['ents', 'ence'], ['ent', 'ence'],
  ]) {
    if (t.endsWith(from) && t.length - from.length >= 3) {
      lemmas.add(t.slice(0, -from.length) + to)
    }
  }

  // 12. -ssion/-ssive -> -t, -ss, -de, -ed
  for (const suf of ['ssions', 'ssion', 'ssively', 'ssive']) {
    if (t.endsWith(suf) && t.length - suf.length >= 3) {
      const base = t.slice(0, -suf.length)
      lemmas.add(base + 't')
      lemmas.add(base + 'ss')
      lemmas.add(base + 'de')
      lemmas.add(base + 'ed')
    }
  }

  // 13. -sion/-sive -> -t, -d, -de, -se (e.g. conversion -> convert, decision -> decide)
  for (const suf of ['sions', 'sion', 'sively', 'sive']) {
    if (t.endsWith(suf) && !t.endsWith('s' + suf) && t.length - suf.length >= 4) {
      const base = t.slice(0, -suf.length)
      lemmas.add(base + 't')
      lemmas.add(base + 'd')
      lemmas.add(base + 'de')
      lemmas.add(base + 'se')
    }
  }

  // Expand spelling variants and irregular families for every lemma
  const expanded = new Set<string>(lemmas)
  for (const lemma of lemmas) {
    for (const sv of getSpellingVariants(lemma)) {
      expanded.add(sv)
    }
    const irrGroup = IRREGULAR_WORD_MAP.get(lemma)
    if (irrGroup) {
      for (const irr of irrGroup) {
        expanded.add(irr)
      }
    }
  }

  return expanded
}

export function getWordStemsAndVariants(word: string): Set<string> {
  const w = word.toLowerCase().trim()
  const variants = new Set<string>([w])

  for (const sv of getSpellingVariants(w)) {
    variants.add(sv)
  }

  const irrGroup = IRREGULAR_WORD_MAP.get(w)
  if (irrGroup) {
    for (const irr of irrGroup) {
      variants.add(irr)
    }
  }

  for (const suffix of TARGET_STRIP_SUFFIXES) {
    if (w.endsWith(suffix) && w.length - suffix.length >= 4) {
      const stem = w.slice(0, w.length - suffix.length)
      variants.add(stem)
      if (stem.length >= 5 && stem[stem.length - 1] === stem[stem.length - 2]) {
        variants.add(stem.slice(0, -1))
      }
    }
  }

  return variants
}

export function definitionMentionsWordOrStem(defText: string, word: string): boolean {
  if (!defText || !word) return false
  const cleanDef = defText.toLowerCase()
  const target = word.toLowerCase().trim()
  if (!target) return false

  const targetVariants = getWordStemsAndVariants(target)
  const tokens = cleanDef.replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean)

  for (const token of tokens) {
    if (token.length < 3) continue

    if (targetVariants.has(token)) return true

    // Target is substring of token (e.g. token "paragraphs" contains "paragraph", "gaining" contains "gain")
    if (target.length >= 4 && token.includes(target)) return true

    // Token is substring of target (e.g. target "offshore" contains token "shore")
    if (token.length >= 4 && target.includes(token)) return true

    // Target stems/variants substring check
    for (const tv of targetVariants) {
      if (tv.length >= 4 && token.includes(tv)) return true
    }

    // Prefix-stripped & lemmatized token checks
    const tokenCandidates = [token]
    for (const prefix of COMMON_PREFIXES) {
      if (token.startsWith(prefix) && token.length - prefix.length >= 4) {
        tokenCandidates.push(token.slice(prefix.length))
      }
    }

    for (const candidate of tokenCandidates) {
      const lemmas = getTokenCandidateLemmas(candidate)
      for (const lemma of lemmas) {
        if (targetVariants.has(lemma)) return true

        // Compound target with known prefix (e.g. target "offshore" vs token "shores" -> lemma "shore")
        if (
          lemma.length >= 4 &&
          target.endsWith(lemma) &&
          COMMON_PREFIXES.includes(target.slice(0, target.length - lemma.length))
        ) {
          return true
        }
      }
    }
  }

  return false
}

// ── Content Word Similarity & Stemming Deduplication ────────────────────────
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren', 'as',
  'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'cannot',
  'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had',
  'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'i', 'if',
  'in', 'into', 'is', 'it', 'its', 'itself', 'let', 'me', 'more', 'most', 'my', 'myself', 'no', 'nor', 'not',
  'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves',
  'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very',
  'was', 'wasn', 'we', 'were', 'weren', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why',
  'with', 'won', 'would', 'you', 'your', 'yours', 'yourself', 'yourselves',
  // Common dictionary definition filler words
  'someone', 'something', 'act', 'action', 'state', 'manner', 'quality', 'type', 'kind', 'one', 'used',
  'make', 'made', 'giving', 'gives', 'cause', 'causing', 'person', 'place', 'thing', 'form', 'especially',
  'usually', 'often', 'pertaining', 'relating', 'characterized', 'become', 'becoming', 'having', 'like',
  'such', 'part', 'particular', 'specifically', 'means', 'referring', 'sense', 'general', 'etc', 'also'
])

function stemWord(w: string): string {
  let s = w.toLowerCase()
  for (const suf of ['ational', 'tion', 'sion', 'ing', 'ings', 'ed', 'ies', 'es', 'ers', 'er', 'est', 'ly', 'al', 'ity', 'ness', 'ful', 'less', 'ment', 'able', 'ible', 'ive', 'ize', 'ise', 's']) {
    if (s.endsWith(suf) && s.length - suf.length >= 3) {
      s = s.slice(0, -suf.length)
      break
    }
  }
  return s
}

export function extractContentWords(text: string): Set<string> {
  const rawWords = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
  const contentStems = new Set<string>()
  for (const w of rawWords) {
    if (w.length >= 3 && !STOP_WORDS.has(w)) {
      contentStems.add(stemWord(w))
    }
  }
  return contentStems
}

export function areDefinitionsTooSimilar(
  defA: string | { text: string; pos?: string },
  defB: string | { text: string; pos?: string }
): boolean {
  const textA = typeof defA === 'string' ? defA : defA?.text || ''
  const textB = typeof defB === 'string' ? defB : defB?.text || ''
  const posA = typeof defA === 'object' ? defA?.pos : undefined
  const posB = typeof defB === 'object' ? defB?.pos : undefined

  if (!textA || !textB) return false

  const setA = extractContentWords(textA)
  const setB = extractContentWords(textB)
  if (setA.size === 0 || setB.size === 0) return false

  let shared = 0
  for (const w of setA) {
    if (setB.has(w)) shared++
  }

  const unionSize = setA.size + setB.size - shared
  const jaccard = shared / unionSize
  const minOverlap = shared / Math.min(setA.size, setB.size)

  // Strictest checks:
  // 1. Same part of speech cannot share any key content stem
  if (posA && posB && posA === posB && shared >= 1) return true
  // 2. Any pair sharing 2 or more content stems
  if (shared >= 2) return true
  // 3. Significant overlap ratios
  if (jaccard > 0.20 || minOverlap > 0.28) return true
  // 4. Single shared stem in short definitions
  if (shared === 1 && Math.min(setA.size, setB.size) <= 5) return true

  return false
}

// ── Clean Definition Text ───────────────────────────────────────────────────
export function cleanDefinitionText(text: string): string {
  let cleaned = text.trim()

  // Remove trailing Wikipedia and Wiktionary artifacts e.g. "Wp.", "wp.", "(wp)", "[wp]"
  cleaned = cleaned.replace(/\s*(?:\.|\s)*\[?\bwp\b\]?\.?\s*$/i, '')
  cleaned = cleaned.replace(/\s*(?:\.|\s)*\[?wikipedia\]?\.?\s*$/i, '')

  // Remove leading parentheticals like "(transitive)", "(nautical)", "(slang)", "(figurative)"
  cleaned = cleaned.replace(/^\((?:transitive|intransitive|archaic|obsolete|slang|informal|formal|nautical|computing|rare|figurative|by extension|chiefly[^)]*)\)\s*/i, '')

  // Clean trailing punctuation and normalize spacing
  cleaned = cleaned.replace(/\s+/g, ' ').trim()
  cleaned = cleaned.replace(/\s+([.,;:!?])/g, '$1')
  cleaned = cleaned.replace(/(?<!\.)\.\.$/, '.')

  // Capitalize first letter
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  }

  // Ensure trailing period (unless already ending with terminal punctuation or a dangling colon)
  if (
    cleaned.length > 0 &&
    !cleaned.endsWith('.') &&
    !cleaned.endsWith('!') &&
    !cleaned.endsWith('?') &&
    !cleaned.endsWith(':')
  ) {
    cleaned += '.'
  }

  return cleaned
}

const INVALID_START_PATTERNS = [
  /^initialism of/i,
  /^acronym of/i,
  /^abbreviation of/i,
  /^short for/i,
  /^alternative (?:form|spelling|name) of/i,
  /^misspelling of/i,
  /^obsolete (?:form|spelling) of/i,
  /^eye dialect spelling of/i,
  /^surname/i,
  /^a (?:city|town|municipality|village|county|province|river|borough) in/i,
  /^an unincorporated community in/i,
  /^a (?:unisex|female|male) given name/i,
  /^the capital of/i,
]

const INVALID_CONTENT_PATTERNS = [
  /:\s*\.?$/,
  /\b(?:in any of the above|the above senses?|any of the above)\b/i,
  /^definitions? related to\b/i,
  /^meanings? relating to\b/i,
  /^any of various figurative meanings\b/i,
  /\bsee also\b\.?$/i,
  /^a subset thereof\b/i,
  /^(?:plural|past tense|past participle|present participle|third-person singular|simple past|comparative|superlative|gerund|inflection|diminutive|feminine|masculine) of\b/i,
  /\b(?:sexual intercourse|sexual activity|genitalia|genitals|copulate|copulation|masturbat\w*|ejaculat\w*|orgasm\w*|prostitut\w*|pornograph\w*|penis|vagina|testicle\w*|clitoris|erection|urinate\w*|defecat\w*|feces|faeces|excrement|someone'?s ass|bullshit|fuck\w*|shit\w*|bitch\w*|whore\w*|slut\w*|cunt\w*|dildo\w*|one-night stands?|recreational drugs?)\b/i,
]

export function isInvalidDefinition(text: string): boolean {
  const t = text.trim()
  if (t.length < MIN_DEFINITION_LENGTH || t.length > MAX_DEFINITION_LENGTH) return true
  return (
    INVALID_START_PATTERNS.some(p => p.test(t)) ||
    INVALID_CONTENT_PATTERNS.some(p => p.test(t))
  )
}

// ── Types ───────────────────────────────────────────────────────────────────
export interface PuzzleDefinition {
  num: number
  text: string
  pos: string
  synonyms?: string[]
}

export interface PuzzleCandidate {
  word: string
  synonyms: string[]
  definitions: PuzzleDefinition[]
}

export interface RawDefinition {
  text: string
  pos: string
  synonyms?: string[]
}

export interface WordApiResponse {
  definitions: RawDefinition[]
  synonyms: string[]
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// ── Synonym Validation and Filtering ─────────────────────────────────────────
export function isSynonymValid(synonym: string, word: string): boolean {
  if (!synonym || typeof synonym !== 'string') return false
  const s = synonym.trim().toLowerCase()
  const target = word.trim().toLowerCase()

  if (!s || s === target) return false

  // Must be single word with alphabetic characters only
  if (!/^[a-z]+$/i.test(s)) return false

  // Length constraints and work-safety blocklist
  if (s.length < 3 || s.length > 20) return false
  if (BLOCKED_WORDS.has(s)) return false

  // Prevent leak of target word, its stems, inflections, derivations, or spelling variants
  return !(definitionMentionsWordOrStem(s, target) || definitionMentionsWordOrStem(target, s))
}

export function filterSynonyms(rawSynonyms: string[], word: string, maxCount: number = MAX_SYNONYMS): string[] {
  const result: string[] = []
  const seen = new Set<string>()

  for (const syn of rawSynonyms) {
    if (!syn || typeof syn !== 'string') continue
    const cleaned = syn.trim().toLowerCase()
    if (!seen.has(cleaned) && isSynonymValid(cleaned, word)) {
      seen.add(cleaned)
      result.push(cleaned)
      if (result.length >= maxCount) break
    }
  }

  return result
}

// ── Fetch Synonyms from Datamuse API ──────────────────────────────────────────
export async function fetchDatamuseSynonyms(word: string): Promise<string[]> {
  try {
    const res = await fetch(`${DATAMUSE_API}?rel_syn=${encodeURIComponent(word)}`, {
      signal: AbortSignal.timeout(3500)
    })
    if (!res.ok) return []
    const data = await res.json() as { word: string; score?: number }[]
    if (!Array.isArray(data)) return []
    return data.map(item => item.word).filter(Boolean)
  } catch {
    return []
  }
}

// ── Unified Synonym Fetcher ──────────────────────────────────────────────────
export async function fetchSynonymsForWord(
  word: string,
  maxCount: number = MAX_SYNONYMS
): Promise<string[]> {
  const [dictData, datamuseSyns] = await Promise.all([
    getRawWordData(word).catch(() => null),
    fetchDatamuseSynonyms(word).catch(() => [])
  ])

  const dictSynonyms = dictData?.synonyms ?? []
  return filterSynonyms([...dictSynonyms, ...datamuseSyns], word, maxCount)
}

// ── Fetch & Parse Definitions and Synonyms from Dictionary API ───────────────
export async function getRawWordData(word: string): Promise<WordApiResponse | null> {
  try {
    let res: Response | null = null
    for (let attempt = 1; attempt <= 4; attempt++) {
      res = await fetch(`${DICT_API}/${encodeURIComponent(word)}`, {
        signal: AbortSignal.timeout(3500)
      })
      if (res.status !== 429) break
      if (attempt <= 3) {
        await sleep(2000 * attempt)
      }
    }
    if (!res || !res.ok) return null

    const data = await res.json() as any[]
    if (!Array.isArray(data) || data.length === 0) return null

    const rawDefs: RawDefinition[] = []
    const dictSynonyms: string[] = []

    for (const entry of data) {
      if (Array.isArray(entry.synonyms)) {
        dictSynonyms.push(...entry.synonyms)
      }

      for (const meaning of entry.meanings ?? []) {
        const pos = (meaning.partOfSpeech as string || 'noun').toLowerCase()
        if (Array.isArray(meaning.synonyms)) {
          dictSynonyms.push(...meaning.synonyms)
        }

        if (pos === 'proper noun' || pos === 'interjection' || pos === 'symbol') continue

        for (const def of meaning.definitions ?? []) {
          const text = def.definition?.trim()
          const defSyns = Array.isArray(def.synonyms) ? def.synonyms : []
          if (defSyns.length > 0) {
            dictSynonyms.push(...defSyns)
          }

          if (text && text.length >= MIN_DEFINITION_LENGTH && text.length <= MAX_DEFINITION_LENGTH) {
            const cleaned = cleanDefinitionText(text)
            if (!isInvalidDefinition(cleaned) && !definitionMentionsWordOrStem(cleaned, word)) {
              const filteredDefSyns = filterSynonyms(defSyns, word, 5)
              rawDefs.push({
                text: cleaned,
                pos,
                ...(filteredDefSyns.length > 0 ? { synonyms: filteredDefSyns } : {})
              })
            }
          }
        }
      }
    }

    if (rawDefs.length === 0) return null

    return {
      definitions: rawDefs,
      synonyms: dictSynonyms
    }
  } catch {
    return null
  }
}

export async function getRawMeanings(word: string): Promise<RawDefinition[] | null> {
  const wordData = await getRawWordData(word)
  return wordData ? wordData.definitions : null
}

// ── Select Balanced, Diverse Definitions ────────────────────────────────────
export function selectDiverseDefinitions(
  rawDefs: RawDefinition[],
  word: string
): RawDefinition[] | null {
  // 1. Filter out invalid or word-leaking definitions and group by Part of Speech
  const byPos = new Map<string, RawDefinition[]>()
  for (const def of rawDefs) {
    if (!def?.text || isInvalidDefinition(def.text) || definitionMentionsWordOrStem(def.text, word)) {
      continue
    }
    if (!byPos.has(def.pos)) byPos.set(def.pos, [])
    byPos.get(def.pos)!.push(def)
  }

  if (byPos.size < MIN_POS_VARIETY) return null

  // 2. Select candidates across PoS, ensuring no mutual similarity
  const selected: RawDefinition[] = []
  const posKeys = Array.from(byPos.keys())
  let addedAny = true

  while (selected.length < MAX_DEFINITIONS && addedAny) {
    addedAny = false
    for (const pos of posKeys) {
      if (selected.length >= MAX_DEFINITIONS) break
      const defsInPos = byPos.get(pos) || []

      for (let i = 0; i < defsInPos.length; i++) {
        const candidate = defsInPos[i]
        const isDuplicate = selected.some(s => areDefinitionsTooSimilar(s, candidate))
        if (!isDuplicate) {
          selected.push(candidate)
          defsInPos.splice(i, 1)
          addedAny = true
          break
        }
      }
    }
  }

  if (selected.length < MIN_DEFINITIONS) return null

  const finalPosSet = new Set(selected.map(s => s.pos))
  if (finalPosSet.size < MIN_POS_VARIETY) return null

  // Reverse so that secondary / less common clues appear first and most primary clue appears last
  return [...selected].reverse()
}

// ── Main CLI Runner ─────────────────────────────────────────────────────────
async function main() {
  console.log(`Fetching MIT 10k word list... (seed=${SEED}, target=${TARGET})`)
  const wordListRes = await fetch(WORD_LIST_URL)
  const wordListText = await wordListRes.text()

  const rng = mulberry32(SEED)
  const existingWords = INCLUDE_EXISTING
    ? new Set<string>()
    : new Set(PUZZLES.map(p => p.word.toLowerCase()))

  const rawLines = wordListText
    .split('\n')
    .map(w => w.trim().toLowerCase())
    .filter(Boolean)
  const allWordsSet = new Set(rawLines)

  const words = shuffle(
    rawLines.filter(w =>
      w.length >= MIN_WORD_LENGTH &&
      w.length <= MAX_WORD_LENGTH &&
      /^[a-z]+$/.test(w) &&
      !looksInflected(w, allWordsSet) &&
      !BLOCKED_WORDS.has(w) &&
      !existingWords.has(w)
    ),
    rng
  )

  console.log(`${words.length} eligible words after inflection, length, blocklist & existing filter. Scanning until ${TARGET} candidates found...\n`)

  const candidates: PuzzleCandidate[] = []
  const usedWords: string[] = Array.from(existingWords)
  let processed = 0

  for (const word of words) {
    if (candidates.length >= TARGET) break

    if (
      usedWords.some(
        u => u === word || definitionMentionsWordOrStem(word, u) || definitionMentionsWordOrStem(u, word)
      )
    ) {
      continue
    }

    processed++
    process.stdout.write(
      `\r[scanned ${processed}] ${word.padEnd(20)} → ${candidates.length}/${TARGET} candidates`
    )

    const rawData = await getRawWordData(word)
    await sleep(RATE_LIMIT_MS)

    if (!rawData || rawData.definitions.length < MIN_DEFINITIONS) continue

    const selectedDefs = selectDiverseDefinitions(rawData.definitions, word)
    if (!selectedDefs || selectedDefs.length < MIN_DEFINITIONS) continue

    // Fetch complementary synonyms from Datamuse (reusing already-fetched Dictionary API synonyms)
    const datamuseSyns = await fetchDatamuseSynonyms(word)
    const mergedSynonyms = filterSynonyms([...rawData.synonyms, ...datamuseSyns], word, MAX_SYNONYMS)

    usedWords.push(word)
    candidates.push({
      word: word.toUpperCase(),
      synonyms: mergedSynonyms,
      definitions: selectedDefs.map((d, i) => ({
        num: i + 1,
        text: d.text,
        pos: d.pos,
        ...(d.synonyms && d.synonyms.length > 0 ? { synonyms: d.synonyms } : {})
      }))
    })
  }

  console.log(`\n\nDone! Scanned ${processed} words, found ${candidates.length} candidates.\n`)
  console.log('='.repeat(70))

  for (const c of candidates) {
    console.log(`\n${c.word}`)
    if (c.synonyms && c.synonyms.length > 0) {
      console.log(`  Synonyms: ${c.synonyms.join(', ')}`)
    }
    for (const d of c.definitions) {
      const synInfo = d.synonyms && d.synonyms.length > 0 ? ` (synonyms: ${d.synonyms.join(', ')})` : ''
      console.log(`  ${d.num}. [${d.pos}] ${d.text}${synInfo}`)
    }
  }

  if (OUT_FILE) {
    writeFileSync(OUT_FILE, JSON.stringify(candidates, null, 2))
    console.log(`\n\nSaved ${candidates.length} candidates to ${OUT_FILE}`)
  }
}

if (process.argv[1]?.endsWith('generatePuzzles.ts')) {
  main().catch(console.error)
}
