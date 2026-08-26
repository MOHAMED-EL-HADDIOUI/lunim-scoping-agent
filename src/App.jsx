import { useEffect, useMemo, useRef, useState } from 'react'
import AssistantGuide from './AssistantGuide.jsx'

const EMPTY_FORM = { idea: '', audience: '', evidence: '', constraint: '' }
const DRAFT_KEY = 'lunim-scope-draft'
const THEME_KEY = 'lunim-scope-theme'

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || document.documentElement.dataset.theme || 'light'
  } catch {
    return 'light'
  }
}

function loadDraft() {
  try {
    const saved = sessionStorage.getItem(DRAFT_KEY)
    return saved ? { ...EMPTY_FORM, ...JSON.parse(saved) } : EMPTY_FORM
  } catch {
    return EMPTY_FORM
  }
}

function saveDraft(form) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form))
  } catch {
    // The prototype still works when storage is unavailable.
  }
}

const SAMPLE = {
  idea: 'A short-form documentary series following independent craftspeople who are keeping endangered local skills alive across the UK.',
  audience: 'Curious 25–45 year olds who value culture, sustainability and beautifully told human stories; initially reached through YouTube and Instagram.',
  evidence: 'Three craftspeople have agreed to be filmed. A test interview reached 18k organic views and generated strong comments asking for a series.',
  constraint: 'We need to prove a repeatable format and audience demand before approaching sponsors or commissioning partners.',
}

