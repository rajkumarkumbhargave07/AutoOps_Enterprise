import { useState } from 'react'

type ForgotPasswordProps = {
  captcha: string
  onRefreshCaptcha: () => void
  onSubmit: (username: string, captchaInput: string) => void
  onBack: () => void
  statusMessage: string
}

function ForgotPassword({
  captcha,
  onRefreshCaptcha,
  onSubmit,
  onBack,
  statusMessage,
}: ForgotPasswordProps) {
  const [username, setUsername] = useState('')
  const [captchaInput, setCaptchaInput] = useState('')

  const handleSubmit = () => {
    onSubmit(username, captchaInput)
  }

  return (
    <div className="login-card">
      <h2 className="title">Reset your password</h2>
      <p className="reset-description">
        Reset link will be set to your registered mail id.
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
        <label>Captcha</label>
        <div className="captcha-row">
          <div className="captcha-box">{captcha}</div>

          <input
            type="text"
            value={captchaInput}
            onChange={e => setCaptchaInput(e.target.value)}
            placeholder="Enter captcha"
          />

          <button
            type="button"
            className="captcha-refresh"
            onClick={onRefreshCaptcha}
          >
            Refresh
          </button>
        </div>
      </div>

      <button type="button" className="login-btn" onClick={handleSubmit}>
        Reset password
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

export default ForgotPassword
