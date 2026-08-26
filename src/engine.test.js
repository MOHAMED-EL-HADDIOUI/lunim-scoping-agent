import { describe, expect, it } from 'vitest'
import { EMPTY_FORM, SAMPLE, STEPS, briefText, buildScope, isStepValid, validationMessage, wordCount } from './engine.js'
import { assistantReply } from './AssistantGuide.jsx'

const stepOf = key => STEPS.find(item => item.key === key)

describe('wordCount', () => {
  it('counts words and ignores extra whitespace', () => {
    expect(wordCount('one two three')).toBe(3)
    expect(wordCount('  spaced   out\t words ')).toBe(3)
    expect(wordCount('')).toBe(0)
    expect(wordCount('   ')).toBe(0)
  })
})

describe('isStepValid', () => {
  it.each([
    ['idea', 'five good words right here', true],
    ['idea', 'only four words here', false],
    ['audience', 'one two three four', true],
    ['audience', 'one two three', false],
    ['evidence', 'two words', true],
    ['evidence', 'lonely', false],
    ['constraint', 'prove the format works', true],
    ['constraint', 'just three', false],
  ])('gates %s at its minimum (%s)', (key, value, expected) => {
    expect(isStepValid(stepOf(key), value)).toBe(expected)
  })
})

describe('validationMessage', () => {
  it('prompts for an empty answer', () => {
    expect(validationMessage(stepOf('idea'), '')).toBe('Add a response to continue.')
    expect(validationMessage(stepOf('idea'), '   ')).toBe('Add a response to continue.')
  })

  it('uses the singular for one missing word', () => {
    expect(validationMessage(stepOf('idea'), 'one two three four'))
      .toBe('Add 1 more word so the brief has enough context.')
  })

  it('uses the plural otherwise and clears once satisfied', () => {
    expect(validationMessage(stepOf('idea'), 'two words')).toContain('Add 3 more words')
    expect(validationMessage(stepOf('idea'), 'one two three four five')).toBe('')
  })
})

describe('buildScope stage classification', () => {
  const base = { ...EMPTY_FORM, idea: SAMPLE.idea, audience: SAMPLE.audience, constraint: SAMPLE.constraint }

  it('classifies a sourced metric plus clear idea as Shape', () => {
    const scope = buildScope({ ...base, evidence: SAMPLE.evidence })
    expect(scope.stage).toBe('Shape')
    expect(scope.profile.find(item => item.label === 'Evidence strength').level).toBe('Strong')
    expect(scope.verdict).toMatch(/promising/)
  })

  it('sends no-evidence ideas to Explore with Early evidence', () => {
    const scope = buildScope({ ...base, evidence: 'No evidence yet—it is just an idea we believe in.' })
    expect(scope.stage).toBe('Explore')
    expect(scope.profile.find(item => item.label === 'Evidence strength').level).toBe('Early')
    expect(scope.verdict).toMatch(/Compelling territory/)
    expect(scope.gaps[0]).toMatch(/still an assumption/)
  })

  it('keeps unsourced metrics at Validate with Developing evidence', () => {
    const scope = buildScope({ ...base, evidence: 'Around 40 people have shown early interest.' })
    expect(scope.stage).toBe('Validate')
    expect(scope.profile.find(item => item.label === 'Evidence strength').level).toBe('Developing')
    expect(scope.gaps[0]).toMatch(/repeatable test/)
  })
})

