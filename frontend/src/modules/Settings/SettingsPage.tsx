import { useState } from 'react'
import ModulePageLayout from '../../components/ModulePageLayout'
import './SettingsPage.css'

const navItems = [
  { id: 'vault', title: 'Credential Vault', icon: '🔒' },
  { id: 'roles', title: 'Roles', icon: '🛡️' },
  { id: 'memberships', title: 'Memberships', icon: '👥' },
  { id: 'proxy', title: 'Proxy Servers', icon: '🖧' },
  { id: 'reference', title: 'Reference Data', icon: '📚' },
  { id: 'about', title: 'About', icon: 'ℹ️' },
]

const userDetails = {
  username: 'autoops_user',
  firstName: 'Raj',
  lastName: 'Kumar',
  email: 'raj.kumar@example.com',
  roles: ['Admin', 'Operator'],
  memberships: ['Core Team', 'Cloud Ops'],
  timezone: 'Asia/Kolkata',
}

function SettingsPage() {
  const [selectedTab, setSelectedTab] = useState('vault')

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
            </section>

            
          </div>
        </div>
      </div>
    </ModulePageLayout>
  )
}

export default SettingsPage
