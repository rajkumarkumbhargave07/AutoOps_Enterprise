import { type EntityNode, entityTypeLabels, getAvailableChildTypes } from './topologyTypes'

type TopologyNodeCardProps = {
  node: EntityNode
  selected: boolean
  collapsed: boolean
  onSelect: (node: EntityNode) => void
  onToggle: (node: EntityNode) => void
  onAdd: (node: EntityNode) => void
  onEdit: (node: EntityNode) => void
  onInfo: (node: EntityNode) => void
  onDelete: (node: EntityNode) => void
}

const actionIcons: Record<string, string> = {
  add: '+',
  edit: '✎',
  info: 'ℹ',
  more: '⋯',
}

function TopologyNodeCard({
  node,
  selected,
  collapsed,
  onSelect,
  onToggle,
  onAdd,
  onEdit,
  onInfo,
  onDelete,
}: TopologyNodeCardProps) {
  const availableChildren = getAvailableChildTypes(node.type)
  const canAddChild = availableChildren.length > 0

  return (
    <div className={`topology-tree-node ${selected ? 'selected' : ''}`}>
      <div className="node-pill" onClick={() => onSelect(node)}>
        <button
          type="button"
          className="node-circle"
          onClick={event => {
            event.stopPropagation()
            onToggle(node)
          }}
          aria-label={collapsed ? 'Expand children' : 'Collapse children'}
        >
          {node.children.length > 0 ? (collapsed ? '▸' : '▾') : '•'}
        </button>

        <div className="node-content">
          <span className="node-title">{node.name}</span>
          <span className="node-subtitle">{entityTypeLabels[node.type]}</span>
        </div>

        <div className="node-actions" onClick={event => event.stopPropagation()}>
          {canAddChild && (
            <button type="button" className="node-action" onClick={() => onAdd(node)} title="Add child">
              {actionIcons.add}
            </button>
          )}
          <button type="button" className="node-action" onClick={() => onEdit(node)} title="Edit node">
            {actionIcons.edit}
          </button>
          <button type="button" className="node-action" onClick={() => onInfo(node)} title="View info">
            {actionIcons.info}
          </button>
          <button type="button" className="node-action" onClick={() => onDelete(node)} title="More actions">
            {actionIcons.more}
          </button>
        </div>
      </div>
    </div>
  )
}

export default TopologyNodeCard
