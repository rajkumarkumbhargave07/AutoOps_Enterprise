import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import ModulePageLayout from '../../components/ModulePageLayout'
import './OperationsPage.css'

const actions = [
  { label: 'Restart service', entity: 'Windows', status: 'success' },
  { label: 'Get Hostname', entity: 'Linux', status: 'success' },
  { label: 'Check CPU Utilization', entity: 'Postgres', status: 'error' },
]

function OperationsPage() {
  const navigate = useNavigate()

  const rows = useMemo(() => {
    const datePrefix = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return actions.map((action, index) => ({
      id: Number(`${datePrefix}${index + 1}`),
      timestamp: `${new Date().toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })}`,
      ...action,
    }))
  }, [])

  return (
    <ModulePageLayout title="Operations">
      <div className="operations-screen">

        <table className="operations-table">
          <thead>
            <tr>
              <th>ActionID</th>
              <th>Timestamp</th>
              <th>Action Name</th>
              <th>Entity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} onClick={() => navigate(`/operations/action/${row.id}`)}>
                <td>{row.id}</td>
                <td>{row.timestamp}</td>
                <td>{row.label}</td>
                <td>{row.entity}</td>
                <td className={row.status === 'success' ? 'status-success' : 'status-error'}>
                  {row.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ModulePageLayout>
  )
}

export default OperationsPage
