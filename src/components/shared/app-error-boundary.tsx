import { Component, type ErrorInfo, type ReactNode } from 'react'
import { reportError } from '@/lib/errors'
import { ErrorFallback } from './error-fallback'

interface Props {
  children: ReactNode
}

interface State {
  error: unknown
  hasError: boolean
}

/** Last-resort boundary for render errors outside the router's own handling. */
export class AppErrorBoundary extends Component<Props, State> {
  override state: State = { error: null, hasError: false }

  static getDerivedStateFromError(error: unknown): State {
    return { error, hasError: true }
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    reportError(error, { componentStack: info.componentStack })
  }

  private readonly reset = () => this.setState({ error: null, hasError: false })

  override render() {
    if (this.state.hasError) return <ErrorFallback error={this.state.error} onRetry={this.reset} />
    return this.props.children
  }
}
