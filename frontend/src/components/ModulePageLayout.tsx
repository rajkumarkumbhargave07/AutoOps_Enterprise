import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import './ModulePageLayout.css'

type ModulePageLayoutProps = {
  title: string
  children: ReactNode
}

const topRow = [
  { label: 'Topology', path: '/topology' },
  { label: 'Operations', path: '/operations' },
  { label: 'Watch', path: '/watch' },
]

const bottomRow = [
  { label: 'Extensions', path: '/extensions' },
  { label: 'Dashboard', path: '/dashboards' },
  { label: 'Settings', path: '/settings' },
]

function ModulePageLayout({ title, children }: ModulePageLayoutProps) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const toggleExpanded = () => {
    setExpanded(prev => !prev)
    setProfileOpen(false)
  }

  const toggleProfileMenu = () => {
    setProfileOpen(prev => !prev)
    setExpanded(false)
  }

  const navigateTo = (path: string) => {
    navigate(path)
    setExpanded(false)
    setProfileOpen(false)
  }

  return (
    <div className="module-page">
      <header className={`home-nav ${expanded ? 'expanded' : ''}`}>
        <div className="nav-leading" />

        <div className="nav-center">
          <button type="button" className="nav-main" onClick={toggleExpanded}>
            {title}
          </button>

          <div className="nav-grid" aria-hidden={!expanded}>
            <div className="nav-row">
              {topRow.map(item => (
                <button
                  key={item.label}
                  type="button"
                  className="nav-option"
                  onClick={() => navigateTo(item.path)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="nav-row">
              {bottomRow.map(item => (
                <button
                  key={item.label}
                  type="button"
                  className="nav-option"
                  onClick={() => navigateTo(item.path)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="profile-wrapper">
          <button
            type="button"
            className="profile-button"
            aria-label="Profile"
            aria-expanded={profileOpen}
            onClick={toggleProfileMenu}
          >
            <span>RK</span>
          </button>

          <div className={`profile-menu ${profileOpen ? 'open' : ''}`}>
            <button type="button" className="profile-menu-item" onClick={() => navigateTo('/settings')}>
              Settings
            </button>
            <button type="button" className="profile-menu-item" onClick={() => navigateTo('/about')}>
              About
            </button>
          </div>
        </div>
      </header>

      <main className="home-body">{children}</main>
    </div>
  )
}

export default ModulePageLayout
