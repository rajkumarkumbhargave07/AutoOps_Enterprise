import axios from 'axios'
import { useState } from 'react'

type RegisterUserProps = {
  onBack: () => void
}

function RegisterUser({ onBack }: RegisterUserProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async () => {
    if (!username.trim() || !password || !confirmPassword || !email.trim() || !firstName.trim() || !lastName.trim()) {
      setStatusMessage('Please complete username, password, email, first name, and last name.')
      return
    }

    if (password !== confirmPassword) {
      setStatusMessage('Passwords do not match.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      setStatusMessage('Please enter a valid email address.')
      return
    }

    try {
      setLoading(true)
      setStatusMessage('')

      await axios.post('http://localhost:8080/api/users', {
        username: username.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        role: 'USER',
      })

      setStatusMessage('Registration complete. Please sign in with your new credentials.')
      setTimeout(() => {
        onBack()
      }, 4000)
      setUsername('')
      setPassword('')
      setConfirmPassword('')
      setFirstName('')
      setLastName('')
      setEmail('')
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setStatusMessage(error.response?.data?.message || error.message || 'Registration failed. Please try again.')
      } else {
        setStatusMessage('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-card">
      <h2 className="title">Register</h2>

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
        <label>Confirm password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="Confirm password"
        />
      </div>

      <div className="form-group">
        <label>First Name</label>
        <input
          type="text"
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
          placeholder="Enter first name"
        />
      </div>

      <div className="form-group">
        <label>Last Name</label>
        <input
          type="text"
          value={lastName}
          onChange={e => setLastName(e.target.value)}
          placeholder="Enter last name"
        />
      </div>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter email address"
        />
      </div>

      <button type="button" className="login-btn" onClick={handleSignup} disabled={loading}>
        {loading ? 'Registering...' : 'Sign Up'}
      </button>

      {statusMessage && <p className="status-text">{statusMessage}</p>}

      <div className="links">
        <button type="button" className="text-link" onClick={onBack}>
          Back to login
        </button>
      </div>
    </div>
  )
}

export default RegisterUser
