import React, { useState } from 'react'
import axios from "axios"
import { Link } from 'react-router-dom'

const Login = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    
    if (email.trim() === "" || password.trim() === "") {
      setError("Email and password are required.");
      return;
    }

    setIsLoading(true);
    const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

    axios.post(`${API_URL}/login`, { email, password })
      .then((res) => {
        localStorage.setItem("token", res.data.token);
        window.location.href = "/";
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Login failed.");
        setIsLoading(false);
      })
  }

  return (
    <div className="auth-container">
      <div className="glass-card auth-box">
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Sign in to continue to ChatVerse</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="input-field"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={isLoading} style={{ opacity: isLoading ? 0.7 : 1 }}>
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        
        <div className="auth-footer">
          Don't have an account? <Link to="/signup" className="auth-link">Create one</Link>
        </div>
      </div>
    </div>
  )
}

export default Login
