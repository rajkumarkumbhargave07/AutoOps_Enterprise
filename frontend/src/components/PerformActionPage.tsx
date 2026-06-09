import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ModulePageLayout from './ModulePageLayout'
import type { EntityNode } from '../modules/home/topologyTypes'
import './PerformActionPage.css'

type LocationState = {
  entity?: EntityNode
}

type ActionInput = {
  id: string
  label: string
  placeholder: string
  type: 'text' | 'number' | 'textarea'
}

type MockAction = {
  id: string
  name: string
  description: string
  inputs: ActionInput[]
}

type MockExtension = {
  id: string
  name: string
  actions: MockAction[]
}

const mockExtensions: MockExtension[] = [
  {
    id: 'ext-1',
    name: 'System Utilities',
    actions: [
      {
        id: 'restart-service',
        name: 'Restart Service',
        description: 'Restart a service on the selected entity.',
        inputs: [
          { id: 'serviceName', label: 'Service Name', placeholder: 'Enter service name', type: 'text' },
          { id: 'reason', label: 'Reason', placeholder: 'Optional reason for restart', type: 'textarea' },
        ],
      },
      {
        id: 'clear-cache',
        name: 'Clear Cache',
        description: 'Clear cached resources and temporary files.',
        inputs: [
          { id: 'cacheType', label: 'Cache Type', placeholder: 'e.g. application, system', type: 'text' },
        ],
      },
    ],
  },
  {
    id: 'ext-2',
    name: 'Deployment Tools',
    actions: [
      {
        id: 'deploy-package',
        name: 'Deploy Package',
        description: 'Deploy a package or artifact to the selected entity.',
        inputs: [
          { id: 'packageName', label: 'Package Name', placeholder: 'Enter package name', type: 'text' },
          { id: 'version', label: 'Version', placeholder: 'Enter version', type: 'text' },
        ],
      },
      {
        id: 'rollback-deployment',
        name: 'Rollback Deployment',
        description: 'Rollback the last deployment operation for this entity.',
        inputs: [
          { id: 'targetVersion', label: 'Target Version', placeholder: 'Version to rollback to', type: 'text' },
        ],
      },
    ],
  },
  {
    id: 'ext-3',
    name: 'Maintenance',
    actions: [
      {
        id: 'diagnose-health',
        name: 'Diagnose Health',
        description: 'Run a health check and diagnostics.',
        inputs: [
          { id: 'reportEmail', label: 'Report Email', placeholder: 'Email for summary report', type: 'text' },
        ],
      },
      {
        id: 'schedule-backup',
        name: 'Schedule Backup',
        description: 'Schedule a backup operation for the selected entity.',
        inputs: [
          { id: 'backupWindow', label: 'Backup Window', placeholder: 'e.g. 02:00-03:00', type: 'text' },
        ],
      },
    ],
  },
]

function PerformActionPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as LocationState
  const selectedEntity = state?.entity
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedExtensionIds, setExpandedExtensionIds] = useState<string[]>([])
  const [activeActionId, setActiveActionId] = useState<string | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string>>({})

  const filteredExtensions = useMemo(() => {
    if (!searchTerm.trim()) {
      return mockExtensions
    }

    const query = searchTerm.trim().toLowerCase()
    return mockExtensions
      .map(extension => ({
        ...extension,
        actions: extension.actions.filter(action => action.name.toLowerCase().includes(query)),
      }))
      .filter(extension => extension.actions.length > 0)
  }, [searchTerm])

  const activeAction = useMemo(() => {
    if (!activeActionId) {
      return null
    }

    for (const extension of mockExtensions) {
      const action = extension.actions.find(item => item.id === activeActionId)
      if (action) {
        return action
      }
    }

    return null
  }, [activeActionId])

  const handleToggleExtension = (id: string) => {
    setExpandedExtensionIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const handleSelectAction = (action: MockAction) => {
    setActiveActionId(action.id)
    const initialValues: Record<string, string> = {}
    action.inputs.forEach(input => {
      initialValues[input.id] = ''
    })
    setFormValues(initialValues)
  }

  const handleInputChange = (id: string, value: string) => {
    setFormValues(prev => ({ ...prev, [id]: value }))
  }

  const handleReset = () => {
    if (!activeAction) {
      setSearchTerm('')
      return
    }

    const resetValues: Record<string, string> = {}
    activeAction.inputs.forEach(input => {
      resetValues[input.id] = ''
    })
    setFormValues(resetValues)
  }

  const actionDisplayName = selectedEntity ? (selectedEntity.caption || selectedEntity.name) : 'No entity selected'

  return (
    <ModulePageLayout title="Perform Action">
      <div className="perform-action-page">
        <div className="perform-action-panels">
          <aside className="perform-action-panel-left">
            <div className="entity-summary-card">
              <div className="entity-summary-label">Selected Entity</div>
              <div className="entity-summary-title">{actionDisplayName}</div>
            </div>

            <div className="action-search-box">
              <label htmlFor="actionSearch">Search actions</label>
              <input
                id="actionSearch"
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search actions by name..."
              />
            </div>

            <div className="extensions-list">
              {filteredExtensions.map(extension => (
                <div key={extension.id} className="extension-card">
                  <button
                    type="button"
                    className="extension-header"
                    onClick={() => handleToggleExtension(extension.id)}
                  >
                    <span className="extension-chevron">
                      {expandedExtensionIds.includes(extension.id) ? '▾' : '▸'}
                    </span>
                    <span>{extension.name}</span>
                  </button>

                  {expandedExtensionIds.includes(extension.id) && (
                    <div className="action-items">
                      {extension.actions.map(action => (
                        <button
                          key={action.id}
                          type="button"
                          className={`action-item ${activeAction?.id === action.id ? 'active' : ''}`}
                          onClick={() => handleSelectAction(action)}
                        >
                          {action.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {filteredExtensions.length === 0 && (
                <div className="empty-state">No actions match your search.</div>
              )}
            </div>
          </aside>

          <div className="perform-action-divider" />

          <section className="perform-action-panel-right">
            {!selectedEntity ? (
              <div className="empty-action-panel">
                <h3>No entity selected</h3>
                <p>Navigate from the Home page and select an entity to perform an action.</p>
              </div>
            ) : !activeAction ? (
              <div className="empty-action-panel">
                <h3>Select an action</h3>
                <p>Choose an action from the left panel to load its details here.</p>
              </div>
            ) : (
              <div className="action-detail-card">
                <div className="action-detail-header">
                  <div>
                    <h2>{activeAction.name}</h2>
                    <p>{activeAction.description}</p>
                  </div>
                </div>

                <div className="action-inputs">
                  {activeAction.inputs.map(input => (
                    <div key={input.id} className="input-row">
                      <label htmlFor={input.id}>{input.label}</label>
                      {input.type === 'textarea' ? (
                        <textarea
                          id={input.id}
                          value={formValues[input.id] ?? ''}
                          onChange={e => handleInputChange(input.id, e.target.value)}
                          placeholder={input.placeholder}
                        />
                      ) : (
                        <input
                          id={input.id}
                          type={input.type}
                          value={formValues[input.id] ?? ''}
                          onChange={e => handleInputChange(input.id, e.target.value)}
                          placeholder={input.placeholder}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="action-controls">
                  <button
                    type="button"
                    className="action-button primary"
                    onClick={() => {
                      if (!selectedEntity || !activeAction) {
                        return
                      }

                      navigate('/action-execution', {
                        state: {
                          entity: selectedEntity,
                          actionName: activeAction.name,
                          inputs: formValues,
                          performedBy: 'System Operator',
                          source: 'Manual',
                          triggeredTimestamp: new Date().toISOString(),
                        },
                      })
                    }}
                  >
                    Submit
                  </button>
                  <button type="button" className="action-button secondary" onClick={() => console.log('Schedule for later', activeAction?.id)}>
                    Schedule for Later
                  </button>
                  <button type="button" className="action-button tertiary" onClick={handleReset}>
                    Reset
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </ModulePageLayout>
  )
}

export default PerformActionPage
