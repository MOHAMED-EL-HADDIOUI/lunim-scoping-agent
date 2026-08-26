import React from 'react'
import { track } from './telemetry.js'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    track('render_error', { message: String(error?.message || error).slice(0, 200) })
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <main className="error-shell" role="alert">
        <p className="section-kicker">Something went wrong</p>
        <h1>The scoping session hit an unexpected error.</h1>
        <p>Your draft stays saved in this browser session—reloading brings it straight back.</p>
        <button className="button primary" onClick={() => window.location.assign('/')}>Reload Lunim Scope</button>
      </main>
    )
  }
}

export default ErrorBoundary
