import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          justifyContent: "center",
          height: "100vh", 
          padding: "40px", 
          textAlign: "center", 
          background: "var(--bg-primary)",
          color: "var(--text-primary)" 
        }}>
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>⚠️</div>
          <h2 style={{ marginBottom: "10px" }}>Oops! Something crashed.</h2>
          <p style={{ color: "var(--danger)", maxWidth: "500px", marginBottom: "30px", fontSize: "14px", background: "rgba(255, 117, 76, 0.1)", padding: "12px", borderRadius: "8px" }}>
            {this.state.error?.message || "An unexpected rendering error occurred."}
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary"
            style={{ width: "auto" }}>
            Refresh Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
