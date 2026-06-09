import { useLocation, useNavigate } from 'react-router-dom'
import ModulePageLayout from './ModulePageLayout'
import type { EntityNode } from '../modules/home/topologyTypes'
import './ActionExecutionPage.css'

type ActionExecutionState = {
  entity: EntityNode
  actionName: string
  inputs: Record<string, string>
  performedBy: string
  source: 'Manual' | 'Scheduler'
  triggeredTimestamp: string
}

function formatTimestamp(value: string): string {
  const date = new Date(value)
  return isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString()
}

function ActionExecutionPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as ActionExecutionState | null

  if (!state) {
    return (
      <ModulePageLayout title="Action Execution">
        <div className="execution-missing-state">
          <p>No action details were provided. Return to the Perform Action page to retry.</p>
          <button type="button" className="execution-back-button" onClick={() => navigate('/perform-action')}>
            Go back to Perform Action
          </button>
        </div>
      </ModulePageLayout>
    )
  }

  const executionStart = new Date(state.triggeredTimestamp)
  const executionComplete = new Date(executionStart.getTime() + 95_000)
  const status: 'SUCCESS' | 'FAILED' | 'RUNNING' = 'SUCCESS'
  const executionData = {
    submittedAt: formatTimestamp(state.triggeredTimestamp),
    completedAt: formatTimestamp(executionComplete.toISOString()),
    outputLines: [
      `Action ${state.actionName} submitted for entity ${state.entity.caption || state.entity.name}.`,
      'Validating action parameters.',
      'Action executor found matching runtime node.',
      'Action completed successfully with exit code 0.',
    ],
    inputs: Object.entries(state.inputs).map(([key, value]) => ({ key, value })),
  }

  const statusIcon =
    status === 'SUCCESS' ? '✓' : status === 'FAILED' ? '✕' : '⏳'

  const statusClassName = status === 'SUCCESS' ? 'success' : status === 'FAILED' ? 'failed' : 'running'

  return (
    <ModulePageLayout title="Action Execution">
      <div className="execution-page">
        <div className="execution-grid">
          <section className="execution-top-section">
            <div className="execution-section-header">
              <h2>Action Details</h2>
            </div>

            <div className="execution-detail-row">
              <span className="execution-detail-label">Action Name</span>
              <span>{state.actionName}</span>
            </div>
            <div className="execution-detail-row">
              <span className="execution-detail-label">Performed By</span>
              <span>{state.performedBy}</span>
            </div>
            <div className="execution-detail-row">
              <span className="execution-detail-label">Performed On</span>
              <span>{state.entity.caption || state.entity.name}</span>
            </div>
            <div className="execution-detail-row">
              <span className="execution-detail-label">Source</span>
              <span>{state.source}</span>
            </div>
            <div className="execution-detail-row">
              <span className="execution-detail-label">Triggered Timestamp</span>
              <span>{formatTimestamp(state.triggeredTimestamp)}</span>
            </div>
          </section>

          <section className="execution-bottom-section">
            <div className="execution-timeline-card">
              <div className="execution-timeline-track">
                <div className="execution-timeline-step execution-timeline-step-left">
                  <div className="execution-timeline-icon execution-timeline-icon-submit">⚙️</div>
                  <div className="execution-timeline-copy">
                    <span className="execution-timeline-label">Submitted</span>
                    <span className="execution-timeline-time">{executionData.submittedAt}</span>
                  </div>
                </div>

                <div className="execution-timeline-connector" aria-hidden="true" />

                <div className="execution-timeline-step execution-timeline-step-right">
                  <div className={`execution-timeline-icon execution-timeline-icon-status ${statusClassName}`}>
                    {statusIcon}
                  </div>
                  <div className="execution-timeline-copy">
                    <span className="execution-timeline-label">Completed</span>
                    <span className="execution-timeline-time">{executionData.completedAt}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="execution-output-input-grid">
              <div className="execution-box execution-output-box">
                <div className="execution-box-title">Output:</div>
                <div className="execution-box-content">
                  {executionData.outputLines.map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>
              </div>

              <div className="execution-box execution-input-box">
                <div className="execution-box-title">Input:</div>
                <div className="execution-box-content">
                  {executionData.inputs.map(item => (
                    <div key={item.key} className="execution-input-row">
                      <span className="execution-input-key">{item.key}</span>
                      <span className="execution-input-value">{item.value || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </ModulePageLayout>
  )
}

export default ActionExecutionPage
