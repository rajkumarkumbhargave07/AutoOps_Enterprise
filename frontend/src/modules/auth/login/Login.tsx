import axios from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ForgotPassword from './ForgotPassword'
import RegisterUser from './RegisterUser'
import './Login.css'

const generateCaptcha = () =>
  Math.random().toString(36).substring(2, 7).toUpperCase()

const googleAuthUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?client_id=YOUR_GOOGLE_CLIENT_ID&redirect_uri=http://localhost:3000&response_type=code&scope=openid%20email%20profile&prompt=select_account'

function Login() {
  const [captcha, setCaptcha] = useState(generateCaptcha())
  const [mode, setMode] = useState<'login' | 'forgot' | 'register'>('login')
  const [forgotStatus, setForgotStatus] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginCaptcha, setLoginCaptcha] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authResponse, setAuthResponse] = useState<Record<string, unknown> | string | null>(null)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const refreshCaptcha = () => setCaptcha(generateCaptcha())

  const handleLogin = async () => {
    setAuthMessage('')
    setAuthResponse(null)

    if (!username.trim() || !password) {
      setAuthMessage('Please enter both username and password.')
      return
    }

    if (loginCaptcha.trim().toUpperCase() !== captcha) {
      setAuthMessage('Captcha does not match. Please try again.')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username,
        password,
      })

      
      setAuthResponse(response.data)
      localStorage.setItem('loggedInUsername', username.trim())
      setAuthMessage('Login successful.')
      setLoading(false)
      refreshCaptcha()
      setLoginCaptcha('')
      navigate('/home')
      return
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setAuthMessage(
          error.response?.data?.message || error.message || 'Login request failed.'
        )
      } else {
        setAuthMessage('Login request failed.')
      }
    }

    setLoading(false)
    refreshCaptcha()
    setLoginCaptcha('')
  }

  const handleShowForgot = () => {
    setMode('forgot')
    setForgotStatus('')
    setAuthMessage('')
    setAuthResponse(null)
    refreshCaptcha()
  }

  const handleShowRegister = () => {
    setMode('register')
    setAuthMessage('')
    setAuthResponse(null)
  }

  const handleBackToLogin = () => {
    setMode('login')
    setForgotStatus('')
    setAuthMessage('')
    setAuthResponse(null)
    refreshCaptcha()
  }

  const handleResetSubmit = (username: string, captchaInput: string) => {
    if (!username.trim()) {
      setForgotStatus('Please enter your username.')
      return
    }

    if (captchaInput.trim().toUpperCase() !== captcha) {
      setForgotStatus('Captcha does not match. Please try again.')
      return
    }

    setForgotStatus(
      'If the username exists, a reset link will be sent to your registered mail id.'
    )
    refreshCaptcha()
  }

  return (
    <div className="login-container">
      <div className="overlay">

        <div className="right-panel">
          <div className="branding">

            <div className="logo-circle">
              <img
                className="logo-image"
                src="https://i.ibb.co/9m5BPCkZ/IMG-20260605-001827.png"
                alt="AutoOps logo"
                fetchPriority='high'
              />
            </div>

            <h1>
              <span className="logo-blue">Auto</span>
              <span className="logo-white">Ops</span>
            </h1>

            <p>
              Automate · Monitor · Operate
            </p>
            <p className="platform-tagline">
              Intelligent IT Operations Platform
            </p>

          </div>
        </div>

        <div className="left-panel">
          {mode === 'forgot' ? (
            <ForgotPassword
              captcha={captcha}
              onRefreshCaptcha={refreshCaptcha}
              onSubmit={handleResetSubmit}
              onBack={handleBackToLogin}
              statusMessage={forgotStatus}
            />
          ) : mode === 'register' ? (
            <RegisterUser onBack={handleBackToLogin} />
          ) : (
            <div className="login-card">

              <h2 className="title">Login</h2>
              <p className="subtitle">
                Intelligent IT Operations Platform
              </p>

              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter username"
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>

              <div className="form-group">
                <label>Captcha</label>

                <div className="captcha-row">
                  <div className="captcha-box">{captcha}</div>

                  <input
                    type="text"
                    value={loginCaptcha}
                    onChange={e => setLoginCaptcha(e.target.value)}
                    placeholder="Enter captcha"
                  />

                  <button
                    type="button"
                    className="captcha-refresh"
                    onClick={refreshCaptcha}
                  >
                    Refresh
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="login-btn"
                onClick={handleLogin}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

              {authMessage && <p className="status-text">{authMessage}</p>}
              {authResponse && (
                <pre className="response-box">
                  {JSON.stringify(authResponse, null, 2)}
                </pre>
              )}

              <div className="links">
                <button
                  type="button"
                  className="text-link"
                  onClick={handleShowForgot}
                >
                  Forgot Password?
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={handleShowRegister}
                >
                  Register
                </button>
                <a className="text-link" href={googleAuthUrl}>
                  SSO User? Sign In
                </a>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default Login