describe('buildScope signal levels and content', () => {
  it('derives each profile level from answer depth', () => {
    const scope = buildScope({
      idea: 'Too short.',
      audience: 'A medium-length audience description with some detail.',
      evidence: 'No evidence yet.',
      constraint: 'A constraint described with enough specific words to reach the top band here.',
    })
    const level = label => scope.profile.find(item => item.label === label).level
    expect(level('Idea clarity')).toBe('Early')
    expect(level('Audience focus')).toBe('Developing')
    expect(level('Constraint clarity')).toBe('Strong')
  })

  it('shapes brief content from the four answers', () => {
    const scope = buildScope(SAMPLE)
    expect(scope.concept).toBe(SAMPLE.idea.trim())
    expect(scope.audience).toMatch(/^Curious 25–45 year olds/)
    expect(scope.proposition).toContain('For curious')
    expect(scope.strengths).toHaveLength(3)
    expect(scope.gaps).toHaveLength(3)
    expect(scope.assumptions).toHaveLength(3)
    expect(scope.plan.map(phase => phase.window)).toEqual(['Days 1–3', 'Days 4–10', 'Days 11–21', 'Days 22–30'])
    expect(scope.signal).toBeTruthy()
  })

  it('marks long, specific ideas as testable strengths', () => {
    const scope = buildScope({ ...EMPTY_FORM, idea: `A ${'detailed '.repeat(20)}concept.` })
    expect(scope.strengths[0]).toBe('The core idea is specific enough to explain and test.')
  })

  it('clips very long constraints inside assumptions', () => {
    const longConstraint = `${'word '.repeat(30)}.`
    const scope = buildScope({ ...EMPTY_FORM, idea: 'An idea worth testing properly.', audience: 'People.', evidence: '', constraint: longConstraint })
    expect(scope.assumptions[2]).toContain('…')
    expect(scope.assumptions[2].includes('word '.repeat(30))).toBe(false)
  })
})

describe('briefText', () => {
  const brief = briefText(buildScope(SAMPLE))

  it('renders every section of the plain-text brief', () => {
    expect(brief.startsWith('LUNIM SCOPE — PROJECT BRIEF')).toBe(true)
    expect(brief).toContain(`STAGE: ${buildScope(SAMPLE).stage}`)
    for (const section of ['SIGNAL PROFILE', 'THE CONCEPT', 'THE AUDIENCE', 'VALUE HYPOTHESIS', 'WHAT IS WORKING', 'WHAT NEEDS VALIDATION', 'KEY ASSUMPTIONS', '30-DAY PLAN']) {
      expect(brief).toContain(section)
    }
    expect(brief.endsWith('Generated as a starting point, not a verdict.')).toBe(true)
  })
})

describe('assistantReply routing', () => {
  it('answers privacy questions locally', () => {
    const reply = assistantReply('Is my draft private?', STEPS[0], '', 'home')
    expect(reply.text).toMatch(/browser storage/i)
    expect(reply.suggestion).toBeUndefined()
  })

  it('offers an example suggestion for the active step', () => {
    const reply = assistantReply('Show me an example', stepOf('evidence'), '', 'form')
    expect(reply.suggestion).toBeTruthy()
    expect(reply.text).toContain('evidence')
  })

  it('asks for a rough draft before improving anything', () => {
    const reply = assistantReply('Improve my answer', STEPS[0], '   ', 'form')
    expect(reply.text).toMatch(/rough answer/i)
  })

  it('gives concrete coaching when someone is stuck', () => {
    const reply = assistantReply('I am stuck and do not know how to start', stepOf('constraint'), '', 'form')
    expect(reply.text).toMatch(/\[critical uncertainty\]/)
  })

  it('explains what belongs in an answer', () => {
    const reply = assistantReply('What should I include here?', stepOf('audience'), '', 'form')
    expect(reply.text).toMatch(/recognisable group/)
  })

  it('frames results as a discussion aid', () => {
    const reply = assistantReply('Tell me something random zzz qqq', stepOf('idea'), 'draft text', 'result')
    expect(reply.text).toMatch(/discussion aid/)
  })

  it('introduces the flow on home for unmatched questions', () => {
    const reply = assistantReply('zzz qqq ???', STEPS[0], '', 'home')
    expect(reply.text).toMatch(/four focused questions/)
  })

  it('falls back to step guidance on the form', () => {
    const reply = assistantReply('zzz qqq ???', stepOf('idea'), 'draft text', 'form')
    expect(reply.text).toContain('Name the format')
  })
})
