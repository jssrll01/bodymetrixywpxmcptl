import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from '../ui/Button'
import { dumpRaw, clearAll } from '../../utils/storage'
import { downloadText } from '../../utils/export'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null, confirm: false }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error, info) {
    console.error('BODYMETRIX error', error, info)
  }
  download = () => {
    downloadText('bodymetrix-raw-data.json', JSON.stringify(dumpRaw(), null, 2), 'application/json')
  }
  reset = () => {
    clearAll()
    window.location.reload()
  }
  render() {
    if (!this.state.error) return this.props.children
    const msg = String((this.state.error && this.state.error.message) || 'Unknown error')
    return (
      <div className="recover">
        <div className="card recover-card pop">
          <span className="empty-ico"><AlertTriangle size={28} /></span>
          <h1 className="empty-title">Something went wrong</h1>
          <p className="empty-text">The app hit an unexpected problem. Your data is still stored on this device. Try again, or download a copy before doing anything else.</p>
          <p className="recover-err">{msg}</p>
          <Button block onClick={() => this.setState({ error: null, confirm: false })}>Try again</Button>
          <Button block variant="secondary" onClick={() => window.location.reload()}>Reload app</Button>
          <Button block variant="secondary" onClick={this.download}>Download my data</Button>
          {this.state.confirm ? (
            <Button block variant="danger" onClick={this.reset}>Yes, erase everything</Button>
          ) : (
            <Button block variant="ghost" onClick={() => this.setState({ confirm: true })}>Reset app data</Button>
          )}
        </div>
      </div>
    )
  }
}
