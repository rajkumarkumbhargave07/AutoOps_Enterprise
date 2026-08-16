import { useEffect, useRef, useState } from 'react'
import type { EntityType } from './topologyTypes'
import { entityAttributeDefinitions, entityTypeLabels } from './topologyTypes'

const emptyAttributes: Record<string, string> = {}

type EntityDialogProps = {
  open: boolean
  title: string
  initialName?: string
  initialCaption?: string
  initialType?: EntityType
  initialAttributes?: Record<string, string>
  allowedTypes: EntityType[]
  onClose: () => void
  onSave: (data: { name: string; caption: string; type: EntityType; attributes: Record<string, string> }) => void
}

function EntityDialog({
  open,
  title,
  initialName = '',
  initialCaption = '',
  initialType,
  initialAttributes = {},
  allowedTypes,
  onClose,
  onSave,
}: EntityDialogProps) {
  const initialAttributeValues = initialAttributes ?? emptyAttributes
  const [name, setName] = useState(initialName)
  const [caption, setCaption] = useState(initialCaption)
  const [type, setType] = useState<EntityType>(initialType ?? allowedTypes[0])
  const [attributes, setAttributes] = useState<Record<string, string>>(initialAttributeValues)
  const [error, setError] = useState('')
  const lastSeedRef = useRef<string | null>(null)

  useEffect(() => {
    if (!open) {
      lastSeedRef.current = null
      return
    }

    const nextSeed = JSON.stringify({
      initialName,
      initialCaption,
      initialType: initialType ?? allowedTypes[0],
      initialAttributes: initialAttributeValues,
      allowedTypes,
    })

    if (lastSeedRef.current === nextSeed) {
      return
    }

    lastSeedRef.current = nextSeed
    setName(initialName)
    setCaption(initialCaption)
    setType(initialType ?? allowedTypes[0])
    setAttributes({ ...initialAttributeValues })
    setError('')
  }, [open, initialName, initialCaption, initialType, initialAttributeValues, allowedTypes])

  if (!open) {
    return null
  }

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Name is required.')
      return
    }

    const allowedAttributeKeys = new Set((entityAttributeDefinitions[type] ?? []).map(definition => definition.key))
    const nextAttributes = Object.fromEntries(
      Object.entries(attributes)
        .filter(([key, value]) => allowedAttributeKeys.has(key) && value.trim())
        .map(([key, value]) => [key, value.trim()])
    )

    onSave({ name: name.trim(), caption: caption.trim(), type, attributes: nextAttributes })
  }

  const attributeDefinitions = entityAttributeDefinitions[type] ?? []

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

          {attributeDefinitions.map(attribute => (
            <label className="dialog-field" key={attribute.key}>
              <span>{attribute.label}</span>
              <input
                value={attributes[attribute.key] ?? ''}
                onChange={event =>
                  setAttributes(prev => ({ ...prev, [attribute.key]: event.target.value }))
                }
                placeholder={attribute.placeholder}
              />
            </label>
          ))}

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
