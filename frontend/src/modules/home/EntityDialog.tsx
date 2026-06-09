import { useEffect, useState } from 'react'
import type { EntityType } from './topologyTypes'
import { entityTypeLabels } from './topologyTypes'

type EntityDialogProps = {
  open: boolean
  title: string
  initialName?: string
  initialCaption?: string
  initialType?: EntityType
  allowedTypes: EntityType[]
  onClose: () => void
  onSave: (data: { name: string; caption: string; type: EntityType }) => void
}

function EntityDialog({
  open,
  title,
  initialName = '',
  initialCaption = '',
  initialType,
  allowedTypes,
  onClose,
  onSave,
}: EntityDialogProps) {
  const [name, setName] = useState(initialName)
  const [caption, setCaption] = useState(initialCaption)
  const [type, setType] = useState<EntityType>(initialType ?? allowedTypes[0])
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setName(initialName)
      setCaption(initialCaption)
      setType(initialType ?? allowedTypes[0])
      setError('')
    }
  }, [open, initialName, initialCaption, initialType, allowedTypes])

  if (!open) {
    return null
  }

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Name is required.')
      return
    }

    onSave({ name: name.trim(), caption: caption.trim(), type })
  }

  return (
    <div className="dialog-overlay" role="dialog" aria-modal="true">
      <div className="dialog-card">
        <div className="dialog-header">
          <h2>{title}</h2>
          <button type="button" className="dialog-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="dialog-body">
          <label className="dialog-field">
            <span>Name</span>
            <input value={name} onChange={event => setName(event.target.value)} placeholder="Enter entity name" />
          </label>

          <label className="dialog-field">
            <span>Caption</span>
            <input value={caption} onChange={event => setCaption(event.target.value)} placeholder="Optional caption" />
          </label>

          <label className="dialog-field">
            <span>Type</span>
            <select value={type} onChange={event => setType(event.target.value as EntityType)}>
              {allowedTypes.map(entityType => (
                <option key={entityType} value={entityType}>
                  {entityTypeLabels[entityType]}
                </option>
              ))}
            </select>
          </label>

          {error && <div className="dialog-error">{error}</div>}
        </div>

        <div className="dialog-actions">
          <button type="button" className="dialog-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="dialog-primary" onClick={handleSubmit}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default EntityDialog
