import axios from 'axios'
import { useEffect, useMemo, useRef, useState } from 'react'
import ModulePageLayout from '../../components/ModulePageLayout'
import './ExtentionsPage.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

type ExtensionItem = {
  id?: number
  name: string
  version: string
  status?: string
  description?: string
  entityType?: string
  author?: string
  uploadedAt?: string
  sourceFile?: string
  objectKey?: string
  isUploaded?: boolean
}

function ExtentionsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [extensions, setExtensions] = useState<ExtensionItem[]>([])
  const [selectedExtension, setSelectedExtension] = useState<ExtensionItem | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const loadExtensions = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/capabilities`)
        const metadataList = Array.isArray(response.data) ? response.data : []

        setExtensions(
          metadataList.map((item: any) => ({
            id: item.id ?? undefined,
            name: item.name ?? 'Unnamed capability',
            version: item.version ?? '1.0.0',
            status: item.status ?? 'UPLOADED',
            description: item.description ?? undefined,
            entityType: item.entityType ?? undefined,
            author: item.author ?? undefined,
            uploadedAt: item.uploadedAt ?? undefined,
            sourceFile: item.sourceFile ?? undefined,
            objectKey: item.objectKey ?? undefined,
            isUploaded: true,
          }))
        )
      } catch (error) {
        console.error('Failed to load capabilities from the database.', error)
        setUploadMessage('Unable to load extensions from the database.')
      }
    }

    loadExtensions()
  }, [])

  const filteredExtensions = useMemo(() => {
    const trimmed = searchTerm.trim().toLowerCase()
    if (trimmed.length < 3) {
      return extensions
    }
    return extensions.filter(ext =>
      ext.name.toLowerCase().includes(trimmed) ||
      ext.version.toLowerCase().includes(trimmed) ||
      (ext.description ?? '').toLowerCase().includes(trimmed) ||
      (ext.entityType ?? '').toLowerCase().includes(trimmed)
    )
  }, [extensions, searchTerm])

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleDeleteCapability = async () => {
    if (!selectedExtension?.id) {
      return
    }

    const confirmed = window.confirm(`Delete capability "${selectedExtension.name}"?`)
    if (!confirmed) {
      return
    }

    try {
      await axios.delete(`${API_BASE_URL}/capabilities/${selectedExtension.id}`)
      setExtensions(prev => prev.filter(ext => ext.id !== selectedExtension.id))
      setSelectedExtension(null)
      setUploadMessage(`Deleted "${selectedExtension.name}" successfully.`)
    } catch (error) {
      console.error('Failed to delete capability.', error)
      setUploadMessage('Unable to delete capability. Please try again.')
    }
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    if (!file.name.toLowerCase().endsWith('.zip')) {
      setUploadMessage('Please select a .zip file to upload.')
      event.target.value = ''
      return
    }

    setUploading(true)
    setUploadMessage('Uploading extension...')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_BASE_URL}/capabilities/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      const metadata = response?.data
      const uploadedName = metadata?.name ?? file.name.replace(/\.zip$/i, '')
      const uploadedVersion = metadata?.version ?? '1.0.0'

      setExtensions(prev => {
        const alreadyExists = prev.some(
          ext => ext.name === uploadedName && ext.version === uploadedVersion
        )

        if (alreadyExists) {
          return prev
        }

        return [
          {
            name: uploadedName,
            version: uploadedVersion,
            description: metadata?.description ?? 'Uploaded capability package',
            entityType: metadata?.entityType,
            isUploaded: true,
          },
          ...prev,
        ]
      })

      setUploadMessage(`Uploaded "${uploadedName}" successfully.`)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setUploadMessage(error.response?.data?.message ?? error.message ?? 'Upload failed.')
      } else {
        setUploadMessage('Upload failed. Please try again.')
      }
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <ModulePageLayout title="Extensions">
      <div className="extensions-body">
        <div className="extensions-header">
          <div>
            <h1>Extensions</h1>
            <p className="search-note">Search and browse available extensions.</p>
          </div>
          <div className="extensions-actions">
            <div className="extensions-search">
              <input
                type="search"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search extensions (min 3 chars)"
              />
              <div className="search-note">
                {searchTerm.trim().length > 0 && searchTerm.trim().length < 3
                  ? 'Type at least 3 characters to search.'
                  : `${filteredExtensions.length} extensions found.`}
              </div>
            </div>

            <button
              type="button"
              className="upload-extension-button"
              onClick={handleUploadClick}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Upload Extension'}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              hidden
              onChange={handleFileChange}
            />
          </div>
        </div>

        {uploadMessage ? <p className="upload-status">{uploadMessage}</p> : null}

        <div className="extensions-grid">
          {filteredExtensions.map(ext => (
            <button
              type="button"
              key={`${ext.name}-${ext.version}-${ext.isUploaded ? 'uploaded' : 'default'}`}
              className="extension-card"
              onClick={() => setSelectedExtension(ext)}
            >
              <div>
                <h2>{ext.name}</h2>
                <span>Version {ext.version}</span>
              </div>
              <span className="extension-badge">{ext.status ?? 'UPLOADED'}</span>
            </button>
          ))}
        </div>

        {selectedExtension ? (
          <div className="extension-modal-backdrop" onClick={() => setSelectedExtension(null)}>
            <div className="extension-modal" onClick={event => event.stopPropagation()}>
              <div className="extension-modal-header">
                <div>
                  <p className="extension-modal-label">Capability details</p>
                  <h3>{selectedExtension.name}</h3>
                </div>
                <div className="extension-modal-actions">
                  <button
                    type="button"
                    className="extension-delete-button"
                    onClick={handleDeleteCapability}
                  >
                    Delete Capability
                  </button>
                  <button
                    type="button"
                    className="extension-modal-close"
                    onClick={() => setSelectedExtension(null)}
                    aria-label="Close details"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="extension-detail-grid">
                <div>
                  <span className="extension-detail-label">Version</span>
                  <strong>{selectedExtension.version}</strong>
                </div>
                <div>
                  <span className="extension-detail-label">Status</span>
                  <strong>{selectedExtension.status ?? 'UPLOADED'}</strong>
                </div>
                {selectedExtension.entityType ? (
                  <div>
                    <span className="extension-detail-label">Entity type</span>
                    <strong>{selectedExtension.entityType}</strong>
                  </div>
                ) : null}
                {selectedExtension.author ? (
                  <div>
                    <span className="extension-detail-label">Author</span>
                    <strong>{selectedExtension.author}</strong>
                  </div>
                ) : null}
                {selectedExtension.uploadedAt ? (
                  <div>
                    <span className="extension-detail-label">Uploaded at</span>
                    <strong>{new Date(selectedExtension.uploadedAt).toLocaleString()}</strong>
                  </div>
                ) : null}
              </div>

              {selectedExtension.description ? (
                <div className="extension-detail-section">
                  <span className="extension-detail-label">Description</span>
                  <p>{selectedExtension.description}</p>
                </div>
              ) : null}

              {selectedExtension.sourceFile ? (
                <div className="extension-detail-section">
                  <span className="extension-detail-label">Source file</span>
                  <p>{selectedExtension.sourceFile}</p>
                </div>
              ) : null}

              {selectedExtension.objectKey ? (
                <div className="extension-detail-section">
                  <span className="extension-detail-label">Object key</span>
                  <p>{selectedExtension.objectKey}</p>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {filteredExtensions.length === 0 && (
          <div className="no-results">No extensions match your search.</div>
        )}
      </div>
    </ModulePageLayout>
  )
}

export default ExtentionsPage
