import React from 'react'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { Toaster } from 'react-hot-toast';

import Signup from "./pages/Signup"
import Login from "./pages/Login"
import Chat from "./pages/Chat"
import Navbar from './pages/Navbar'
import PrivateRoute from './pages/PrivateRoute'
import ErrorBoundary from './components/ErrorBoundary'

const App = () => {
  return (
    <div className="app-container">
      <ErrorBoundary>
        <Router>
          <Navbar/>
          <Toaster position="top-right" toastOptions={{ style: { background: '#171821', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
          <Routes>
            <Route path="/signup" element={<Signup />}/>
            <Route path="/login" element={<Login />}/>
            <Route path="/" element={
              <PrivateRoute>
                <Chat />
              </PrivateRoute>
            } />
          </Routes>
        </Router>
      </ErrorBoundary>
    </div>
  )
}

export default App
