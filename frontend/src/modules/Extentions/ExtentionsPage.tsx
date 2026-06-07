import { useMemo, useState } from 'react'
import ModulePageLayout from '../../components/ModulePageLayout'
import './ExtentionsPage.css'

const extensionItems = [
  { name: 'Azure Monitor', version: '1.2.0' },
  { name: 'Kubernetes Helper', version: '2.0.1' },
  { name: 'Postgres Backup', version: '3.1.4' },
  { name: 'Windows Defender', version: '4.4.2' },
  { name: 'Linux Audit', version: '1.8.0' },
  { name: 'Docker Engine', version: '2.7.1' },
  { name: 'Redis Cache', version: '5.2.6' },
  { name: 'ElasticSearch', version: '7.13.8' },
  { name: 'NGINX Proxy', version: '1.1.3' },
  { name: 'PGAdmin', version: '6.8.0' },
  { name: 'SQL Server', version: '15.0.7' },
  { name: 'Fluentd Log', version: '0.14.29' },
]

function ExtentionsPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredExtensions = useMemo(() => {
    const trimmed = searchTerm.trim().toLowerCase()
    if (trimmed.length < 3) {
      return extensionItems
    }
    return extensionItems.filter(ext =>
      ext.name.toLowerCase().includes(trimmed) ||
      ext.version.toLowerCase().includes(trimmed)
    )
  }, [searchTerm])

  return (
    <ModulePageLayout title="Extensions">
      <div className="extensions-body">
        <div className="extensions-header">
          <div>
            <h1>Extensions</h1>
            <p className="search-note">Search and browse available extensions.</p>
          </div>
          <div className="extensions-search">
            <input
              type="search"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search extensions (min 3 chars)"
            />
            <div className="search-note">
              {searchTerm.trim().length > 0 && searchTerm.trim().length < 3
                ? 'Type at least 3 characters to search.'
                : `${filteredExtensions.length} extensions found.`}
            </div>
          </div>
        </div>

        <div className="extensions-grid">
          {filteredExtensions.map(ext => (
            <div key={`${ext.name}-${ext.version}`} className="extension-card">
              <div>
                <h2>{ext.name}</h2>
                <span>Version {ext.version}</span>
              </div>
            </div>
          ))}
        </div>

        {filteredExtensions.length === 0 && (
          <div className="no-results">No extensions match your search.</div>
        )}
      </div>
    </ModulePageLayout>
  )
}

export default ExtentionsPage
