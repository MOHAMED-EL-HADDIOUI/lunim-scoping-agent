// Pure domain core: wizard configuration, answer validation and the
// deterministic analysis that turns the four answers into a scope brief.
// No React, no DOM, no storage — unit-testable as-is and the single seam
// to replace with a validated model call in production.

export const EMPTY_FORM = { idea: '', audience: '', evidence: '', constraint: '' }

export const SAMPLE = {
  idea: 'A short-form documentary series following independent craftspeople who are keeping endangered local skills alive across the UK.',
  audience: 'Curious 25–45 year olds who value culture, sustainability and beautifully told human stories; initially reached through YouTube and Instagram.',
  evidence: 'Three craftspeople have agreed to be filmed. A test interview reached 18k organic views and generated strong comments asking for a series.',
  constraint: 'We need to prove a repeatable format and audience demand before approaching sponsors or commissioning partners.',
}

export const STEPS = [
  {
    key: 'idea',
    short: 'Idea',
    eyebrow: 'The spark',
    title: 'What are you hoping to bring into the world?',
    hint: 'Describe the idea in your own words. It does not need to sound polished.',
    placeholder: 'e.g. A six-part documentary series that follows…',
    prompt: 'Include the format, subject and the change you want to create.',
    minWords: 5,
  },
  {
    key: 'audience',
    short: 'Audience',
    eyebrow: 'The people',
    title: 'Who should care—and why might they?',
    hint: 'Think beyond demographics. What do they value, need, or want to feel?',
    placeholder: 'e.g. First-time founders who feel overwhelmed by…',
    prompt: 'Include where you expect to reach them, if you know.',
    minWords: 4,
  },
  {
    key: 'evidence',
    short: 'Evidence',
    eyebrow: 'The signal',
    title: 'What tells you this idea has potential?',
    hint: 'Share anything real: conversations, data, access, partners, an audience, or a prototype.',
    placeholder: 'e.g. We interviewed 12 people and 9 said…',
    prompt: '“No evidence yet” is valid—it gives your first experiment a purpose.',
    minWords: 2,
  },
  {
    key: 'constraint',
    short: 'Constraint',
    eyebrow: 'The tension',
    title: 'What is the biggest thing standing in the way?',
    hint: 'Choose the constraint that would most change your next decision.',
    placeholder: 'e.g. We do not know which format will sustain attention…',
    prompt: 'Consider time, money, access, audience, rights, team or confidence.',
    minWords: 4,
  },
]

export function wordCount(value) {
  return value.trim().split(/\s+/).filter(Boolean).length
}

export function isStepValid(step, value) {
  return wordCount(value) >= step.minWords
}

export function validationMessage(step, value) {
  if (!value.trim()) return 'Add a response to continue.'
  const remaining = step.minWords - wordCount(value)
  return remaining > 0 ? `Add ${remaining} more ${remaining === 1 ? 'word' : 'words'} so the brief has enough context.` : ''
}

