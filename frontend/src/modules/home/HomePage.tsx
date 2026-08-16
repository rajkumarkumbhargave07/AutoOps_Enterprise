import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import cytoscape from 'cytoscape'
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

const typeColors: Record<EntityType, string> = {
  GROUP: '#0ea5e9',
  APPLICATION: '#8b5cf6',
  WINDOWS: '#0f766e',
  LINUX: '#22c55e',
  ORACLE: '#e11d48',
  MSSQL: '#f97316',
  MYSQL: '#f59e0b',
  POSTGRES: '#06b6d4',
  OSCPU: '#64748b',
  OSMEMORY: '#94a3b8',
  SERVICE: '#14b8a6',
  DISK: '#3b82f6',
  MOUNTPOINT: '#84cc16',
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
  const [graphView, setGraphView] = useState(false)
  const [graphSelectedId, setGraphSelectedId] = useState<number | null>(null)
  const [expandedGraphIds, setExpandedGraphIds] = useState<number[]>([])
  const graphContainerRef = useRef<HTMLDivElement | null>(null)
  const cyRef = useRef<cytoscape.Core | null>(null)

  const navigate = useNavigate()

  const selectedEntity = useMemo(() => {
    if (selectedId === null) {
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

  const graphSelectedEntity = useMemo(() => {
    if (graphSelectedId === null) {
      return null
    }

    const findNode = (nodes: EntityNode[]): EntityNode | null => {
      for (const node of nodes) {
        if (node.id === graphSelectedId) {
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
  }, [graphSelectedId, topologyRoots])

  const graphRoots = useMemo(() => {
    return topologyRoots
  }, [topologyRoots])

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
          attributes: {},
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

  useEffect(() => {
    if (graphSelectedId === null) {
      return
    }

    const exists = topologyRoots.some(node => node.id === graphSelectedId)
    if (!exists) {
      setGraphSelectedId(null)
    }
  }, [graphSelectedId, topologyRoots])

  useEffect(() => {
    setExpandedGraphIds(prev => prev.filter(id => topologyRoots.some(node => node.id === id)))
  }, [topologyRoots])

  const toggleGraphView = () => {
    setGraphView(prev => {
      const next = !prev
      if (next) {
        setGraphSelectedId(selectedId ?? null)
        setExpandedGraphIds(
          selectedEntity
            ? [selectedEntity.id]
            : topologyRoots
                .filter(root => root.children.length > 0)
                .map(root => root.id)
        )
      } else {
        setGraphSelectedId(null)
        setExpandedGraphIds([])
      }
      return next
    })
  }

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
  const graphCanAddChild = graphSelectedEntity ? childEntityOptions[graphSelectedEntity.type].length > 0 : false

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

  const handleSave = async (data: { name: string; caption: string; type: EntityType; attributes: Record<string, string> }) => {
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
          attributes: data.attributes,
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

  const getDisplayCaption = (entity: EntityNode): string => {
    return entity.caption && entity.caption.trim() ? entity.caption : entity.name
  }

  useEffect(() => {
    if (!graphView || !graphContainerRef.current) {
      return
    }

    const buildGraphElements = (): cytoscape.ElementDefinition[] => {
      const nodes: cytoscape.ElementDefinition[] = []
      const edges: cytoscape.ElementDefinition[] = []
      const visited = new Set<number>()

      const addNode = (node: EntityNode, includeChildren: boolean) => {
        if (visited.has(node.id)) {
          return
        }

        visited.add(node.id)
        nodes.push({
          data: {
            id: `node-${node.id}`,
            label: getDisplayCaption(node),
            name: node.name,
            caption: node.caption,
            type: node.type,
            color: typeColors[node.type],
            selected: node.id === graphSelectedId,
          },
        })

        if (!includeChildren) {
          return
        }

        node.children.forEach(child => {
          edges.push({
            data: {
              id: `edge-${node.id}-${child.id}`,
              source: `node-${node.id}`,
              target: `node-${child.id}`,
            },
          })
          addNode(child, expandedGraphIds.includes(child.id))
        })
      }

      graphRoots.forEach(root => {
        addNode(root, expandedGraphIds.includes(root.id))
      })

      return [...nodes, ...edges]
    }

    if (cyRef.current) {
      cyRef.current.destroy()
      cyRef.current = null
    }

    const cy = cytoscape({
      container: graphContainerRef.current,
      elements: buildGraphElements(),
      wheelSensitivity: 0.1,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': 'data(color)',
            'border-width': 2,
            'border-color': (ele: cytoscape.NodeSingular) =>
              ele.data('selected') ? '#1d4ed8' : '#cbd5e1',
            'color': '#0f172a',
            'font-size': 11,
            'font-weight': 800,
            'label': 'data(label)',
            'text-wrap': 'wrap',
            'text-max-width': '96px',
            'text-valign': 'center',
            'text-halign': 'center',
            'shape': 'ellipse',
            'width': 50,
            'height': 50,
            'padding': '3px',
            'overlay-padding': '0px',
            'transition-property': 'background-color, border-color, line-color, color, opacity',
            'transition-duration': 0,
            'transition-timing-function': 'linear',
            'min-width': '50px',
            'min-height': '50px',
            'z-index': 2,
            'text-rotation': 'none',
            'text-margin-y': 0,
            'text-margin-x': 0,
            'compound-sizing-wrt-labels': 'exclude',
          },
        },
        {
          selector: 'edge',
          style: {
            'width': 3,
            'line-color': '#64748b',
            'line-style': 'solid',
            'target-arrow-color': '#64748b',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'arrow-scale': 1,
            'opacity': 0.95,
          },
        },
      ],
      layout: {
        name: 'cose',
        nodeSpacing: 50,
        idealEdgeLength: 80,
        edgeElasticity: 0.8,
        nestingFactor: 1.2,
        gravity: 1.2,
        numIter: 1000,
        animate: true,
        animationDuration: 500,
        randomize: false,
      } as any,
    })

    cyRef.current = cy

    let initialLayoutDone = false

    const runCoseLayout = () => {
      const layout = cy.layout({
        name: 'cose',
        nodeSpacing: 50,
        idealEdgeLength: 90,
        edgeElasticity: 0.8,
        repulsion: 6500,
        attraction: 0.6,
        gravity: 1.4,
        nestingFactor: 1.2,
        numIter: 1200,
        animate: true,
        animationDuration: 450,
        randomize: false,
        fit: false,
      } as any)

      layout.run()

      requestAnimationFrame(() => {
        if (!initialLayoutDone) {
          cy.zoom(0.65)
          cy.center()
          initialLayoutDone = true
        }
      })
    }

    requestAnimationFrame(() => {
      runCoseLayout()
    })

    cy.on('resize', () => {
      if (initialLayoutDone) {
        cy.center()
      }
    })

    cy.on('tap', evt => {
      if (evt.target === cy) {
        setGraphSelectedId(null)
        return
      }

      if (evt.target.isNode()) {
        const nodeId = evt.target.id()
        const entityId = Number(nodeId.replace('node-', ''))
        if (!Number.isNaN(entityId)) {
          setGraphSelectedId(entityId)
          setSelectedId(entityId)
        }
      }
    })

    cy.on('dblclick', 'node', evt => {
      const nodeId = evt.target.id()
      const entityId = Number(nodeId.replace('node-', ''))
      if (Number.isNaN(entityId)) {
        return
      }

      setGraphSelectedId(entityId)
      setSelectedId(entityId)
      setExpandedGraphIds(prev => {
        if (prev.includes(entityId)) {
          return prev.filter(id => id !== entityId)
        }
        return [...prev, entityId]
      })
    })

    return () => {
      cy.destroy()
      cyRef.current = null
    }
  }, [graphView, graphRoots, expandedGraphIds])

  useEffect(() => {
    if (!graphView || !cyRef.current) {
      return
    }

    const cy = cyRef.current
    cy.nodes().forEach(node => {
      const entityId = Number(node.id().replace('node-', ''))
      const isSelected = !Number.isNaN(entityId) && entityId === graphSelectedId
      node.data('selected', isSelected)
    })

    cy.style().update()
  }, [graphView, graphSelectedId])

  return (
    <ModulePageLayout title="Topology" graphViewEnabled={graphView} onToggleGraphView={toggleGraphView}>
      {graphView ? (
        <div className={`graph-shell${graphSelectedEntity ? ' graph-shell-with-details' : ''}`}>
          <div className="graph-canvas-panel">
            <div className="graph-canvas" ref={graphContainerRef} />
          </div>

          {graphSelectedEntity && (
            <aside className="graph-details-panel">
              <div className="graph-details-header">
                <div>
                  <div className="graph-details-title">{getDisplayCaption(graphSelectedEntity)}</div>
                  <div className="graph-details-subtitle">{entityTypeLabels[graphSelectedEntity.type]}</div>
                </div>
                <button
                  type="button"
                  className={`action-toggle-button ${detailsActionMode === 'edit' ? 'active' : ''}`}
                  onClick={() => setDetailsActionMode(prev => (prev === 'default' ? 'edit' : 'default'))}
                  aria-label={detailsActionMode === 'default' ? 'Switch to edit actions' : 'Switch to standard actions'}
                >
                  <span className="action-toggle-icon">{detailsActionMode === 'default' ? '⚡' : '✎'}</span>
                </button>
              </div>

              <div className="graph-details-grid">
                <div className="graph-details-row">
                  <span>Name</span>
                  <strong>{graphSelectedEntity.name}</strong>
                </div>
                <div className="graph-details-row">
                  <span>Caption</span>
                  <strong>{graphSelectedEntity.caption || '(no caption provided)'}</strong>
                </div>
                <div className="graph-details-row">
                  <span>Children</span>
                  <strong>
                    {graphSelectedEntity.children.length} item{graphSelectedEntity.children.length !== 1 ? 's' : ''}
                  </strong>
                </div>
                {Object.entries(graphSelectedEntity.attributes ?? {}).map(([key, value]) => (
                  <div className="graph-details-row" key={key}>
                    <span>{key}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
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
                    {graphCanAddChild && (
                      <button type="button" className="details-action-button secondary" onClick={() => openCreateDialog(graphSelectedEntity)}>
                        Add child
                      </button>
                    )}
                    <button type="button" className="details-action-button primary" onClick={() => openEditDialog(graphSelectedEntity)}>
                      Edit
                    </button>
                    <button type="button" className="details-action-button danger" onClick={() => handleDelete(graphSelectedEntity)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </aside>
          )}
        </div>
      ) : (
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
                        {Object.entries(selectedEntity.attributes ?? {}).map(([key, value]) => (
                          <div className="details-row" key={key}>
                            <span className="details-label">{key}</span>
                            <span className="details-value">{value}</span>
                          </div>
                        ))}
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
            initialAttributes={dialog?.entity?.attributes}
            allowedTypes={dialog?.allowedTypes ?? []}
            onClose={closeDialog}
            onSave={handleSave}
          />
        </div>
      )}
    </ModulePageLayout>
  )
}

export default HomePage
