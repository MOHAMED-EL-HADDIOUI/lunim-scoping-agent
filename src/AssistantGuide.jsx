import { useRef, useState } from 'react'

const GUIDE = {
  idea: {
    include: 'Name the format, the subject, and the change or feeling you want the project to create. Specific is more useful than polished.',
    example: 'A short-form documentary series following independent craftspeople who are keeping endangered local skills alive across the UK.',
    starter: 'Start with: “A [format] about [subject] that helps [people] experience or understand [change].”',
    strengthen: 'Check whether someone can identify the format, subject, and intended effect after reading only this answer.',
  },
  audience: {
    include: 'Describe one recognisable group, what they value or struggle with, and where you can realistically reach them.',
    example: 'Curious 25–45 year olds who value culture, sustainability and beautifully told human stories; initially reached through YouTube and Instagram.',
    starter: 'Start with: “This is for [specific group] who want [motivation] but currently experience [tension].”',
    strengthen: 'Move beyond age alone. Add a motivation, unmet need, or behaviour that makes this audience distinct.',
  },
  evidence: {
    include: 'Use observable signals: interviews, commitments, access, views, replies, waitlists, prototypes, or direct audience behaviour.',
    example: 'Three craftspeople have agreed to be filmed. A test interview reached 18k organic views and generated comments asking for a series.',
    starter: 'Start with: “So far, we have observed [signal] from [source]. It matters because [reason].” “No evidence yet” is also honest and useful.',
    strengthen: 'Separate compliments from behaviour. A commitment, repeated request, or measurable action is stronger than general enthusiasm.',
  },
  constraint: {
    include: 'Choose the single uncertainty most likely to change your next decision: audience, format, access, rights, budget, team, or time.',
    example: 'We need to prove a repeatable format and audience demand before approaching sponsors or commissioning partners.',
    starter: 'Start with: “Before we commit more resources, we need to learn whether [critical uncertainty].”',
    strengthen: 'Frame the blocker as a question you can investigate, not a permanent reason the project cannot move forward.',
  },
}

export function assistantReply(query, step, answer, view) {
  const normalized = query.toLowerCase().trim()
  const guide = GUIDE[step.key]

  if (/private|privacy|store|data/.test(normalized)) {
    return { text: 'Your draft and theme preference stay in browser storage for this prototype. The guide uses local rules and does not send your question or answer to an AI service.' }
  }
  if (/example|show me/.test(normalized)) {
    return { text: `Here is a strong ${step.short.toLowerCase()} example. Adapt it rather than copying it blindly.`, suggestion: guide.example }
  }
  if (/improve|stronger|rewrite|better/.test(normalized)) {
    if (!answer.trim()) return { text: `Add a rough answer first—even fragments are fine. Then ask me to improve it. For now: ${guide.starter}` }
    return { text: `${guide.strengthen} Your draft is ${answer.trim().split(/\s+/).length} words long; clarity matters more than length.` }
  }
  if (/stuck|start|blank|don't know|do not know/.test(normalized)) {
    return { text: guide.starter }
  }
  if (/include|need|what should|how/.test(normalized)) {
    return { text: guide.include }
  }
  if (view === 'result') {
    return { text: 'The result is a discussion aid, not a verdict. Start with the recommended focus, then review the assumptions and choose one 30-day experiment you can actually observe.' }
  }
  if (view === 'home') {
    return { text: 'Lunim Scope asks four focused questions and turns your answers into a shareable direction. Start rough—the guide can help you understand every prompt as you move through the flow.' }
  }
  return { text: `${guide.include} ${guide.strengthen}` }
}

export default function AssistantGuide({ Icon, step, answer, onUseSuggestion, view }) {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', text: 'I’m your local Scope Guide. Ask what a question means, request an example, or get feedback on your draft.' },
  ])

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function openAssistant() {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    setIsOpen(true)
    if (!prefersReducedMotion()) {
      dialog.animate(
        [{ opacity: 0, transform: 'translateX(100%)' }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      )
    }
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function closeAssistant() {
    const dialog = dialogRef.current
    if (!dialog?.open) return
    const finish = () => {
      dialog.close()
      setIsOpen(false)
    }
    if (prefersReducedMotion()) {
      finish()
      return
    }
    const animation = dialog.animate(
      [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(100%)' }],
      { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    )
    animation.finished.then(finish, finish)
  }

  function ask(text) {
    const clean = text.trim()
    if (!clean) return
    const reply = assistantReply(clean, step, answer, view)
    const timestamp = Date.now()
    setMessages(previous => [
      ...previous,
      { id: `${timestamp}-user`, role: 'user', text: clean },
      { id: `${timestamp}-assistant`, role: 'assistant', ...reply },
    ])
    setQuestion('')
  }

  function submitQuestion(event) {
    event.preventDefault()
    ask(question)
  }

  function useSuggestion(suggestion) {
    onUseSuggestion(suggestion)
    setMessages(previous => [...previous, { id: `${Date.now()}-status`, role: 'status', text: `Added the ${step.short.toLowerCase()} example to your answer. Edit it to make it yours.` }])
  }

  const quickPrompts = view === 'form'
    ? ['What should I include?', 'Show me an example', 'Improve my answer']
    : view === 'result'
      ? ['How should I use this result?', 'What should I do first?', 'Is this a score?']
      : ['How does this work?', 'Is my draft private?', 'Show me an example']

  return (
    <>
      {!isOpen && <button className="assistant-launcher" onClick={openAssistant} aria-haspopup="dialog"><span><Icon name="spark" size={18} /></span><strong>Ask Scope AI</strong></button>}
      <dialog
        ref={dialogRef}
        className="assistant-dialog"
        aria-labelledby="assistant-title"
        onCancel={event => { event.preventDefault(); closeAssistant() }}
        onClose={() => setIsOpen(false)}
      >
        <div className="assistant-panel">
          <header className="assistant-header">
            <div className="assistant-brand"><span><Icon name="spark" size={18} /></span><div><small>LOCAL PROTOTYPE GUIDE</small><h2 id="assistant-title">Scope AI</h2></div></div>
            <button onClick={closeAssistant} aria-label="Close Scope AI"><Icon name="close" /></button>
          </header>

          <div className="assistant-context"><span>CONTEXT</span><strong>{view === 'form' ? step.title : view === 'result' ? 'Your generated direction' : 'Getting started'}</strong></div>

          <div className="assistant-messages" role="log" aria-live="polite" aria-relevant="additions">
            {messages.map(message => (
              <article key={message.id} className={`assistant-message ${message.role}`}>
                {message.role !== 'status' && <span>{message.role === 'assistant' ? 'AI' : 'YOU'}</span>}
                <p>{message.text}</p>
                {message.suggestion && view === 'form' && <button onClick={() => useSuggestion(message.suggestion)}><Icon name="edit" size={14} /> Use in answer</button>}
              </article>
            ))}
          </div>

          <div className="assistant-prompts" aria-label="Suggested questions">
            {quickPrompts.map(prompt => <button key={prompt} onClick={() => ask(prompt)}>{prompt}</button>)}
          </div>

          <form className="assistant-form" onSubmit={submitQuestion}>
            <label className="sr-only" htmlFor="assistant-question">Ask Scope AI a question</label>
            <input ref={inputRef} id="assistant-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about this step…" maxLength={240} />
            <button type="submit" aria-label="Send question" disabled={!question.trim()}><Icon name="arrow" /></button>
          </form>
          <p className="assistant-disclosure"><Icon name="shield" size={13} /> Local guidance only · no model call · verify important decisions</p>
        </div>
      </dialog>
    </>
  )
}
