import { Component } from 'react';
import { Link } from 'react-router-dom';
import { Card } from './Card';
import { Button } from './Button';
import { Icon } from './Icon';

/**
 * Route-level error boundary for Admin pages.
 * Prevents a single screen crash from taking down the entire application.
 * Never exposes internal stack traces in production UI.
 */
export class AdminErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
      message: 'This Admin screen encountered an unexpected error.',
    };
  }

  componentDidCatch() {
    // Error captured cleanly by boundary; avoid exposing stack traces in UI
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Card variant="default" className="max-w-xl mx-auto my-12 text-center space-y-5 py-10">
          <div className="mx-auto w-12 h-12 rounded-full bg-error-container/50 border border-error/40 flex items-center justify-center text-error">
            <Icon name="error" size={24} />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-headline text-headline-sm text-on-surface">
              Something went wrong
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              {this.state.message}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" icon="refresh" onClick={this.handleRetry}>
              Retry View
            </Button>
            <Link
              to="/admin/dashboard"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-high text-on-surface font-label text-label-lg hover:border-outline transition-colors"
            >
              <Icon name="dashboard" size={18} />
              <span>Go to Dashboard</span>
            </Link>
          </div>
        </Card>
      );
    }

    return this.props.children;
  }
}
