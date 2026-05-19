import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100vh', background: '#060d1a',
          color: '#ff2244', fontFamily: 'monospace', padding: 32, gap: 16,
        }}>
          <h1 style={{ fontSize: 24 }}>Something crashed</h1>
          <pre style={{
            background: '#0d1f3c', padding: 16, borderRadius: 8,
            color: '#e0f7ff', fontSize: 12, maxWidth: 600, overflow: 'auto',
            whiteSpace: 'pre-wrap',
          }}>
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
          <button
            onClick={() => this.setState({ error: null })}
            style={{
              padding: '12px 24px', background: 'transparent',
              border: '2px solid #00e5ff', color: '#00e5ff',
              borderRadius: 12, cursor: 'pointer', fontFamily: 'monospace',
            }}
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
