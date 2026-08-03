import axios from 'axios'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ModulePageLayout from '../../components/ModulePageLayout'
import './OperationsPage.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

type OperationSummaryRow = {
  id: number
  username?: string
  entityName?: string
  actionName: string
  actionStatus?: string
  performedAt?: string
  notes?: string
}

function OperationsPage() {
  const navigate = useNavigate()
  const [rows, setRows] = useState<OperationSummaryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const loadSummary = async () => {
      try {
        setLoading(true)
        setErrorMessage('')
        const response = await axios.get<OperationSummaryRow[]>(`${API_BASE_URL}/action-history/summary`)
        setRows(response.data ?? [])
      } catch (error) {
        setErrorMessage('Unable to load operations history from the database.')
      } finally {
        setLoading(false)
      }
    }

    loadSummary()
  }, [])

  return (
    <ModulePageLayout title="Operations">
      <div className="operations-screen">
        {loading ? <p>Loading performed actions...</p> : null}
        {errorMessage ? <p className="status-text">{errorMessage}</p> : null}

        {!loading && rows.length === 0 ? (
          <p>No performed actions </p>
        ) : null}

        <table className="operations-table">
          <thead>
            <tr>
              <th>ActionID</th>
              <th>Timestamp</th>
              <th>Action Name</th>
              <th>Entity</th>
              <th>Performed By</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} onClick={() => navigate(`/operations/action/${row.id}`)}>
                <td>{row.id}</td>
                <td>{row.performedAt ? new Date(row.performedAt).toLocaleString() : '—'}</td>
                <td>{row.actionName}</td>
                <td>{row.entityName || '—'}</td>
                <td>{row.username || '—'}</td>
                <td className={row.actionStatus?.toLowerCase() === 'success' ? 'status-success' : 'status-error'}>
                  {row.actionStatus || 'UNKNOWN'}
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
