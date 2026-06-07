import { useState } from 'react'
import ModulePageLayout from '../../components/ModulePageLayout'
import './DashboardPage.css'

type DashboardParameter = {
  name: string
  status: 'healthy' | 'unhealthy'
  value: string
}

type DashboardNode = {
  id: string
  name: string
  status: 'red' | 'blue' | 'green'
  summary: string
  reason: string
  parameters: DashboardParameter[]
  children?: DashboardNode[]
}

const nodes: DashboardNode[] = [
  {
    id: 'global',
    name: 'Global Services',
    status: 'green',
    summary: 'All core services are operating normally.',
    reason: 'No critical issues detected across global clusters.',
    parameters: [
      { name: 'API latency', status: 'healthy', value: '120 ms' },
      { name: 'CPU utilization', status: 'healthy', value: '48%' },
      { name: 'Error rate', status: 'healthy', value: '0.2%' },
      { name: 'Security alerts', status: 'healthy', value: '0 open' },
    ],
    children: [
      {
        id: 'us-east',
        name: 'US East',
        status: 'blue',
        summary: 'Eastern region has a degraded storage cluster.',
        reason: 'Disk I/O latency is elevated for one availability zone.',
        parameters: [
          { name: 'Disk latency', status: 'unhealthy', value: '320 ms' },
          { name: 'Node health', status: 'healthy', value: '7/8 nodes ready' },
          { name: 'Throughput', status: 'healthy', value: '1.6 GB/s' },
          { name: 'Database sync', status: 'healthy', value: '99.9%' },
        ],
        children: [
          {
            id: 'us-east-1',
            name: 'US-East-1',
            status: 'green',
            summary: 'Primary availability zone is stable.',
            reason: 'No active incidents in this zone.',
            parameters: [
              { name: 'Latency', status: 'healthy', value: '110 ms' },
              { name: 'Error rate', status: 'healthy', value: '0.1%' },
              { name: 'Disk I/O', status: 'healthy', value: '110 MB/s' },
            ],
          },
          {
            id: 'us-east-2',
            name: 'US-East-2',
            status: 'red',
            summary: 'Secondary zone is unhealthy due to failed storage nodes.',
            reason: 'Two storage nodes are offline and failover is in progress.',
            parameters: [
              { name: 'Node availability', status: 'unhealthy', value: '75%' },
              { name: 'Disk health', status: 'unhealthy', value: '2 failed' },
              { name: 'Replica sync', status: 'healthy', value: '95%' },
              { name: 'Incident tickets', status: 'unhealthy', value: '1 open' },
            ],
          },
        ],
      },
      {
        id: 'us-west',
        name: 'US West',
        status: 'green',
        summary: 'West coast services are healthy.',
        reason: 'Performance metrics are within expected ranges.',
        parameters: [
          { name: 'CPU utilization', status: 'healthy', value: '42%' },
          { name: 'Memory usage', status: 'healthy', value: '61%' },
          { name: 'Request success', status: 'healthy', value: '99.98%' },
          { name: 'Latency p95', status: 'healthy', value: '130 ms' },
        ],
        children: [
          {
            id: 'us-west-1',
            name: 'US-West-1',
            status: 'blue',
            summary: 'Traffic spike is causing slower response times.',
            reason: 'Web tier is under higher load; autoscaling is active.',
            parameters: [
              { name: 'Request rate', status: 'unhealthy', value: '5,800 rpm' },
              { name: 'Latency p95', status: 'unhealthy', value: '210 ms' },
              { name: 'Autoscale status', status: 'healthy', value: 'Scaling up' },
            ],
          },
          {
            id: 'us-west-2',
            name: 'US-West-2',
            status: 'green',
            summary: 'Region is fully operational.',
            reason: 'No issues reported in the monitoring dashboard.',
            parameters: [
              { name: 'Error rate', status: 'healthy', value: '0.08%' },
              { name: 'Latency p95', status: 'healthy', value: '118 ms' },
              { name: 'Database health', status: 'healthy', value: 'Normal' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'europe',
    name: 'Europe Cluster',
    status: 'blue',
    summary: 'Europe cluster is partially degraded by a network issue.',
    reason: 'Packet loss is affecting edge connectivity in two zones.',
    parameters: [
      { name: 'Packet loss', status: 'unhealthy', value: '0.8%' },
      { name: 'Latency', status: 'healthy', value: '145 ms' },
      { name: 'Cluster health', status: 'healthy', value: '95%' },
    ],
    children: [
      {
        id: 'eu-central',
        name: 'EU Central',
        status: 'green',
        summary: 'Central Europe remains stable.',
        reason: 'Edge services are healthy despite wider network warnings.',
        parameters: [
          { name: 'Service availability', status: 'healthy', value: '99.95%' },
          { name: 'Network latency', status: 'healthy', value: '120 ms' },
          { name: 'Error volume', status: 'healthy', value: 'Low' },
        ],
        children: [
          {
            id: 'frankfurt',
            name: 'Frankfurt',
            status: 'green',
            summary: 'No current alerts in Frankfurt.',
            reason: 'All systems are within normal thresholds.',
            parameters: [
              { name: 'CPU utilization', status: 'healthy', value: '39%' },
              { name: 'Disk I/O', status: 'healthy', value: '95 MB/s' },
            ],
          },
          {
            id: 'london',
            name: 'London',
            status: 'blue',
            summary: 'London has mild degradation from a routing update.',
            reason: 'Traffic is being rerouted while the update completes.',
            parameters: [
              { name: 'Routing updates', status: 'unhealthy', value: 'In progress' },
              { name: 'Request latency', status: 'unhealthy', value: '180 ms' },
              { name: 'Service readiness', status: 'healthy', value: '97%' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'asia',
    name: 'Asia Network',
    status: 'red',
    summary: 'Asia network is unhealthy due to multiple service failures.',
    reason: 'Power and storage incidents are affecting the regional data plane.',
    parameters: [
      { name: 'Incident count', status: 'unhealthy', value: '3 active' },
      { name: 'Service availability', status: 'unhealthy', value: '88%' },
      { name: 'Failover status', status: 'healthy', value: 'Partial' },
    ],
    children: [
      {
        id: 'apac',
        name: 'APAC Hub',
        status: 'red',
        summary: 'APAC hub has storage and power instability.',
        reason: 'Storage node failures are driving degraded performance.',
        parameters: [
          { name: 'Storage health', status: 'unhealthy', value: '2 nodes failed' },
          { name: 'Power warning', status: 'unhealthy', value: 'Fluctuating' },
          { name: 'Failover readiness', status: 'healthy', value: 'Enabled' },
        ],
        children: [
          {
            id: 'singapore',
            name: 'Singapore',
            status: 'red',
            summary: 'Singapore cluster is currently offline.',
            reason: 'Major storage outage has triggered emergency failover.',
            parameters: [
              { name: 'Cluster availability', status: 'unhealthy', value: '45%' },
              { name: 'Storage errors', status: 'unhealthy', value: '12,400/s' },
              { name: 'Recovery progress', status: 'healthy', value: '30%' },
            ],
          },
          {
            id: 'tokyo',
            name: 'Tokyo',
            status: 'blue',
            summary: 'Tokyo is degraded but still reachable.',
            reason: 'Regional failover is absorbing most traffic.',
            parameters: [
              { name: 'Network latency', status: 'unhealthy', value: '205 ms' },
              { name: 'Failover load', status: 'healthy', value: '72%' },
              { name: 'Service status', status: 'healthy', value: 'Available' },
            ],
          },
        ],
      },
    ],
  },
]

const findNodeById = (items: DashboardNode[], id: string): DashboardNode | null => {
  for (const item of items) {
    if (item.id === id) return item
    if (item.children) {
      const found = findNodeById(item.children, id)
      if (found) return found
    }
  }
  return null
}

function DashboardPage() {
  const [expandedIds, setExpandedIds] = useState<string[]>([])
  const [selectedNode, setSelectedNode] = useState<string | null>('global')

  const toggleNode = (nodeId: string) => {
    setExpandedIds(prev =>
      prev.includes(nodeId) ? prev.filter(id => id !== nodeId) : [...prev, nodeId]
    )
    setSelectedNode(nodeId)
  }

  const renderNodes = (items: DashboardNode[], level = 0) => {
    return items.map(node => (
      <div key={node.id}>
        <button
          type="button"
          className={`node-item ${selectedNode === node.id ? 'active' : ''}`}
          style={{ paddingLeft: `${14 + level * 16}px` }}
          onClick={() => toggleNode(node.id)}
        >
          <span className={`status-dot ${node.status}`} />
          <span className="node-title">{node.name}</span>
        </button>
        {node.children && expandedIds.includes(node.id) && (
          <div className="node-children">{renderNodes(node.children, level + 1)}</div>
        )}
      </div>
    ))
  }

  const selected = selectedNode ? findNodeById(nodes, selectedNode) : null
  const unhealthyParams = selected?.parameters.filter(param => param.status === 'unhealthy') ?? []
  const healthyParams = selected?.parameters.filter(param => param.status === 'healthy') ?? []

  return (
    <ModulePageLayout title="Dashboards">
      <div className="dashboard-body">
        <div className="dashboard-grid">
          <section className="dashboard-panel">
            <h2>Node Hierarchy</h2>
            <div className="node-list">{renderNodes(nodes)}</div>
          </section>

          <section className="dashboard-details">
            <div className="details-header">
              <div>
                <p className={`status-badge ${selected?.status}`}>{selected?.status.toUpperCase()}</p>
                <h2>{selected?.name ?? 'Select a node'}</h2>
              </div>
            </div>

            {selected ? (
              <>
                <p className="details-summary">{selected.summary}</p>
                <div className="details-section">
                  <h3>Why this node is unhealthy</h3>
                  <p>{selected.reason}</p>
                </div>

                <div className="details-section two-column">
                  <div>
                    <h3>Unhealthy parameters</h3>
                    {unhealthyParams.length > 0 ? (
                      <ul className="parameter-list">
                        {unhealthyParams.map(param => (
                          <li key={param.name} className="parameter-item unhealthy">
                            <strong>{param.name}</strong>
                            <span>{param.value}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="parameter-empty">No unhealthy parameters detected.</p>
                    )}
                  </div>

                  <div>
                    <h3>Healthy parameters</h3>
                    {healthyParams.length > 0 ? (
                      <ul className="parameter-list">
                        {healthyParams.map(param => (
                          <li key={param.name} className="parameter-item healthy">
                            <strong>{param.name}</strong>
                            <span>{param.value}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="parameter-empty">No healthy parameters recorded yet.</p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <p className="details-summary">Choose a node from the hierarchy to see health details.</p>
            )}
          </section>
        </div>
      </div>
    </ModulePageLayout>
  )
}

export default DashboardPage
