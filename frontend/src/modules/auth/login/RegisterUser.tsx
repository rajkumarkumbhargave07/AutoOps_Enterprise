import { useState } from 'react'

type RegisterUserProps = {
  onBack: () => void
}

function RegisterUser({ onBack }: RegisterUserProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [question1, setQuestion1] = useState('')
  const [question1Answer, setQuestion1Answer] = useState('')
  const [question2, setQuestion2] = useState('')
  const [question2Answer, setQuestion2Answer] = useState('')
  const [question3, setQuestion3] = useState('')
  const [question3Answer, setQuestion3Answer] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  const handleSignup = () => {
    if (!username.trim() || !password || !confirmPassword) {
      setStatusMessage('Please complete username, password, and confirm password.')
      return
    }

    if (password !== confirmPassword) {
      setStatusMessage('Passwords do not match.')
      return
    }

    if (!question1 || !question1Answer || !question2 || !question2Answer || !question3 || !question3Answer) {
      setStatusMessage('Please select all security questions and provide answers.')
      return
    }

    setStatusMessage('Registration complete. Please sign in with your new credentials.')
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
        <label>Security Question 1</label>
        <select value={question1} onChange={e => setQuestion1(e.target.value)}>
          <option value="">Select a question</option>
          <option value="pet">What was the name of your first pet?</option>
          <option value="school">What was your first school?</option>
          <option value="city">What city were you born in?</option>
        </select>
      </div>

      <div className="form-group">
        <label>Security Answer</label>
        <input
          type="text"
          value={question1Answer}
          onChange={e => setQuestion1Answer(e.target.value)}
          placeholder="Enter answer"
        />
      </div>

      <div className="form-group">
        <label>Security Question 2</label>
        <select value={question2} onChange={e => setQuestion2(e.target.value)}>
          <option value="">Select a question</option>
          <option value="mother">What is your mother’s maiden name?</option>
          <option value="color">What is your favorite color?</option>
          <option value="book">What was your favorite book as a child?</option>
        </select>
      </div>

      <div className="form-group">
        <label>Security Answer</label>
        <input
          type="text"
          value={question2Answer}
          onChange={e => setQuestion2Answer(e.target.value)}
          placeholder="Enter answer"
        />
      </div>

      <div className="form-group">
        <label>Security Question 3</label>
        <select value={question3} onChange={e => setQuestion3(e.target.value)}>
          <option value="">Select a question</option>
          <option value="street">What street did you grow up on?</option>
          <option value="song">What was your first concert?</option>
          <option value="nickname">What was your childhood nickname?</option>
        </select>
      </div>

      <div className="form-group">
        <label>Security Answer</label>
        <input
          type="text"
          value={question3Answer}
          onChange={e => setQuestion3Answer(e.target.value)}
          placeholder="Enter answer"
        />
      </div>

      <button type="button" className="login-btn" onClick={handleSignup}>
        Sign Up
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
