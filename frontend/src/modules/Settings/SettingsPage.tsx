import axios from 'axios'
import { useEffect, useState } from 'react'
import ModulePageLayout from '../../components/ModulePageLayout'
import './SettingsPage.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

const navItems = [
  { id: 'vault', title: 'Credential Vault', icon: '🔒' },
  { id: 'roles', title: 'Roles', icon: '🛡️' },
  { id: 'memberships', title: 'Memberships', icon: '👥' },
  { id: 'proxy', title: 'Proxy Servers', icon: '🖧' },
  { id: 'reference', title: 'Reference Data', icon: '📚' },
  { id: 'about', title: 'About', icon: 'ℹ️' },
]

type UserProfile = {
  username: string
  firstName: string
  lastName: string
  email: string
  roles: string[]
  memberships: string[]
  timezone: string
}

const initialUserDetails: UserProfile = {
  username: '',
  firstName: '',
  lastName: '',
  email: '',
  roles: [],
  memberships: [],
  timezone: 'Asia/Kolkata',
}

function SettingsPage() {
  const [selectedTab, setSelectedTab] = useState('vault')
  const [userDetails, setUserDetails] = useState<UserProfile>(initialUserDetails)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const storedUsername =
      localStorage.getItem('loggedInUsername') ??
      sessionStorage.getItem('loggedInUsername') ??
      ''

    const normalizedUsername = storedUsername.trim()

    if (!normalizedUsername) {
      setUserDetails({
        ...initialUserDetails,
        username: 'Not signed in',
      })
      setLoadError('No active user session was found. Please log in again.')
      setLoading(false)
      return
    }

    let ignore = false

    const fetchUserProfile = async () => {
      try {
        setLoading(true)
        setLoadError('')

        const response = await axios.get(
          `${API_BASE_URL}/users/search?username=${encodeURIComponent(normalizedUsername)}`
        )

        if (ignore) {
          return
        }

        const user = response.data ?? {}

        setUserDetails({
          username: user.username ?? normalizedUsername,
          firstName: user.firstName ?? '',
          lastName: user.lastName ?? '',
          email: user.email ?? '',
          roles: Array.isArray(user.roles) ? user.roles : user.role ? [user.role] : ['USER'],
          memberships: Array.isArray(user.memberships) ? user.memberships : user.membership ? [user.membership] : ['FREE'],
          timezone: user.timezone ?? 'Asia/Kolkata',
        })
      } catch (error) {
        if (!ignore) {
          if (axios.isAxiosError(error) && error.response?.status === 404) {
            setUserDetails({
              ...initialUserDetails,
              username: normalizedUsername,
            })
            setLoadError('No profile was found for this signed-in user. Please log in again or create the user record.')
          } else if (axios.isAxiosError(error)) {
            setLoadError(error.response?.data?.message ?? 'Unable to load your profile from the database.')
          } else {
            setLoadError('Unable to load your profile from the database.')
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchUserProfile()

    return () => {
      ignore = true
    }
  }, [])

  return (
    <ModulePageLayout title="Settings">
      <div className="settings-body">
        <div className="settings-grid">
          <aside className="settings-sidebar">
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-button ${selectedTab === item.id ? 'active' : ''}`}
                onClick={() => setSelectedTab(item.id)}
              >
                <span>{item.icon}</span>
                <span className="tooltip">{item.title}</span>
              </button>
            ))}
          </aside>

          <div className="settings-content">
            <section className="section-panel">
              <h2>User Details</h2>
              {loading ? (
                <p className="detail-value">Loading your profile from the database…</p>
              ) : loadError ? (
                <p className="detail-value" style={{ color: '#c2410c' }}>{loadError}</p>
              ) : (
              <div className="user-details">
                <div className="detail-item">
                  <span className="detail-key">Username</span>
                  <p className="detail-value">{userDetails.username}</p>
                </div>
                <div className="detail-item">
                  <span className="detail-key">First Name</span>
                  <p className="detail-value">{userDetails.firstName}</p>
                </div>
                <div className="detail-item">
                  <span className="detail-key">Last Name</span>
                  <p className="detail-value">{userDetails.lastName}</p>
                </div>
                <div className="detail-item">
                  <span className="detail-key">Email</span>
                  <p className="detail-value">{userDetails.email}</p>
                </div>
                <div className="detail-item">
                  <span className="detail-key">Timezone</span>
                  <p className="detail-value">{userDetails.timezone}</p>
                </div>
                <div className="detail-item">
                  <span className="detail-key">Roles</span>
                  <ul className="detail-list">
                    {userDetails.roles.map(role => (
                      <li key={role} className="detail-chip">{role}</li>
                    ))}
                  </ul>
                </div>
                <div className="detail-item">
                  <span className="detail-key">Memberships</span>
                  <ul className="detail-list">
                    {userDetails.memberships.map(membership => (
                      <li key={membership} className="detail-chip">{membership}</li>
                    ))}
                  </ul>
                </div>
              </div>
              )}
            </section>

            
          </div>
        </div>
      </div>
    </ModulePageLayout>
  )
}

export default SettingsPage
