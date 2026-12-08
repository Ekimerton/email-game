import { describe, it, expect } from 'vitest'
import { PUZZLES, getDailyPuzzle, getDateForPuzzleId, formatPrettyDate, getTodayDateString, getPuzzleDateForSendCron } from '../src/game'
import {
  definitionMentionsWordOrStem,
  areDefinitionsTooSimilar,
  getWordStemsAndVariants,
  isSynonymValid,
  filterSynonyms,
  fetchSynonymsForWord,
  selectDiverseDefinitions,
  cleanDefinitionText,
  isInvalidDefinition,
  looksInflected
} from '../scripts/helpers/generatePuzzles'

describe('Daily Puzzles Module', () => {
  it('should contain at least 50 valid puzzles in predefined list', () => {
    expect(PUZZLES.length).toBeGreaterThanOrEqual(50)

    const ids = new Set<string>()
    const dates = new Set<string>()
    const words = new Set<string>()

    for (let i = 0; i < PUZZLES.length; i++) {
      const puzzle = PUZZLES[i]
      expect(puzzle.id).toBe(String(i + 1))
      expect(puzzle.word).toBeDefined()
      expect(puzzle.word).toBe(puzzle.word.toUpperCase())
      expect(puzzle.word.length).toBeGreaterThanOrEqual(4)
      expect(puzzle.definitions.length).toBeGreaterThanOrEqual(4)
      expect(puzzle.definitions.length).toBeLessThanOrEqual(5)

      // Ensure unique IDs, sequential dates, and unique words
      expect(ids.has(puzzle.id)).toBe(false)
      expect(dates.has(puzzle.date)).toBe(false)
      expect(words.has(puzzle.word)).toBe(false)
      ids.add(puzzle.id)
      dates.add(puzzle.date)
      words.add(puzzle.word)
    }
  })

  it('should ensure all definitions are concise (<= 120 characters)', () => {
    for (const puzzle of PUZZLES) {
      for (const def of puzzle.definitions) {
        expect(
          def.length,
          `Definition too long (${def.length} chars) for "${puzzle.word}": "${def}"`
        ).toBeLessThanOrEqual(120)
        expect(def.length).toBeGreaterThanOrEqual(12)
      }
    }
  })

  it('should not have any definition containing the target word or its stem/inflections', () => {
    for (const puzzle of PUZZLES) {
      for (const def of puzzle.definitions) {
        const mentions = definitionMentionsWordOrStem(def, puzzle.word)
        expect(
          mentions,
          `Puzzle word "${puzzle.word}" is mentioned or leaked in definition: "${def}"`
        ).toBe(false)
      }
    }
  })

  it('should not have any synonym leaking the target word or its stem/inflections', () => {
    for (const puzzle of PUZZLES) {
      for (const syn of puzzle.synonyms ?? []) {
        expect(
          isSynonymValid(syn, puzzle.word),
          `Puzzle word "${puzzle.word}" has invalid/leaking synonym: "${syn}"`
        ).toBe(true)
      }
    }
  })

  it('should not contain duplicate or near-duplicate definitions within any puzzle', () => {
    for (const puzzle of PUZZLES) {
      for (let i = 0; i < puzzle.definitions.length; i++) {
        for (let j = i + 1; j < puzzle.definitions.length; j++) {
          const isTooSimilar = areDefinitionsTooSimilar(
            puzzle.definitions[i],
            puzzle.definitions[j]
          )
          expect(
            isTooSimilar,
            `Definitions too similar in puzzle "${puzzle.word}":\n  1. "${puzzle.definitions[i]}"\n  2. "${puzzle.definitions[j]}"`
          ).toBe(false)
        }
      }
    }
  })

  it('should return predefined puzzle for a known date', () => {
    const puzzle = getDailyPuzzle('2026-08-17')
    expect(puzzle.id).toBe('1')
    expect(puzzle.word).toBe(PUZZLES[0].word)
  })

  it('should return predefined puzzle when queried by puzzle ID or number', () => {
    const puzzleNum = getDailyPuzzle(1)
    expect(puzzleNum.id).toBe('1')
    expect(puzzleNum.word).toBe(PUZZLES[0].word)

    const puzzleStr = getDailyPuzzle('1')
    expect(puzzleStr.id).toBe('1')
    expect(puzzleStr.word).toBe(PUZZLES[0].word)

    const puzzleHash = getDailyPuzzle('#1')
    expect(puzzleHash.id).toBe('1')
    expect(puzzleHash.word).toBe(PUZZLES[0].word)

    const puzzleSecond = getDailyPuzzle(2)
    expect(puzzleSecond.id).toBe('2')
    expect(puzzleSecond.word).toBe(PUZZLES[1].word)
  })

  it('should return today\'s puzzle based on send cron switchover time (5 min before 15:00 UTC)', () => {
    const cronDate = getPuzzleDateForSendCron()
    const puzzle = getDailyPuzzle()
    expect(puzzle.date).toBe(cronDate)
  })

  it('should format today\'s date for a given timezone via getTodayDateString', () => {
    const estDate = getTodayDateString('America/New_York')
    expect(estDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('should fallback deterministically for an unknown future date', () => {
    const puzzle1 = getDailyPuzzle('2030-01-01')
    const puzzle2 = getDailyPuzzle('2030-01-01')

    expect(puzzle1.date).toBe('2030-01-01')
    expect(puzzle1.word).toBe(puzzle2.word)
  })

  it('should format YYYY-MM-DD date strings into pretty dates', () => {
    expect(formatPrettyDate('2026-08-08')).toBe('Aug 8, 2026')
    expect(formatPrettyDate('2026-08-05')).toBe('Aug 5, 2026')
    expect(formatPrettyDate('2026-09-13')).toBe('Sept 13, 2026')
    expect(formatPrettyDate('2026-01-15')).toBe('Jan 15, 2026')
    expect(formatPrettyDate('2026-12-31')).toBe('Dec 31, 2026')
  })

  it('should switch to weekdays-only puzzle schedule starting Sat 2026-11-28 without shifting #1-#61', () => {
    // Friday 2026-11-27 is Puzzle #61
    const fri = getDailyPuzzle('2026-11-27')
    expect(fri.id).toBe('61')
    expect(fri.date).toBe('2026-11-27')
    expect(getDateForPuzzleId(61)).toBe('2026-11-27')

    // Sat 2026-11-28 & Sun 2026-11-29 roll back to Friday's Puzzle #61
    const sat = getDailyPuzzle('2026-11-28')
    expect(sat.id).toBe('61')
    expect(sat.date).toBe('2026-11-27')
    const sun = getDailyPuzzle('2026-11-29')
    expect(sun.id).toBe('61')
    expect(sun.date).toBe('2026-11-27')

    // Cron date also rolls Sat/Sun back to Friday
    expect(getPuzzleDateForSendCron(new Date('2026-11-28T15:00:00Z'))).toBe('2026-11-27')
    expect(getPuzzleDateForSendCron(new Date('2026-11-29T15:00:00Z'))).toBe('2026-11-27')

    // Monday 2026-11-30 advances sequentially to Puzzle #62
    const mon = getDailyPuzzle('2026-11-30')
    expect(mon.id).toBe('62')
    expect(mon.date).toBe('2026-11-30')
    expect(getDateForPuzzleId(62)).toBe('2026-11-30')

    // Following Friday 2026-12-04 -> #66, Sat 2026-12-05 -> #66, Mon 2026-12-07 -> #67
    expect(getDailyPuzzle('2026-12-04').id).toBe('66')
    expect(getDailyPuzzle('2026-12-05').id).toBe('66')
    expect(getDailyPuzzle('2026-12-07').id).toBe('67')
    expect(getDateForPuzzleId(67)).toBe('2026-12-07')
  })
})

describe('Puzzle Generation Leak & Similarity Detection Unit Tests', () => {
  it('should detect direct word mentions and inflections', () => {
    expect(definitionMentionsWordOrStem('To acquire gain through work.', 'GAIN')).toBe(true)
    expect(definitionMentionsWordOrStem('The act of gaining something.', 'GAIN')).toBe(true)
    expect(definitionMentionsWordOrStem('What was gained in the transaction.', 'GAIN')).toBe(true)
    expect(definitionMentionsWordOrStem('To sort text into paragraphs.', 'PARAGRAPH')).toBe(true)
    expect(definitionMentionsWordOrStem('Covered in blood from the fight.', 'BLOODY')).toBe(true)
    expect(definitionMentionsWordOrStem('An island located away from shore.', 'OFFSHORE')).toBe(true)
    expect(definitionMentionsWordOrStem('A person to whom property is committed in trust.', 'TRUSTEE')).toBe(true)
    expect(definitionMentionsWordOrStem('A time of silence.', 'SILENT')).toBe(true)
  })

  it('should detect silent-e inflections, derivations, and prefixed variants', () => {
    expect(definitionMentionsWordOrStem('An act of driving animals forward, as to be captured, hunted etc.', 'DRIVE')).toBe(true)
    expect(definitionMentionsWordOrStem("A driver's license.", 'DRIVE')).toBe(true)
    expect(definitionMentionsWordOrStem('A self-driving vehicle.', 'DRIVE')).toBe(true)
    expect(definitionMentionsWordOrStem('Overdriving an engine.', 'DRIVE')).toBe(true)
    expect(definitionMentionsWordOrStem('A vehicle driven down a mountain road.', 'DRIVE')).toBe(true)
    expect(definitionMentionsWordOrStem('They drove across the valley.', 'DRIVE')).toBe(true)

    expect(definitionMentionsWordOrStem('Medical CPT coding.', 'CODE')).toBe(true)
    expect(definitionMentionsWordOrStem('Encoding binary data.', 'CODE')).toBe(true)
    expect(definitionMentionsWordOrStem('Decoding a secret signal.', 'CODE')).toBe(true)
    expect(definitionMentionsWordOrStem('A codification of statutes.', 'CODE')).toBe(true)

    expect(definitionMentionsWordOrStem('The act of removing something.', 'REMOVE')).toBe(true)
    expect(definitionMentionsWordOrStem('A surgical removal.', 'REMOVE')).toBe(true)
    expect(definitionMentionsWordOrStem('An irremovable stain.', 'REMOVE')).toBe(true)

    expect(definitionMentionsWordOrStem('To be engaged exploring in any of the above senses.', 'EXPLORE')).toBe(true)
    expect(definitionMentionsWordOrStem('An exploration of a cave.', 'EXPLORE')).toBe(true)
    expect(definitionMentionsWordOrStem('Exploratory surgery.', 'EXPLORE')).toBe(true)
    expect(definitionMentionsWordOrStem('Unexplored territory.', 'EXPLORE')).toBe(true)

    expect(definitionMentionsWordOrStem('To give pleasure to someone.', 'PLEASE')).toBe(true)
    expect(definitionMentionsWordOrStem('A pleasant evening.', 'PLEASE')).toBe(true)
    expect(definitionMentionsWordOrStem('A look of displeasure.', 'PLEASE')).toBe(true)

    expect(definitionMentionsWordOrStem('To write or tell romantic stories.', 'ROMANCE')).toBe(true)
    expect(definitionMentionsWordOrStem('A romantically charged scene.', 'ROMANCE')).toBe(true)
    expect(definitionMentionsWordOrStem('An unromantic gesture.', 'ROMANCE')).toBe(true)

    expect(definitionMentionsWordOrStem('The separation of church and state.', 'SEPARATE')).toBe(true)
    expect(definitionMentionsWordOrStem('Creative energy.', 'CREATE')).toBe(true)
    expect(definitionMentionsWordOrStem('A doubly reinforced wall.', 'DOUBLE')).toBe(true)
  })

  it('should detect irregular, -y->-i, -f->-ves, -sion, compound, and US/UK spelling leaks', () => {
    expect(definitionMentionsWordOrStem('The equivalent of a conversion in rugby.', 'CONVERT')).toBe(true)
    expect(definitionMentionsWordOrStem('Reconversion of assets.', 'CONVERT')).toBe(true)
    expect(definitionMentionsWordOrStem('Speech, conversation.', 'SPEAK')).toBe(true)
    expect(definitionMentionsWordOrStem('An outspoken critic.', 'SPEAK')).toBe(true)
    expect(definitionMentionsWordOrStem('True facts of reality.', 'TRUTH')).toBe(true)
    expect(definitionMentionsWordOrStem('An untrue claim.', 'TRUTH')).toBe(true)

    expect(definitionMentionsWordOrStem('A document that was copied.', 'COPY')).toBe(true)
    expect(definitionMentionsWordOrStem('Multiple copies of a page.', 'COPY')).toBe(true)
    expect(definitionMentionsWordOrStem('A photocopier machine.', 'COPY')).toBe(true)
    expect(definitionMentionsWordOrStem('Items carried on a wagon.', 'CARRY')).toBe(true)
    expect(definitionMentionsWordOrStem('A horse-drawn carriage.', 'CARRY')).toBe(true)

    expect(definitionMentionsWordOrStem('A variety of a colour.', 'COLOR')).toBe(true)
    expect(definitionMentionsWordOrStem('A colourful painting.', 'COLOR')).toBe(true)
    expect(definitionMentionsWordOrStem('Practising a musical scale.', 'PRACTICE')).toBe(true)
    expect(definitionMentionsWordOrStem('A medical practitioner.', 'PRACTICE')).toBe(true)
    expect(definitionMentionsWordOrStem('Centred around an axis.', 'CENTER')).toBe(true)
    expect(definitionMentionsWordOrStem('A defence mechanism.', 'DEFENSE')).toBe(true)

    expect(definitionMentionsWordOrStem('Falling leaves in autumn.', 'LEAF')).toBe(true)
    expect(definitionMentionsWordOrStem('Sharp kitchen knives.', 'KNIFE')).toBe(true)
    expect(definitionMentionsWordOrStem('An island near the shores.', 'OFFSHORE')).toBe(true)
  })

  it('should allow legitimate clean definitions and avoid false positives on unrelated words', () => {
    expect(definitionMentionsWordOrStem('A visible impression on a surface.', 'PRINT')).toBe(false)
    expect(definitionMentionsWordOrStem('To transform or change into another form.', 'CONVERT')).toBe(false)
    expect(definitionMentionsWordOrStem('A burden; a weight to be carried.', 'LOAD')).toBe(false)
    expect(definitionMentionsWordOrStem('An optical or other graphic representation.', 'IMAGE')).toBe(false)

    expect(definitionMentionsWordOrStem('A fish such as Atlantic cod.', 'CODE')).toBe(false)
    expect(definitionMentionsWordOrStem('To coddle a fragile child.', 'CODE')).toBe(false)
    expect(definitionMentionsWordOrStem('A police cop patrolling the street.', 'COPY')).toBe(false)
    expect(definitionMentionsWordOrStem('A bright orange carrot.', 'CARRY')).toBe(false)
    expect(definitionMentionsWordOrStem('A fast motor car on the highway.', 'CARRY')).toBe(false)
    expect(definitionMentionsWordOrStem('To place in an attitude or fixed position.', 'POSE')).toBe(false)
    expect(definitionMentionsWordOrStem('A positive electric charge.', 'POSE')).toBe(false)
    expect(definitionMentionsWordOrStem('A tall wooden post.', 'POSE')).toBe(false)
    expect(definitionMentionsWordOrStem('A thrilling adventure story.', 'STORE')).toBe(false)
    expect(definitionMentionsWordOrStem('A violent summer storm.', 'STORE')).toBe(false)
    expect(definitionMentionsWordOrStem('A sharp metal blade.', 'SHARE')).toBe(false)
    expect(definitionMentionsWordOrStem('A large ocean shark.', 'SHARE')).toBe(false)
    expect(definitionMentionsWordOrStem('High social status.', 'STATE')).toBe(false)
    expect(definitionMentionsWordOrStem('A bronze statue in the park.', 'STATE')).toBe(false)
    expect(definitionMentionsWordOrStem('To provide assistance to others.', 'PROVE')).toBe(false)
    expect(definitionMentionsWordOrStem('A flowing river in spring.', 'FLOWER')).toBe(false)
    expect(definitionMentionsWordOrStem('Showing great courage.', 'SHOWER')).toBe(false)
    expect(definitionMentionsWordOrStem('A layout of cards arranged for a reading.', 'SPREAD')).toBe(false)
    expect(definitionMentionsWordOrStem('A vague notion of the truth.', 'NOTE')).toBe(false)
    expect(definitionMentionsWordOrStem('Nothing of importance or notice.', 'NOTE')).toBe(false)
  })

  it('should filter leaked definitions and invalid stubs inside selectDiverseDefinitions', () => {
    const rawDefs = [
      { text: 'An act of driving animals forward, as to be captured, hunted etc.', pos: 'noun' },
      { text: 'Ability; specifically:', pos: 'noun' },
      { text: 'To be engaged exploring in any of the above senses.', pos: 'verb' },
      { text: 'A device that reads and writes data on a disk or storage medium.', pos: 'noun' },
      { text: 'Motivation to achieve something; ambition and energy.', pos: 'noun' },
      { text: 'To direct a vehicle powered by a horse, ox or similar animal.', pos: 'verb' },
      { text: 'To provide an impetus for motion or physical change.', pos: 'verb' },
    ]

    const selected = selectDiverseDefinitions(rawDefs, 'DRIVE')
    expect(selected).not.toBeNull()
    expect(selected!.length).toBe(4)
    expect(selected!.some(d => d.text.includes('driving'))).toBe(false)
    expect(selected!.some(d => d.text.endsWith(':'))).toBe(false)
    expect(selected!.some(d => d.text.includes('above senses'))).toBe(false)
  })

  it('should clean punctuation spacing and reject invalid Wiktionary stub patterns', () => {
    expect(cleanDefinitionText('Ability ; specifically :')).toBe('Ability; specifically:')
    expect(cleanDefinitionText('The swell of the sea ..')).toBe('The swell of the sea.')
    expect(cleanDefinitionText('Wait...')).toBe('Wait...')

    expect(isInvalidDefinition('Ability; specifically:')).toBe(true)
    expect(isInvalidDefinition('Ability; specifically:.')).toBe(true)
    expect(isInvalidDefinition('To act in any of the above senses.')).toBe(true)
    expect(isInvalidDefinition('Definitions related to standing nearby.')).toBe(true)
    expect(isInvalidDefinition('A marine reptile. See also.')).toBe(true)
    expect(isInvalidDefinition('A subset thereof:.')).toBe(true)
    expect(isInvalidDefinition('Plural of widget.')).toBe(true)
    expect(isInvalidDefinition('Meanings relating to a wind instrument.')).toBe(true)
    expect(isInvalidDefinition('Any of various figurative meanings, regularly dead metaphors.')).toBe(true)
    expect(isInvalidDefinition('To engage in sexual intercourse.')).toBe(true)
    expect(isInvalidDefinition("A man's genitalia.")).toBe(true)
    expect(isInvalidDefinition("To kick someone's ass or chew someone out.")).toBe(true)
    expect(isInvalidDefinition('A sturdy wooden table with four legs.')).toBe(false)
  })

  it('should filter out inflected words while allowing base words via looksInflected', () => {
    const sampleWordList = new Set(['age', 'low', 'mat', 'put', 'fire', 'line', 'eat', 'type', 'zone', 'field', 'speed', 'spring', 'forest', 'status', 'pass'])
    for (const inflected of ['mats', 'puts', 'fired', 'lined', 'eating', 'typing', 'zoning', 'born']) {
      expect(looksInflected(inflected, sampleWordList), `Expected ${inflected} to be flagged`).toBe(true)
    }
    expect(looksInflected('aging', sampleWordList)).toBe(true)
    expect(looksInflected('lowest', sampleWordList)).toBe(true)

    for (const baseWord of ['field', 'speed', 'spring', 'forest', 'status', 'pass']) {
      expect(looksInflected(baseWord, sampleWordList), `Expected ${baseWord} to be allowed`).toBe(false)
    }
  })

  it('should detect near-duplicate definitions', () => {
    const def1 = 'An injury to a person by which the skin is divided.'
    const def2 = 'An injury, such as a cut or tear, to the skin.'
    expect(areDefinitionsTooSimilar(def1, def2)).toBe(true)

    const defDistinct1 = 'To fill a firearm with munition.'
    const defDistinct2 = 'A burden; a weight to be carried.'
    expect(areDefinitionsTooSimilar(defDistinct1, defDistinct2)).toBe(false)
  })
})

describe('Synonym Validation and Filtering Unit Tests', () => {
  it('should accept valid clean synonyms', () => {
    expect(isSynonymValid('injury', 'WOUND')).toBe(true)
    expect(isSynonymValid('hurt', 'WOUND')).toBe(true)
    expect(isSynonymValid('damage', 'WOUND')).toBe(true)
    expect(isSynonymValid('profit', 'GAIN')).toBe(true)
    expect(isSynonymValid('advance', 'GAIN')).toBe(true)
    expect(isSynonymValid('quiet', 'SILENT')).toBe(true)
    expect(isSynonymValid('speechless', 'SILENT')).toBe(true)
  })

  it('should reject exact match with target word', () => {
    expect(isSynonymValid('wound', 'WOUND')).toBe(false)
    expect(isSynonymValid('WOUND', 'WOUND')).toBe(false)
    expect(isSynonymValid('gain', 'GAIN')).toBe(false)
  })

  it('should reject inflections, silent-e stems, irregulars, derivations, US/UK variants, and blocked words', () => {
    expect(isSynonymValid('wounds', 'WOUND')).toBe(false)
    expect(isSynonymValid('wounding', 'WOUND')).toBe(false)
    expect(isSynonymValid('wounded', 'WOUND')).toBe(false)
    expect(isSynonymValid('gains', 'GAIN')).toBe(false)
    expect(isSynonymValid('gaining', 'GAIN')).toBe(false)
    expect(isSynonymValid('gained', 'GAIN')).toBe(false)
    expect(isSynonymValid('gainful', 'GAIN')).toBe(false)
    expect(isSynonymValid('regain', 'GAIN')).toBe(false)
    expect(isSynonymValid('silence', 'SILENT')).toBe(false)
    expect(isSynonymValid('silently', 'SILENT')).toBe(false)
    expect(isSynonymValid('bloodying', 'BLOODY')).toBe(false)
    expect(isSynonymValid('driving', 'DRIVE')).toBe(false)
    expect(isSynonymValid('drove', 'DRIVE')).toBe(false)
    expect(isSynonymValid('codification', 'CODE')).toBe(false)
    expect(isSynonymValid('colour', 'COLOR')).toBe(false)
    expect(isSynonymValid('conversion', 'CONVERT')).toBe(false)
    expect(isSynonymValid('pleasure', 'PLEASE')).toBe(false)
    expect(isSynonymValid('fag', 'SMOKE')).toBe(false)
    expect(isSynonymValid('shag', 'BEAT')).toBe(false)
    expect(isSynonymValid('arse', 'REAR')).toBe(false)
    expect(isSynonymValid('boob', 'BREAST')).toBe(false)
  })

  it('should reject invalid formats (multi-word phrases, non-alphabetic characters, out of range lengths)', () => {
    expect(isSynonymValid('cut open', 'WOUND')).toBe(false)
    expect(isSynonymValid('hit-and-run', 'WOUND')).toBe(false)
    expect(isSynonymValid('wound123', 'WOUND')).toBe(false)
    expect(isSynonymValid('w', 'WOUND')).toBe(false)
    expect(isSynonymValid('ab', 'WOUND')).toBe(false)
    expect(isSynonymValid('a'.repeat(25), 'WOUND')).toBe(false)
    expect(isSynonymValid('', 'WOUND')).toBe(false)
  })

  it('should filter, deduplicate, normalize and limit raw synonyms', () => {
    const raw = [
      'injury',
      'INJURY',
      'hurt',
      'wounding',
      'wound',
      'laceration',
      'trauma',
      'cut',
      'bruise',
      'lesion',
      'damage',
      'harm'
    ]

    const filtered = filterSynonyms(raw, 'WOUND', 5)
    expect(filtered).toEqual(['injury', 'hurt', 'laceration', 'trauma', 'cut'])
    expect(filtered.length).toBe(5)
    expect(filtered.includes('wounding')).toBe(false)
    expect(filtered.includes('wound')).toBe(false)
  })

  it('should handle zero or few synonyms gracefully as secondary clues', () => {
    expect(filterSynonyms([], 'WORD')).toEqual([])
    expect(filterSynonyms(['word', 'words', 'wording'], 'WORD')).toEqual([])
    expect(filterSynonyms(['single'], 'WORD')).toEqual(['single'])
  })
})

