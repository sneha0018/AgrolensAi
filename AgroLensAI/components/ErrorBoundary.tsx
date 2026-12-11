import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
    retryKey: number;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = { hasError: false, retryKey: 0 };

    public static getDerivedStateFromError(error: Error): Partial<State> {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('ErrorBoundary caught:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    minHeight: '300px', padding: '2rem', textAlign: 'center'
                }}>
                    <div style={{
                        background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
                        borderRadius: '1rem', padding: '2rem', maxWidth: '500px', width: '100%',
                        border: '1px solid #fecaca'
                    }}>
                        <h3 style={{ color: '#dc2626', fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>
                            Something went wrong
                        </h3>
                        <p style={{ color: '#991b1b', fontSize: '0.875rem', marginBottom: '1rem' }}>
                            {this.state.error?.message || 'An unexpected error occurred'}
                        </p>
                        <button
                            onClick={() => {
                                const msg = this.state.error?.message || '';
                                if (msg.includes('dynamically imported') || msg.includes('Failed to fetch')) {
                                    window.location.reload();
                                    return;
                                }
                                this.setState((s) => ({ hasError: false, error: undefined, retryKey: s.retryKey + 1 }));
                            }}
                            style={{
                                background: '#dc2626', color: 'white', border: 'none', padding: '0.5rem 1.5rem',
                                borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem'
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            );
        }

        return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
    }
}

export default ErrorBoundary;
