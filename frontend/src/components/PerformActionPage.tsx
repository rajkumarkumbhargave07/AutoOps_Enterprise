import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ModulePageLayout from './ModulePageLayout'
import type { EntityNode } from '../modules/home/topologyTypes'
import { entityTypeLabels } from '../modules/home/topologyTypes'
import './PerformActionPage.css'

type LocationState = {
  entity?: EntityNode
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

type ActionInput = {
  id: string
  label: string
  placeholder: string
  type: 'text' | 'number' | 'textarea'
}

type ApiActionDefinition = {
  id: string
  name: string
  description: string
  entityType?: string
  capabilityName?: string
  inputs: string[]
}

type ActionDefinition = {
  id: string
  name: string
  description: string
  entityType?: string
  capabilityName?: string
  inputs: ActionInput[]
}

type ActionExtension = {
  id: string
  name: string
  actions: ActionDefinition[]
}

function PerformActionPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as LocationState
  const selectedEntity = state?.entity
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedExtensionIds, setExpandedExtensionIds] = useState<string[]>([])
  const [activeActionId, setActiveActionId] = useState<string | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [entityTypeOptions, setEntityTypeOptions] = useState<string[]>([])
  const [selectedEntityType, setSelectedEntityType] = useState<string>(selectedEntity?.type ?? '')
  const [extensions, setExtensions] = useState<ActionExtension[]>([])
  const [loadingActions, setLoadingActions] = useState(false)

  useEffect(() => {
    const loadEntityTypes = async () => {
      try {
        const response = await axios.get<string[]>(`${API_BASE_URL}/capabilities/entity-types`)
        setEntityTypeOptions(response.data ?? [])
      } catch (error) {
        console.error('Failed to load entity types from the database.', error)
      }
    }

    loadEntityTypes()
  }, [])

  useEffect(() => {
    if (selectedEntity?.type) {
      setSelectedEntityType(selectedEntity.type)
    }
  }, [selectedEntity])

  useEffect(() => {
    const loadActions = async () => {
      setLoadingActions(true)
      try {
        const response = await axios.get<ApiActionDefinition[]>(`${API_BASE_URL}/capabilities/actions`, {
          params: selectedEntityType ? { entityType: selectedEntityType } : undefined,
        })

        const grouped = response.data.reduce<ActionExtension[]>((acc, action) => {
          const groupName = action.capabilityName || 'Available Actions'
          const existing = acc.find(item => item.name === groupName)

          const mappedAction: ActionDefinition = {
            id: action.id,
            name: action.name,
            description: action.description || 'Capability action from database.',
            entityType: action.entityType,
            capabilityName: action.capabilityName,
            inputs: (action.inputs ?? []).map((inputName: string) => ({
              id: inputName,
              label: inputName.replace(/([A-Z])/g, ' $1').replace(/^./, char => char.toUpperCase()),
              placeholder: `Enter ${inputName}`,
              type: 'text',
            })),
          }

          if (existing) {
            existing.actions.push(mappedAction)
          } else {
            acc.push({ id: groupName, name: groupName, actions: [mappedAction] })
          }

          return acc
        }, [])

        setExtensions(grouped)
      } catch (error) {
        console.error('Failed to load actions from the database.', error)
        setExtensions([])
      } finally {
        setLoadingActions(false)
      }
    }

    loadActions()
  }, [selectedEntityType])

  const filteredExtensions = useMemo(() => {
    if (!searchTerm.trim()) {
      return extensions
    }

    const query = searchTerm.trim().toLowerCase()
    return extensions
      .map(extension => ({
        ...extension,
        actions: extension.actions.filter(action =>
          action.name.toLowerCase().includes(query) ||
          action.description.toLowerCase().includes(query)
        ),
      }))
      .filter(extension => extension.actions.length > 0)
  }, [extensions, searchTerm])

  const activeAction = useMemo(() => {
    if (!activeActionId) {
      return null
    }

    for (const extension of extensions) {
      const action = extension.actions.find(item => item.id === activeActionId)
      if (action) {
        return action
      }
    }

    return null
  }, [activeActionId, extensions])

  const handleToggleExtension = (id: string) => {
    setExpandedExtensionIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const handleSelectAction = (action: ActionDefinition) => {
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

  const saveActionExecution = async (action: ActionDefinition) => {
    const username = localStorage.getItem('loggedInUsername') || 'anonymous'
    const payload = {
      userId: 0,
      username,
      entityId: selectedEntity?.id ?? 0,
      entityName: selectedEntity?.caption || selectedEntity?.name || 'Unknown entity',
      actionId: action.id,
      actionName: action.name,
      actionType: selectedEntity?.type || 'UNKNOWN',
      requestPayload: JSON.stringify(formValues),
      responsePayload: JSON.stringify({ status: 'SUBMITTED', actionName: action.name }),
      status: 'SUCCESS',
      errorMessage: null,
    }

    try {
      await axios.post(`${API_BASE_URL}/action-history/executions`, payload)
      await axios.post(`${API_BASE_URL}/action-history/summary`, {
        userId: 0,
        username,
        entityId: selectedEntity?.id ?? 0,
        entityName: selectedEntity?.caption || selectedEntity?.name || 'Unknown entity',
        actionName: action.name,
        actionStatus: 'SUCCESS',
        notes: 'Action submitted from Perform Action page.',
      })
    } catch (error) {
      console.error('Failed to save action history to the database.', error)
    }
  }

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
              <label htmlFor="entityTypeSelect">Entity type</label>
              <select
                id="entityTypeSelect"
                value={selectedEntityType}
                onChange={e => setSelectedEntityType(e.target.value)}
              >
                <option value="">All available entity types</option>
                {entityTypeOptions.map(entityType => (
                  <option key={entityType} value={entityType}>
                    {entityTypeLabels[entityType as keyof typeof entityTypeLabels] ?? entityType}
                  </option>
                ))}
              </select>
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
              {loadingActions ? <div className="empty-state">Loading actions...</div> : null}

              {!loadingActions && filteredExtensions.length === 0 && (
                <div className="empty-state">No actions available for the selected entity type.</div>
              )}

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
                    {activeAction.entityType ? (
                      <p className="action-entity-chip">
                        Entity type: {entityTypeLabels[activeAction.entityType as keyof typeof entityTypeLabels] ?? activeAction.entityType}
                      </p>
                    ) : null}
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
                    onClick={async () => {
                      if (!selectedEntity || !activeAction) {
                        return
                      }

                      await saveActionExecution(activeAction)

                      navigate('/action-execution', {
                        state: {
                          entity: selectedEntity,
                          actionName: activeAction.name,
                          inputs: formValues,
                          performedBy: localStorage.getItem('loggedInUsername') || 'System Operator',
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
