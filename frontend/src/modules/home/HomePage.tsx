import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ModulePageLayout from '../../components/ModulePageLayout'
import EntityDialog from './EntityDialog'
import {
  allEntityTypes,
  buildEntityTree,
  childEntityOptions,
  entityTypeLabels,
  type EntityNode,
  type EntityType,
} from './topologyTypes'
import {
  createChildEntity,
  createEntity,
  deleteEntityAndCleanup,
  getEntities,
  updateEntity,
} from './topologyService'
import './HomePage.css'

type DialogMode = 'create' | 'edit'

type DialogState = {
  mode: DialogMode
  parent?: EntityNode
  entity?: EntityNode
  open: boolean
  allowedTypes: EntityType[]
}

function HomePage() {
  const [topologyRoots, setTopologyRoots] = useState<EntityNode[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [, setCollapsedIds] = useState<number[]>([])
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [bookmarks, setBookmarks] = useState<Record<number, boolean>>({})
  const [detailsActionMode, setDetailsActionMode] = useState<'default' | 'edit'>('default')

  const selectedEntity = useMemo(() => {
    if (!selectedId) {
      return topologyRoots[0] ?? null
    }

    const findNode = (nodes: EntityNode[]): EntityNode | null => {
      for (const node of nodes) {
        if (node.id === selectedId) {
          return node
        }
        const child = findNode(node.children)
        if (child) {
          return child
        }
      }
      return null
    }

    return findNode(topologyRoots)
  }, [selectedId, topologyRoots])

  const refreshTopology = async () => {
    setLoading(true)
    setError('')

    try {
      let entities = await getEntities()

      if (entities.length === 0) {
        await createEntity({
          name: 'Group',
          caption: 'Default topology group',
          type: 'GROUP',
          childrenIds: [],
        })
        entities = await getEntities()
      }

      const roots = buildEntityTree(entities)
      setTopologyRoots(roots)
      setSelectedId(prev => prev ?? roots[0]?.id ?? null)
      setCollapsedIds([])
    } catch {
      setError('Unable to load topology. Please check the backend connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshTopology()
  }, [])

  useEffect(() => {
    const stored = window.localStorage.getItem('topologyBookmarks')
    if (stored) {
      try {
        setBookmarks(JSON.parse(stored))
      } catch {
        setBookmarks({})
      }
    }
  }, [])

  useEffect(() => {
    setDetailsActionMode('default')
  }, [selectedId])

  const navigate = useNavigate()

  const toggleBookmark = (entity: EntityNode) => {
    setBookmarks(prev => {
      const next = { ...prev, [entity.id]: !prev[entity.id] }
      window.localStorage.setItem('topologyBookmarks', JSON.stringify(next))
      return next
    })
  }

  const handleMockAction = (label: string) => {
    if (label === 'Perform Action' && selectedEntity) {
      navigate('/perform-action', { state: { entity: selectedEntity } })
      return
    }

    console.info(`Mock action: ${label}`, selectedEntity?.id)
  }

  const isBookmarked = selectedEntity ? Boolean(bookmarks[selectedEntity.id]) : false
  const canAddChild = selectedEntity ? childEntityOptions[selectedEntity.type].length > 0 : false

  const openCreateDialog = (parent: EntityNode) => {
    const allowed = childEntityOptions[parent.type] ?? []
    if (allowed.length === 0) {
      return
    }

    setDialog({
      mode: 'create',
      open: true,
      parent,
      allowedTypes: allowed,
    })
  }

  const openEditDialog = (entity: EntityNode) => {
    setDialog({
      mode: 'edit',
      open: true,
      entity,
      allowedTypes: allEntityTypes,
    })
  }

  const closeDialog = () => {
    setDialog(null)
  }

  const handleSave = async (data: { name: string; caption: string; type: EntityType }) => {
    if (!dialog) {
      return
    }

    setLoading(true)
    setError('')

    try {
      if (dialog.mode === 'create' && dialog.parent) {
        await createChildEntity(dialog.parent.id, {
          ...data,
          childrenIds: [],
        })
      }

      if (dialog.mode === 'edit' && dialog.entity) {
        await updateEntity(dialog.entity.id, {
          name: data.name,
          caption: data.caption,
          type: data.type,
          childrenIds: dialog.entity.children.map(child => child.id),
        })
      }

      await refreshTopology()
      closeDialog()
    } catch {
      setError('Unable to save entity. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (entity: EntityNode) => {
    if (!window.confirm(`Delete ${entity.name} and remove its relationships?`)) {
      return
    }

    setLoading(true)
    setError('')

    try {
      await deleteEntityAndCleanup(entity.id)
      await refreshTopology()
      setSelectedId(prev => (prev === entity.id ? null : prev))
    } catch {
      setError('Unable to delete entity. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Helper: get display caption (use name if caption is empty)
  const getDisplayCaption = (entity: EntityNode): string => {
    return entity.caption && entity.caption.trim() ? entity.caption : entity.name
  }

  return (
    <ModulePageLayout title="Topology">
      <div className="topology-body">
        <div className="topology-grid">
          <section className="topology-panel topology-panel-left">
            <div className="topology-panel-header">
              <div>
                <h2 className="topology-panel-title">Hierarchy</h2>
              </div>
              <button className="topology-refresh-button" type="button" onClick={refreshTopology} disabled={loading}>
                Refresh
              </button>
            </div>

            {loading && <div className="topology-status">Loading…</div>}
            {error && <div className="topology-error">{error}</div>}

            <div className="panel-content">
              {!selectedEntity && <div className="placeholder-box">No selection</div>}

              {selectedEntity && (
                <div className="hierarchy-content">
                  {(() => {
                    const findPath = (root: EntityNode, targetId: number, acc: EntityNode[] = []): EntityNode[] | null => {
                      const nextAcc = [...acc, root]
                      if (root.id === targetId) return nextAcc
                      for (const child of root.children) {
                        const p = findPath(child, targetId, nextAcc)
                        if (p) return p
                      }
                      return null
                    }

                    let primaryPath: EntityNode[] = []
                    for (const r of topologyRoots) {
                      const p = findPath(r, selectedEntity.id)
                      if (p) {
                        primaryPath = p.slice(0, -1)
                        break
                      }
                    }

                    const parentMap = new Map<number, EntityNode[]>()
                    const walk = (node: EntityNode) => {
                      for (const child of node.children) {
                        parentMap.set(child.id, (parentMap.get(child.id) ?? []).concat(node))
                        walk(child)
                      }
                    }
                    topologyRoots.forEach(walk)

                    const directParents = parentMap.get(selectedEntity.id) ?? []

                    return (
                      <>
                        {primaryPath.length === 0 ? (
                          <div className="placeholder-box">Root</div>
                        ) : (
                          <div className="breadcrumb-vertical">
                            {primaryPath.map(p => (
                              <button key={p.id} type="button" className="breadcrumb-item" onClick={() => setSelectedId(p.id)}>
                                {getDisplayCaption(p)} | {p.type}
                              </button>
                            ))}
                          </div>
                        )}

                        {directParents.length > 0 && (
                          <div className="other-parents">
                            <h4 className="panel-subtitle">Parents</h4>
                            <div className="topology-list">
                              {directParents.map(p => (
                                <button key={p.id} type="button" className="topology-node" onClick={() => setSelectedId(p.id)}>
                                  <div className="topology-node-meta">
                                    <strong>{getDisplayCaption(p)} | {p.type}</strong>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )
                  })()}
                </div>
              )}
            </div>
          </section>

          <section className="topology-panel topology-panel-middle">
            <div className="topology-panel-header">
              <div>
                <h2 className="topology-panel-title">Entity Summary</h2>
              </div>
            </div>

            {loading && <div className="topology-status">Loading…</div>}
            {error && <div className="topology-error">{error}</div>}

            <div className="panel-content">
              {!selectedEntity && <div className="placeholder-box">No entity selected</div>}

              {selectedEntity && (
                <>
                  <div className="current-entity-card">
                    <h3 className="current-entity-name">{getDisplayCaption(selectedEntity)} | {selectedEntity.type}</h3>
                  </div>

                  <div className="children-section">
                    <h4 className="panel-subtitle">Children ({selectedEntity.children.length})</h4>
                    {selectedEntity.children.length === 0 ? (
                      <div className="placeholder-box">No children</div>
                    ) : (
                      <div className="topology-list">
                        {selectedEntity.children.map(child => (
                          <button
                            key={child.id}
                            type="button"
                            className="topology-node"
                            onClick={() => {
                              setSelectedId(child.id)
                              setCollapsedIds([])
                            }}
                          >
                            <div className="topology-node-meta">
                              <strong>{getDisplayCaption(child)} | {child.type}</strong>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="topology-panel topology-panel-right">
            <div className="topology-panel-header">
              <div>
                <h2 className="topology-panel-title">Actions & Metadata</h2>
              </div>
            </div>

            {loading && <div className="topology-status">Loading…</div>}
            {error && <div className="topology-error">{error}</div>}

            <div className="panel-content">
              {!selectedEntity && <div className="placeholder-box">No entity selected</div>}

              {selectedEntity && (
                <>
                  <div className="details-card">
                    <div className="details-header">
                      <div>
                        <div className="details-title">{getDisplayCaption(selectedEntity)}</div>
                        <div className="details-subtitle">{entityTypeLabels[selectedEntity.type]}</div>
                      </div>
                      <div className="details-header-actions">
                        <button
                          type="button"
                          className={`bookmark-button ${isBookmarked ? 'bookmarked' : ''}`}
                          onClick={() => toggleBookmark(selectedEntity)}
                          aria-label={isBookmarked ? 'Unbookmark entity' : 'Bookmark entity'}
                        >
                          <span className="bookmark-icon">{isBookmarked ? '★' : '☆'}</span>
                        </button>
                        <button
                          type="button"
                          className={`action-toggle-button ${detailsActionMode === 'edit' ? 'active' : ''}`}
                          onClick={() => setDetailsActionMode(prev => (prev === 'default' ? 'edit' : 'default'))}
                          aria-label={detailsActionMode === 'default' ? 'Switch to edit actions' : 'Switch to standard actions'}
                        >
                          <span className="action-toggle-icon">{detailsActionMode === 'default' ? '⚡' : '✎'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="details-grid">
                      <div className="details-row">
                        <span className="details-label">Name</span>
                        <span className="details-value">{selectedEntity.name}</span>
                      </div>
                      <div className="details-row">
                        <span className="details-label">Caption</span>
                        <span className="details-value">{selectedEntity.caption || '(no caption provided)'}</span>
                      </div>
                      <div className="details-row">
                        <span className="details-label">Children</span>
                        <span className="details-value">{selectedEntity.children.length} item{selectedEntity.children.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                  <div className={`details-action-toolbar details-action-toolbar-${detailsActionMode}`}>
                    {detailsActionMode === 'default' ? (
                      <>
                        <button type="button" className="details-action-button primary" onClick={() => handleMockAction('Perform Action')}>
                          Perform action
                        </button>
                        <button type="button" className="details-action-button accent" onClick={() => handleMockAction('View History')}>
                          View history
                        </button>
                        <button type="button" className="details-action-button secondary" onClick={() => handleMockAction('More')}>
                          More
                        </button>
                      </>
                    ) : (
                      <>
                        {canAddChild && (
                          <button type="button" className="details-action-button secondary" onClick={() => openCreateDialog(selectedEntity)}>
                            Add child
                          </button>
                        )}
                        <button type="button" className="details-action-button primary" onClick={() => openEditDialog(selectedEntity)}>
                          Edit
                        </button>
                        <button type="button" className="details-action-button danger" onClick={() => handleDelete(selectedEntity)}>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <EntityDialog
          open={Boolean(dialog)}
          title={dialog?.mode === 'create' ? `Create child for ${dialog?.parent?.name}` : 'Edit entity'}
          initialName={dialog?.entity?.name}
          initialCaption={dialog?.entity?.caption}
          initialType={dialog?.entity?.type}
          allowedTypes={dialog?.allowedTypes ?? []}
          onClose={closeDialog}
          onSave={handleSave}
        />
      </div>
    </ModulePageLayout>
  )
}

export default HomePage
