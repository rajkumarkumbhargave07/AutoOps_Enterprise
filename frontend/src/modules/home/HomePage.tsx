import { useState } from 'react'
import ModulePageLayout from '../../components/ModulePageLayout'
import './HomePage.css'

type TopologyNode = {
  id: string
  name: string
  type: string
  children?: TopologyNode[]
}

const topologyNodes: TopologyNode[] = [
  {
    id: 'root',
    name: 'Global Grid',
    type: 'Cluster',
    children: [
      {
        id: 'region-1',
        name: 'US East',
        type: 'Region',
        children: [
          { id: 'subnet-1', name: 'App Subnet', type: 'Subnet' },
          { id: 'node-1', name: 'Worker Node A', type: 'Node' },
          { id: 'node-2', name: 'Worker Node B', type: 'Node' },
        ],
      },
      {
        id: 'region-2',
        name: 'Europe Core',
        type: 'Region',
        children: [
          { id: 'proxy-1', name: 'Proxy Gateway', type: 'Proxy' },
          { id: 'db-1', name: 'Analytics DB', type: 'Database' },
        ],
      },
    ],
  },
  {
    id: 'edge',
    name: 'Edge Sites',
    type: 'Service Group',
    children: [
      { id: 'edge-1', name: 'Retail Edge', type: 'Zone' },
      { id: 'edge-2', name: 'Manufacturing Edge', type: 'Zone' },
    ],
  },
]

function HomePage() {
  const [expandedIds, setExpandedIds] = useState<string[]>([])

  const toggleExpand = (id: string) => {
    setExpandedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const renderTopology = (nodes: TopologyNode[], level = 0) => {
    return nodes.map(node => (
      <div key={node.id}>
        <button
          type="button"
          className="topology-node"
          style={{ paddingLeft: `${16 + level * 16}px` }}
          onClick={() => toggleExpand(node.id)}
        >
          <span className="topology-node-meta">
            <strong>{node.name}</strong>
            <span>{node.type}</span>
          </span>
          {node.children && (
            <span className={`expand-icon ${expandedIds.includes(node.id) ? 'expanded' : ''}`}>
              ▾
            </span>
          )}
        </button>
        {node.children && expandedIds.includes(node.id) && (
          <div className="topology-children">{renderTopology(node.children, level + 1)}</div>
        )}
      </div>
    ))
  }

  return (
    <ModulePageLayout title="Topology">
      <div className="topology-body">
        
        <div className="topology-grid">
          <section className="topology-panel">
            <h2 className="topology-panel-title">Entities</h2>
            <div className="topology-list">{renderTopology(topologyNodes)}</div>
          </section>

          <section className="topology-placeholder">
            <div className="placeholder-box">
              <p>Right panel will be populated later.</p>
            </div>
          </section>
        </div>
      </div>
    </ModulePageLayout>
  )
}

export default HomePage
