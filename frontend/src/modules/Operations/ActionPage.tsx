import { useNavigate, useParams } from 'react-router-dom'
import ModulePageLayout from '../../components/ModulePageLayout'

function ActionPage() {
  const navigate = useNavigate()
  const { actionId } = useParams<{ actionId: string }>()

  return (
    <ModulePageLayout title="Action Details">
      <div style={{ minHeight: '100vh', padding: '40px', color: '#0f172a' }}>
        <h1>Action {actionId}</h1>
        <p>This action page is a placeholder for action details and will be dynamic later.</p>
        <button
          type="button"
          onClick={() => navigate('/operations')}
          style={{
            marginTop: '24px',
            padding: '12px 22px',
            borderRadius: '14px',
            border: 'none',
            background: '#2563eb',
            color: '#ffffff',
            cursor: 'pointer',
          }}
        >
          Back to Operations
        </button>
      </div>
    </ModulePageLayout>
  )
}

export default ActionPage