export function buildScope(form) {
  const evidenceLower = form.evidence.toLowerCase()
  const early = /no evidence|not yet|just an idea|none/.test(evidenceLower)
  const hasPositiveMetric = /\b(?:[1-9]\d*|0\.\d+)(?:[kKmM])?\b/.test(form.evidence)
  const hasEvidenceSource = /view|interview|agreed|user|response|comment|signed|sale|waitlist|test|prototype|partner/.test(evidenceLower)
  const strongEvidence = !early && hasPositiveMetric && hasEvidenceSource
  const clarityLevel = wordCount(form.idea) >= 15 ? 'Strong' : wordCount(form.idea) >= 8 ? 'Developing' : 'Early'
  const audienceLevel = wordCount(form.audience) >= 14 ? 'Strong' : wordCount(form.audience) >= 7 ? 'Developing' : 'Early'
  const evidenceLevel = strongEvidence ? 'Strong' : early ? 'Early' : 'Developing'
  const constraintLevel = wordCount(form.constraint) >= 12 ? 'Strong' : wordCount(form.constraint) >= 6 ? 'Developing' : 'Early'

  const concept = firstSentence(form.idea)
  const audience = firstSentence(form.audience)
  const signal = firstSentence(form.evidence)
  const constraint = firstSentence(form.constraint)
  const stage = early ? 'Explore' : strongEvidence && clarityLevel === 'Strong' ? 'Shape' : 'Validate'
  const verdict = early
    ? 'Compelling territory. The fastest path forward is evidence, not expansion.'
    : strongEvidence && clarityLevel === 'Strong'
      ? 'A promising concept with enough signal to shape into a focused proposition.'
      : 'A clear creative direction that now needs one focused proof point.'

  return {
    stage,
    verdict,
    concept,
    audience,
    proposition: `${concept} For ${lowerFirst(audience)}, the opportunity is to create a distinctive experience that turns interest into sustained attention—without overbuilding before the format is proven.`,
    profile: [
      { label: 'Idea clarity', level: clarityLevel, note: 'How specifically the concept can be explained and tested.' },
      { label: 'Audience focus', level: audienceLevel, note: 'How clearly the intended people and their motivation are defined.' },
      { label: 'Evidence strength', level: evidenceLevel, note: 'How much observable signal exists beyond enthusiasm.' },
      { label: 'Constraint clarity', level: constraintLevel, note: 'How clearly the main blocker can guide the next decision.' },
    ],
    strengths: [
      form.idea.length > 80 ? 'The core idea is specific enough to explain and test.' : 'The core idea has a clear creative centre.',
      strongEvidence ? 'A sourced, positive metric reduces pure assumption.' : 'There is an initial signal worth testing more deliberately.',
      'The primary constraint is named, which makes the next decision easier.',
    ],
    gaps: [
      early ? 'Audience demand is still an assumption, not evidence.' : 'The signal needs a repeatable test, not a one-off result.',
      'The smallest viable format and success threshold are not yet defined.',
      'Commercial fit should follow audience learning rather than lead it.',
    ],
    assumptions: [
      `That ${lowerFirst(audience)} will make time for this proposition.`,
      'That the creative format can be produced repeatedly at a sustainable cost.',
      `That solving “${trimQuote(constraint)}” unlocks the next meaningful commitment.`,
    ],
    plan: [
      { window: 'Days 1–3', title: 'Define the smallest proof', text: 'Choose one audience, one format and one behavioural signal that would count as meaningful demand.' },
      { window: 'Days 4–10', title: 'Build the test', text: 'Create one representative artefact—a teaser, scene, landing page or structured concept—and a short feedback script.' },
      { window: 'Days 11–21', title: 'Put it in front of people', text: 'Test with 8–12 relevant people. Capture behaviour and exact language, not just positive opinions.' },
      { window: 'Days 22–30', title: 'Make the next decision', text: 'Compare evidence with the success threshold. Refine, reposition or stop before seeking a larger commitment.' },
    ],
    signal,
  }
}

function firstSentence(value) {
  const clean = value.trim().replace(/\s+/g, ' ')
  const match = clean.match(/^.*?[.!?](?:\s|$)/)
  return (match ? match[0] : clean).replace(/[.!?]+$/, '') + '.'
}

function lowerFirst(value) {
  return value ? value.charAt(0).toLowerCase() + value.slice(1) : value
}

function trimQuote(value) {
  const clipped = value.replace(/[.!?]+$/, '')
  return clipped.length > 100 ? clipped.slice(0, 97) + '…' : clipped
}

export function briefText(result) {
  return `LUNIM SCOPE — PROJECT BRIEF\n\nSTAGE: ${result.stage}\n${result.verdict}\n\nSIGNAL PROFILE\n${result.profile.map(x => `• ${x.label}: ${x.level} — ${x.note}`).join('\n')}\n\nTHE CONCEPT\n${result.concept}\n\nTHE AUDIENCE\n${result.audience}\n\nVALUE HYPOTHESIS\n${result.proposition}\n\nWHAT IS WORKING\n${result.strengths.map(x => `• ${x}`).join('\n')}\n\nWHAT NEEDS VALIDATION\n${result.gaps.map(x => `• ${x}`).join('\n')}\n\nKEY ASSUMPTIONS\n${result.assumptions.map(x => `• ${x}`).join('\n')}\n\n30-DAY PLAN\n${result.plan.map(x => `${x.window} — ${x.title}\n${x.text}`).join('\n\n')}\n\nGenerated as a starting point, not a verdict.`
}
