import { useMemo, useState } from 'react'

const SAMPLE = {
  idea: 'A short-form documentary series following independent craftspeople who are keeping endangered local skills alive across the UK.',
  audience: 'Curious 25–45 year olds who value culture, sustainability and beautifully told human stories; initially reached through YouTube and Instagram.',
  evidence: 'Three craftspeople have agreed to be filmed. A test interview reached 18k organic views and generated strong comments asking for a series.',
  constraint: 'We need to prove a repeatable format and audience demand before approaching sponsors or commissioning partners.',
}

const STEPS = [
  {
    key: 'idea',
    eyebrow: 'The spark',
    title: 'What are you hoping to bring into the world?',
    hint: 'Describe the idea in your own words. It does not need to sound polished.',
    placeholder: 'e.g. A six-part documentary series that follows…',
    prompt: 'Include the format, subject and the change you want to create.',
  },
  {
    key: 'audience',
    eyebrow: 'The people',
    title: 'Who should care—and why might they?',
    hint: 'Think beyond demographics. What do they value, need, or want to feel?',
    placeholder: 'e.g. First-time founders who feel overwhelmed by…',
    prompt: 'Include where you expect to reach them, if you know.',
  },
  {
    key: 'evidence',
    eyebrow: 'The signal',
    title: 'What tells you this idea has potential?',
    hint: 'Share anything real: conversations, data, access, partners, an audience, or a prototype.',
    placeholder: 'e.g. We interviewed 12 people and 9 said…',
    prompt: '“No evidence yet” is a valid answer—it defines the next experiment.',
  },
  {
    key: 'constraint',
    eyebrow: 'The tension',
    title: 'What is the biggest thing standing in the way?',
    hint: 'Choose the constraint that would most change your next decision.',
    placeholder: 'e.g. We do not know which format will sustain attention…',
    prompt: 'Consider time, money, access, audience, rights, team or confidence.',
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

function buildScope(form) {
  const evidenceLower = form.evidence.toLowerCase()
  const hasNumbers = /\d/.test(form.evidence)
  const early = /no evidence|not yet|just an idea|none/.test(evidenceLower)
  const evidenceScore = early ? 28 : hasNumbers ? 78 : 62
  const clarityScore = Math.min(88, 52 + Math.floor((form.idea.length + form.audience.length) / 16))
  const feasibilityScore = form.constraint.length > 70 ? 72 : 64
  const score = Math.round((evidenceScore + clarityScore + feasibilityScore) / 3)

  const concept = firstSentence(form.idea)
  const audience = firstSentence(form.audience)
  const signal = firstSentence(form.evidence)
  const constraint = firstSentence(form.constraint)
  const stage = early ? 'Explore' : score >= 75 ? 'Shape' : 'Validate'
  const verdict = early
    ? 'Compelling territory. The fastest path forward is evidence, not expansion.'
    : score >= 75
      ? 'A promising concept with enough signal to shape into a focused proposition.'
      : 'A clear creative direction that now needs one focused proof point.'

  return {
    score,
    stage,
    verdict,
    concept,
    audience,
    proposition: `${concept} For ${lowerFirst(audience)}, the opportunity is to create a distinctive experience that turns interest into sustained attention—without overbuilding before the format is proven.`,
    strengths: [
      form.idea.length > 80 ? 'The core idea is specific enough to explain and test.' : 'The core idea has a clear creative centre.',
      hasNumbers ? 'Early quantitative signal reduces pure assumption.' : 'There is an initial signal worth testing more deliberately.',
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
  return `LUNIM SCOPE — PROJECT BRIEF\n\nREADINESS: ${result.score}/100 · ${result.stage}\n${result.verdict}\n\nTHE CONCEPT\n${result.concept}\n\nTHE AUDIENCE\n${result.audience}\n\nVALUE HYPOTHESIS\n${result.proposition}\n\nWHAT IS WORKING\n${result.strengths.map(x => `• ${x}`).join('\n')}\n\nWHAT NEEDS VALIDATION\n${result.gaps.map(x => `• ${x}`).join('\n')}\n\nKEY ASSUMPTIONS\n${result.assumptions.map(x => `• ${x}`).join('\n')}\n\n30-DAY PLAN\n${result.plan.map(x => `${x.window} — ${x.title}\n${x.text}`).join('\n\n')}\n\nGenerated as a starting point, not a verdict.`
}

export default function App() {
  const [view, setView] = useState('home')
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ idea: '', audience: '', evidence: '', constraint: '' })
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState(false)
  const current = STEPS[step]
  const canContinue = form[current.key].trim().length >= 12
  const progress = ((step + 1) / STEPS.length) * 100
  const wordCount = useMemo(() => form[current.key].trim().split(/\s+/).filter(Boolean).length, [form, current.key])

  function begin(withSample = false) {
    if (withSample) setForm(SAMPLE)
    setStep(0)
    setView('form')
    window.scrollTo(0, 0)
  }

  function next() {
    if (!canContinue) return
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      window.scrollTo(0, 0)
    } else {
      setView('loading')
      window.scrollTo(0, 0)
      setTimeout(() => {
        setResult(buildScope(form))
        setView('result')
      }, 1800)
    }
  }

  function reset() {
    setForm({ idea: '', audience: '', evidence: '', constraint: '' })
    setResult(null)
    setStep(0)
    setView('home')
    window.scrollTo(0, 0)
  }

  async function copyBrief() {
    await navigator.clipboard.writeText(briefText(result))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  function downloadBrief() {
    const blob = new Blob([briefText(result)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'lunim-scope-brief.txt'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={`app view-${view}`}>
      <header className="site-header">
        <button className="logo-button" onClick={reset}><Logo /></button>
        {view === 'form' && <span className="header-status">Question {step + 1} of {STEPS.length}</span>}
        {view === 'result' && <button className="text-button" onClick={reset}><Icon name="reset" /> Start again</button>}
        {view === 'home' && <a className="header-link" href="#approach">How it works</a>}
      </header>

      {view === 'home' && (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Icon name="spark" size={15} /> AI-guided project clarity</div>
              <h1>Turn your creative spark into a <em>clear next move.</em></h1>
              <p className="hero-lead">Shape an early media idea into a decision-ready brief—complete with assumptions, risks and a focused 30-day plan.</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => begin(false)}>Scope my idea <Icon name="arrow" /></button>
                <button className="button secondary" onClick={() => begin(true)}>Try an example</button>
              </div>
              <p className="privacy-note"><Icon name="shield" size={15} /> Private by design. Nothing leaves your browser.</p>
            </div>
            <div className="hero-visual" aria-label="Example project scope preview">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <article className="preview-card">
                <div className="preview-top">
                  <span className="mini-label">PROJECT SIGNAL</span>
                  <span className="score-pill">74 / 100</span>
                </div>
                <h2>Endangered<br/>Crafts</h2>
                <p>A short-form documentary series built around human stories and living heritage.</p>
                <div className="preview-rule" />
                <div className="preview-meta"><span>STAGE</span><strong>VALIDATE</strong></div>
                <div className="preview-meta"><span>NEXT MOVE</span><strong>FORMAT TEST</strong></div>
                <div className="preview-stamp"><Icon name="spark" size={18} /> CLARITY<br/>BEFORE<br/>COMPLEXITY</div>
              </article>
              <span className="floating-note note-one">4 thoughtful prompts</span>
              <span className="floating-note note-two">One useful brief</span>
            </div>
          </section>

          <section className="manifesto" id="approach">
            <p className="section-kicker">Built for the messy beginning</p>
            <h2>Not another blank page.<br/>Not another generic AI answer.</h2>
            <div className="principles">
              <article><span>01</span><h3>Guided, not overwhelming</h3><p>Four high-signal questions turn scattered thinking into useful structure.</p></article>
              <article><span>02</span><h3>Honest about uncertainty</h3><p>Generated assumptions stay visible, so hypotheses never masquerade as facts.</p></article>
              <article><span>03</span><h3>Designed for action</h3><p>Leave with a shareable brief and the smallest credible move to make next.</p></article>
            </div>
          </section>
        </main>
      )}

      {view === 'form' && (
        <main className="form-shell">
          <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
          <section className="question-card" key={current.key}>
            <div className="question-index">0{step + 1}</div>
            <p className="section-kicker">{current.eyebrow}</p>
            <h1>{current.title}</h1>
            <p className="question-hint">{current.hint}</p>
            <label className="sr-only" htmlFor="answer">{current.title}</label>
            <textarea
              id="answer"
              autoFocus
              value={form[current.key]}
              onChange={e => setForm({ ...form, [current.key]: e.target.value })}
              placeholder={current.placeholder}
              maxLength={600}
            />
            <div className="field-meta"><span>{current.prompt}</span><span>{wordCount} words</span></div>
            <div className="form-actions">
              <button className="button ghost" onClick={() => step === 0 ? setView('home') : setStep(step - 1)}><Icon name="back" /> Back</button>
              <button className="button primary" disabled={!canContinue} onClick={next}>{step === STEPS.length - 1 ? 'Build my scope' : 'Continue'} <Icon name={step === STEPS.length - 1 ? 'spark' : 'arrow'} /></button>
            </div>
          </section>
        </main>
      )}

      {view === 'loading' && (
        <main className="loading-shell">
          <div className="thinking-mark"><span /><span /><span /></div>
          <p className="section-kicker">Finding the signal</p>
          <h1>Turning your thinking<br/>into a clear direction…</h1>
          <div className="loading-list"><span><Icon name="check" /> Framing the opportunity</span><span><Icon name="check" /> Surfacing assumptions</span><span><Icon name="time" /> Building your action plan</span></div>
        </main>
      )}

      {view === 'result' && result && (
        <main className="result-shell">
          <section className="result-hero">
            <div>
              <p className="section-kicker">Your project scope</p>
              <h1>{result.verdict}</h1>
              <p>This is a starting point for better decisions—not a verdict on your idea.</p>
            </div>
            <div className="score-card">
              <div className="score-ring" style={{ '--score': `${result.score * 3.6}deg` }}><div><strong>{result.score}</strong><span>/ 100</span></div></div>
              <div><span>READINESS SIGNAL</span><strong>{result.stage}</strong></div>
            </div>
          </section>

          <div className="result-actions">
            <button className="button secondary" onClick={copyBrief}><Icon name={copied ? 'check' : 'copy'} /> {copied ? 'Copied' : 'Copy brief'}</button>
            <button className="button dark" onClick={downloadBrief}><Icon name="download" /> Download .txt</button>
          </div>

          <section className="brief-grid">
            <article className="brief-card span-two"><span className="card-number">01</span><p className="section-kicker">The concept</p><h2>{result.concept}</h2></article>
            <article className="brief-card"><span className="card-number">02</span><p className="section-kicker">The audience</p><p className="large-copy">{result.audience}</p></article>
            <article className="brief-card accent"><span className="card-number">03</span><p className="section-kicker">Value hypothesis</p><p className="large-copy">{result.proposition}</p></article>
          </section>

          <section className="evidence-grid">
            <article><p className="section-kicker positive">What is working</p><ul>{result.strengths.map((item, i) => <li key={i}><Icon name="check" />{item}</li>)}</ul></article>
            <article><p className="section-kicker warning">What needs validation</p><ul>{result.gaps.map((item, i) => <li key={i}><span className="dash">—</span>{item}</li>)}</ul></article>
          </section>

          <section className="assumptions">
            <div><p className="section-kicker">Keep these visible</p><h2>Your idea currently depends on three assumptions.</h2><p>They are not flaws. They are the most useful things to test next.</p></div>
            <ol>{result.assumptions.map((item, i) => <li key={i}><span>0{i + 1}</span><p>{item}</p></li>)}</ol>
          </section>

          <section className="plan-section">
            <p className="section-kicker">Your next 30 days</p>
            <h2>Move from enthusiasm to evidence.</h2>
            <div className="timeline">{result.plan.map((item, i) => <article key={item.window}><div className="timeline-dot">{i + 1}</div><span>{item.window}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
          </section>

          <section className="handoff">
            <div><p className="section-kicker">When you are ready</p><h2>Bring the brief.<br/>We’ll bring the questions.</h2><p>A focused conversation can turn this direction into a practical route forward.</p></div>
            <a className="button light" href="https://lunim.io/" target="_blank" rel="noreferrer">Explore Lunim Studio <Icon name="arrow" /></a>
          </section>
        </main>
      )}

      <footer><span>© {new Date().getFullYear()} Lunim Scope — concept prototype</span><span>Clarity before complexity.</span></footer>
    </div>
  )
}
