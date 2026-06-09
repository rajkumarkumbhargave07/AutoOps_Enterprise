import React from 'react'
import type { EntityNode } from './topologyTypes'
import TopologyNodeCard from './TopologyNodeCard'

type TopologyGraphProps = {
  nodes: EntityNode[]
  selectedId: number | null
  collapsedIds: number[]
  onSelect: (node: EntityNode) => void
  onToggle: (node: EntityNode) => void
  onAdd: (node: EntityNode) => void
  onEdit: (node: EntityNode) => void
  onInfo: (node: EntityNode) => void
  onDelete: (node: EntityNode) => void
}

function TopologyTree({
  nodes,
  selectedId,
  collapsedIds,
  onSelect,
  onToggle,
  onAdd,
  onEdit,
  onInfo,
  onDelete,
  visited = new Set<number>(),
}: TopologyGraphProps & { visited?: Set<number> }) {
  return (
    <div className="topology-tree">
      {nodes.map(node => {
        // protect against cycles by tracking visited node ids
        if (visited.has(node.id)) {
          return null
        }

        const localVisited = new Set(visited)
        localVisited.add(node.id)

        return (
          <div key={node.id} className="topology-tree-branch">
            <TopologyNodeCard
              node={node}
              selected={selectedId === node.id}
              collapsed={collapsedIds.includes(node.id)}
              onSelect={onSelect}
              onToggle={onToggle}
              onAdd={onAdd}
              onEdit={onEdit}
              onInfo={onInfo}
              onDelete={onDelete}
            />
            {node.children.length > 0 && !collapsedIds.includes(node.id) && (
              <div className="topology-tree-children">
                <TopologyTree
                  nodes={node.children.filter(child => !localVisited.has(child.id))}
                  selectedId={selectedId}
                  collapsedIds={collapsedIds}
                  onSelect={onSelect}
                  onToggle={onToggle}
                  onAdd={onAdd}
                  onEdit={onEdit}
                  onInfo={onInfo}
                  onDelete={onDelete}
                  visited={localVisited}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

class TopologyErrorBoundary extends React.Component<{
  children: React.ReactNode
}, { hasError: boolean; error?: Error }> {
  constructor(props: any) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: unknown) {
    // log and swallow to avoid blank page
    // eslint-disable-next-line no-console
    console.error('Topology render error', error, info)
    this.setState({ error })
  }

  render() {
    if (this.state.hasError) {
      return <div className="topology-error">An error occurred rendering the topology. Check console for details.</div>
    }
    return this.props.children
  }
}

function TopologyGraph(props: TopologyGraphProps) {
  return (
    <TopologyErrorBoundary>
      <TopologyTree {...props} />
    </TopologyErrorBoundary>
  )
}

export default TopologyGraph