const STEPS = [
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


function Icon({ name, size = 18 }) {
  const paths = {
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    back: <><path d="m11 17-5-5 5-5"/><path d="M6 12h12"/></>,
    spark: <><path d="m12 3-1.2 4.2a5 5 0 0 1-3.5 3.5L3 12l4.3 1.2a5 5 0 0 1 3.5 3.5L12 21l1.2-4.3a5 5 0 0 1 3.5-3.5L21 12l-4.3-1.3a5 5 0 0 1-3.5-3.5Z"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    copy: <><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    download: <><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></>,
    reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    time: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    close: <><path d="m6 6 12 12"/><path d="M18 6 6 18"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/></>,
    moon: <path d="M20.7 15.3A8 8 0 0 1 8.7 3.3 8.5 8.5 0 1 0 20.7 15.3Z"/>, 
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Logo() {
  return (
    <div className="logo" aria-label="Lunim Scope">
      <span className="logo-mark"><span /></span>
      <span className="logo-word">LUNIM</span>
      <span className="logo-product">SCOPE</span>
    </div>
  )
}

function wordCount(value) {
  return value.trim().split(/\s+/).filter(Boolean).length
}

function isStepValid(step, value) {
  return wordCount(value) >= step.minWords
}

function validationMessage(step, value) {
  if (!value.trim()) return 'Add a response to continue.'
  const remaining = step.minWords - wordCount(value)
  return remaining > 0 ? `Add ${remaining} more ${remaining === 1 ? 'word' : 'words'} so the brief has enough context.` : ''
}

function buildScope(form) {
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

function briefText(result) {
  return `LUNIM SCOPE — PROJECT BRIEF\n\nSTAGE: ${result.stage}\n${result.verdict}\n\nSIGNAL PROFILE\n${result.profile.map(x => `• ${x.label}: ${x.level} — ${x.note}`).join('\n')}\n\nTHE CONCEPT\n${result.concept}\n\nTHE AUDIENCE\n${result.audience}\n\nVALUE HYPOTHESIS\n${result.proposition}\n\nWHAT IS WORKING\n${result.strengths.map(x => `• ${x}`).join('\n')}\n\nWHAT NEEDS VALIDATION\n${result.gaps.map(x => `• ${x}`).join('\n')}\n\nKEY ASSUMPTIONS\n${result.assumptions.map(x => `• ${x}`).join('\n')}\n\n30-DAY PLAN\n${result.plan.map(x => `${x.window} — ${x.title}\n${x.text}`).join('\n\n')}\n\nGenerated as a starting point, not a verdict.`
}

export default function App() {
  const [view, setView] = useState('home')
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(loadDraft)
  const [result, setResult] = useState(null)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [theme, setTheme] = useState(loadTheme)
  const feedbackTimer = useRef(null)
  const resultHeading = useRef(null)

  const current = STEPS[step]
  const currentWords = wordCount(form[current.key])
  const answeredCount = useMemo(() => STEPS.filter(item => isStepValid(item, form[item.key])).length, [form])
  const progress = ((step + 1) / STEPS.length) * 100
  const hasDraft = Object.values(form).some(value => value.trim())

  useEffect(() => () => clearTimeout(feedbackTimer.current), [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Theme still applies when storage is unavailable.
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0e100e' : '#f4f2ec')
  }, [theme])

  useEffect(() => {
    if (view === 'result') resultHeading.current?.focus()
  }, [view])

  function toggleTheme() {
    setTheme(previous => previous === 'dark' ? 'light' : 'dark')
  }

  function begin(withSample = false) {
    if (withSample && hasDraft && !window.confirm('Replace your current draft with the example project?')) return
    const nextForm = withSample ? SAMPLE : form
    if (withSample) {
      setForm(SAMPLE)
      saveDraft(SAMPLE)
    }
    const firstIncomplete = STEPS.findIndex(item => !isStepValid(item, nextForm[item.key]))
    setStep(firstIncomplete === -1 ? 0 : firstIncomplete)
    setErrors({})
    setView('form')
    window.scrollTo(0, 0)
  }

  function goHome() {
    setView('home')
    window.scrollTo(0, 0)
  }

  function startGeneration() {
    const invalidIndex = STEPS.findIndex(item => !isStepValid(item, form[item.key]))
    if (invalidIndex !== -1) {
      const invalidStep = STEPS[invalidIndex]
      setStep(invalidIndex)
      setErrors(previous => ({ ...previous, [invalidStep.key]: validationMessage(invalidStep, form[invalidStep.key]) }))
      setView('form')
      return
    }

    setView('loading')
    window.scrollTo(0, 0)
    const generated = buildScope(form)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setResult(generated)
      setView('result')
      window.scrollTo(0, 0)
    }))
  }

  function submitStep(event) {
    event.preventDefault()
    const message = validationMessage(current, form[current.key])
    if (message) {
      setErrors(previous => ({ ...previous, [current.key]: message }))
      return
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      window.scrollTo(0, 0)
    } else {
      startGeneration()
    }
  }

  function updateAnswer(value) {
    setForm(previous => {
      const nextForm = { ...previous, [current.key]: value }
      saveDraft(nextForm)
      return nextForm
    })
    if (errors[current.key] && isStepValid(current, value)) {
      setErrors(previous => ({ ...previous, [current.key]: '' }))
    }
  }

  function validateOnBlur() {
    if (!form[current.key].trim()) return
    setErrors(previous => ({ ...previous, [current.key]: validationMessage(current, form[current.key]) }))
  }

  function reset() {
    try {
      sessionStorage.removeItem(DRAFT_KEY)
    } catch {
      // Storage may be unavailable in privacy-restricted contexts.
    }
    setForm(EMPTY_FORM)
    setResult(null)
    setErrors({})
    setStep(0)
    setView('home')
    window.scrollTo(0, 0)
  }

  function refineAnswers() {
    setStep(0)
    setView('form')
    window.scrollTo(0, 0)
  }

  function showFeedback(type, message) {
    clearTimeout(feedbackTimer.current)
    setFeedback({ type, message })
    feedbackTimer.current = setTimeout(() => setFeedback(null), 2600)
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(briefText(result))
      showFeedback('success', 'Brief copied to your clipboard.')
    } catch {
      showFeedback('error', 'Copy failed. Download the brief instead.')
    }
  }

  function downloadBrief() {
    try {
      const blob = new Blob([briefText(result)], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'lunim-scope-brief.txt'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      showFeedback('success', 'Download started.')
    } catch {
      showFeedback('error', 'Download failed. Please try again.')
    }
  }

  return (
    <div className={`app view-${view}`}>
      <header className="site-header">
        <button className="logo-button" onClick={goHome} aria-label="Return to the Lunim Scope home page"><Logo /></button>
        <div className="header-right">
          {view === 'home' && (
            <nav className="header-nav" aria-label="Primary navigation">
              <a href="#method">Method</a>
              <button className="header-cta" onClick={() => begin(false)}>{hasDraft ? 'Continue scope' : 'Start scoping'} <Icon name="arrow" size={15} /></button>
            </nav>
          )}
          {view === 'form' && <span className="header-status">Step {step + 1} of {STEPS.length} · {current.short}</span>}
          {view === 'loading' && <button className="text-button" onClick={() => setView('form')}><Icon name="back" /> Back to answers</button>}
          {view === 'result' && <button className="text-button" onClick={reset}><Icon name="reset" /> New scope</button>}
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={theme === 'dark'} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} /></button>
        </div>
      </header>

      {view === 'home' && (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="pulse-dot" /> A 3-minute clarity sprint</div>
              <h1>Give your idea a <em>clearer shape.</em></h1>
              <p className="hero-lead">Turn an early media concept into a decision-ready brief with visible assumptions, evidence gaps and one focused next move.</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => begin(false)}>{hasDraft ? 'Continue my scope' : 'Scope my idea'} <Icon name="arrow" /></button>
                <button className="button secondary" onClick={() => begin(true)}>Explore with an example</button>
              </div>
              {hasDraft && <p className="draft-note" role="status"><Icon name="edit" size={15} /> Draft saved in this session · {answeredCount} of 4 answers ready</p>}
              {!hasDraft && <p className="privacy-note"><Icon name="shield" size={15} /> Prototype analysis runs locally. Your answers are not stored.</p>}
              <div className="hero-metrics" aria-label="Experience summary">
                <div><strong>04</strong><span>thoughtful prompts</span></div>
                <div><strong>≈3m</strong><span>to first direction</span></div>
                <div><strong>01</strong><span>shareable brief</span></div>
              </div>
            </div>

            <div className="hero-art" aria-label="Example project scope preview">
              <div className="artifact-backdrop" />
              <article className="scope-artifact">
                <div className="artifact-top"><span>PROJECT / 01</span><span className="artifact-stage">VALIDATE</span></div>
                <p className="artifact-kicker">A possible direction</p>
                <h2>Endangered<br/><em>Crafts</em></h2>
                <p className="artifact-summary">A short-form documentary series built around human stories and living heritage.</p>
                <div className="artifact-signals">
                  <div><span>Idea clarity</span><i><b style={{ width: '82%' }} /></i></div>
                  <div><span>Audience focus</span><i><b style={{ width: '68%' }} /></i></div>
                  <div><span>Evidence</span><i><b style={{ width: '56%' }} /></i></div>
                </div>
                <div className="artifact-footer"><Icon name="spark" size={15} /><span>CLARITY BEFORE COMPLEXITY</span></div>
              </article>
              <span className="artifact-note note-one">Start with the signal</span>
              <span className="artifact-note note-two">Make uncertainty visible</span>
            </div>
          </section>

          <section className="outcomes" id="method">
            <div className="section-heading">
              <p className="section-kicker">Designed for the messy beginning</p>
              <h2>Less theatre.<br/><em>More useful clarity.</em></h2>
              <p>Open-ended chat often produces more words. Lunim Scope creates a shared object you can question, refine and act on.</p>
            </div>
            <div className="outcome-grid">
              <article className="outcome-card outcome-featured"><span>01 / Guide</span><h3>Prompts that make thinking easier</h3><p>Four high-signal questions replace blank-page anxiety with a calm, visible path.</p><div className="mini-flow"><i>Idea</i><i>People</i><i>Signal</i><i>Tension</i></div></article>
              <article className="outcome-card"><span>02 / Reveal</span><h3>Assumptions stay visible</h3><p>Generated hypotheses are labelled—not disguised as facts.</p><div className="assumption-chip"><Icon name="info" size={15} /> Useful to test</div></article>
              <article className="outcome-card"><span>03 / Decide</span><h3>A next move, not a masterplan</h3><p>Leave with a 30-day evidence plan built for learning before investment.</p><div className="decision-mark">30<span>days</span></div></article>
              <article className="outcome-card outcome-dark"><span>04 / Share</span><h3>Make the idea discussable</h3><p>Copy or download a concise brief for collaborators, funders or a Lunim discovery session.</p><Icon name="arrow" size={25} /></article>
            </div>
          </section>
        </main>
      )}

      {view === 'form' && (
        <main className="form-shell">
          <div className="progress-track" role="progressbar" aria-label="Scoping progress" aria-valuemin="1" aria-valuemax="4" aria-valuenow={step + 1} aria-valuetext={`Step ${step + 1} of 4: ${current.short}`}><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
          <div className="form-layout">
            <aside className="step-panel" aria-label="Scoping steps">
              <div className="step-panel-intro"><p className="section-kicker">Build your signal</p><h2>Four prompts.<br/>One clear brief.</h2><p>Your answers stay editable until you are ready.</p></div>
              <ol className="step-list">
                {STEPS.map((item, index) => {
                  const complete = isStepValid(item, form[item.key])
                  const firstIncomplete = STEPS.findIndex(candidate => !isStepValid(candidate, form[candidate.key]))
                  const canVisit = firstIncomplete === -1 || index <= firstIncomplete
                  return <li key={item.key}><button type="button" className={`${index === step ? 'current' : ''} ${complete ? 'complete' : ''}`} onClick={() => setStep(index)} aria-current={index === step ? 'step' : undefined} disabled={!canVisit}><span>{complete ? <Icon name="check" size={14} /> : `0${index + 1}`}</span><div><strong>{item.short}</strong><small>{index === step ? item.eyebrow : complete ? 'Answer ready' : 'Not started'}</small></div></button></li>
                })}
              </ol>
              <div className="step-trust"><Icon name="shield" size={17} /><span>No login. No uploads.<br/>Nothing is saved remotely.</span></div>
            </aside>

            <form className="question-panel" onSubmit={submitStep} noValidate key={current.key}>
              <div className="question-meta"><span>{current.eyebrow}</span><span>{String(step + 1).padStart(2, '0')} / 04</span></div>
              <h1 id={`${current.key}-question`}>{current.title}</h1>
              <p className="question-hint" id={`${current.key}-hint`}>{current.hint}</p>
              <label className="field-label" id={`${current.key}-label`} htmlFor="answer">Your answer</label>
              <textarea
                id="answer"
                autoFocus
                value={form[current.key]}
                onChange={event => updateAnswer(event.target.value)}
                onBlur={validateOnBlur}
                placeholder={current.placeholder}
                maxLength={600}
                aria-invalid={Boolean(errors[current.key])}
                aria-labelledby={`${current.key}-question ${current.key}-label`}
                aria-describedby={`${current.key}-hint ${current.key}-prompt ${current.key}-error`}
              />
              <div className="field-meta"><span id={`${current.key}-prompt`}><Icon name="info" size={13} /> {current.prompt}</span><span>{currentWords} words</span></div>
              <div className="error-slot" id={`${current.key}-error`} aria-live="polite">{errors[current.key] && <p className="field-error"><Icon name="info" size={15} /> {errors[current.key]}</p>}</div>
              <div className="form-actions">
                <button className="button ghost" type="button" onClick={() => step === 0 ? goHome() : setStep(step - 1)}><Icon name="back" /> {step === 0 ? 'Home' : 'Previous'}</button>
                <button className="button primary" type="submit">{step === STEPS.length - 1 ? 'Build my scope' : 'Save & continue'} <Icon name={step === STEPS.length - 1 ? 'spark' : 'arrow'} /></button>
              </div>
            </form>
          </div>
        </main>
      )}

      {view === 'loading' && (
        <main className="loading-shell" aria-busy="true">
          <section className="loading-copy">
            <p className="section-kicker">Preparing your local brief</p>
            <h1>Turning four answers<br/>into one <em>useful direction.</em></h1>
            <p>We are not judging the idea. We are finding the next question worth answering.</p>
            <p className="loading-status" role="status" aria-live="polite"><span /> Structuring your scope…</p>
          </section>
          <div className="analysis-preview" aria-hidden="true">
            <div className="analysis-orbit"><span /></div>
            <div className="analysis-sheet"><i className="skeleton short"/><i className="skeleton title"/><i className="skeleton title second"/><div className="skeleton-grid"><i/><i/><i/></div><i className="skeleton line"/><i className="skeleton line short"/></div>
          </div>
        </main>
      )}

      {view === 'result' && result && (
        <main className="result-shell">
          <section className="result-hero">
            <div className="result-heading">
              <div className="result-overline"><span>YOUR PROJECT SCOPE</span><span>STAGE / {result.stage.toUpperCase()}</span></div>
              <h1 ref={resultHeading} tabIndex="-1">{result.verdict}</h1>
              <p>This is a direction for discussion—not an automated verdict on commercial viability.</p>
            </div>
            <aside className="next-signal">
              <span className="signal-orbit"><Icon name="spark" size={22} /></span>
              <div><small>RECOMMENDED FOCUS</small><strong>{result.stage === 'Explore' ? 'Find one real audience signal' : result.stage === 'Shape' ? 'Define the repeatable proposition' : 'Prove one focused demand signal'}</strong></div>
            </aside>
          </section>

          <nav className="result-actions" aria-label="Brief actions">
            <button className="button secondary" onClick={refineAnswers}><Icon name="edit" /> Refine answers</button>
            <button className="button secondary" onClick={copyBrief}><Icon name="copy" /> Copy brief</button>
            <button className="button dark" onClick={downloadBrief}><Icon name="download" /> Download brief</button>
          </nav>

          <section className="signal-profile" aria-labelledby="profile-title">
            <div className="profile-heading"><p className="section-kicker">Directional signal profile</p><h2 id="profile-title">Where the idea feels clear—and where it is still early.</h2><p>These levels reflect the detail and evidence in your four answers. They are prompts for discussion, not objective scores.</p></div>
            <div className="profile-grid">{result.profile.map((item, index) => <article key={item.label}><div className="profile-top"><span>0{index + 1}</span><strong className={`level-${item.level.toLowerCase()}`}>{item.level}</strong></div><h3>{item.label}</h3><p>{item.note}</p><div className={`profile-meter meter-${item.level.toLowerCase()}`} aria-label={`${item.label}: ${item.level}`}><i/><i/><i/></div></article>)}</div>
          </section>

          <section className="brief-grid">
            <article className="brief-card concept-card"><span className="card-number">01 / Concept</span><h2>{result.concept}</h2><div className="card-stamp">CORE IDEA</div></article>
            <article className="brief-card audience-card"><span className="card-number">02 / Audience</span><p className="large-copy">{result.audience}</p></article>
            <article className="brief-card value-card"><span className="card-number">03 / Value hypothesis</span><p className="large-copy">{result.proposition}</p><p className="hypothesis-label"><Icon name="info" size={14} /> Hypothesis to test—not a fact</p></article>
          </section>

          <section className="evidence-grid">
            <article><div className="evidence-title"><span className="evidence-icon positive"><Icon name="check" /></span><div><p className="section-kicker">What is working</p><h2>Signals to build on</h2></div></div><ul>{result.strengths.map((item, index) => <li key={index}><span>0{index + 1}</span>{item}</li>)}</ul></article>
            <article><div className="evidence-title"><span className="evidence-icon warning"><Icon name="spark" /></span><div><p className="section-kicker">What needs validation</p><h2>Questions to earn</h2></div></div><ul>{result.gaps.map((item, index) => <li key={index}><span>0{index + 1}</span>{item}</li>)}</ul></article>
          </section>

          <section className="assumptions">
            <div className="assumption-intro"><p className="section-kicker">Keep these visible</p><h2>Your idea depends on three assumptions.</h2><p>They are not flaws. They are the most useful things to test next.</p></div>
            <ol>{result.assumptions.map((item, index) => <li key={index}><span>0{index + 1}</span><p>{item}</p></li>)}</ol>
          </section>

          <section className="plan-section">
            <div className="plan-heading"><p className="section-kicker">Your next 30 days</p><h2>Move from enthusiasm<br/>to evidence.</h2><p>Each phase ends with something you can observe, share or decide.</p></div>
            <div className="timeline">{result.plan.map((item, index) => <article key={item.window}><div className="timeline-index">0{index + 1}</div><span>{item.window}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
          </section>

          <section className="handoff">
            <div><p className="section-kicker">When you are ready</p><h2>Bring the brief.<br/><em>We’ll bring the questions.</em></h2><p>A focused conversation can turn this direction into a practical route forward.</p></div>
            <a className="button light" href="https://lunim.io/" target="_blank" rel="noreferrer">Explore Lunim Studio <Icon name="arrow" /></a>
          </section>
        </main>
      )}

      <AssistantGuide Icon={Icon} step={current} answer={form[current.key]} onUseSuggestion={updateAnswer} view={view} />

      {feedback && <div className={`toast ${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}><span>{feedback.type === 'success' ? <Icon name="check" /> : <Icon name="info" />}</span><p>{feedback.message}</p><button onClick={() => setFeedback(null)} aria-label="Dismiss notification"><Icon name="close" size={16} /></button></div>}

      <footer><span>© {new Date().getFullYear()} Lunim Scope · concept prototype</span><span>Clarity before complexity.</span></footer>
    </div>
  )
}
