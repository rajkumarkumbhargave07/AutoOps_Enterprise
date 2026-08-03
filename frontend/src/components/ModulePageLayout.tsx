import { useState, useRef, useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import './ModulePageLayout.css'
import { getEntities } from '../modules/home/topologyService'
import type { EntityDto } from '../modules/home/topologyTypes'

type ModulePageLayoutProps = {
  title: string
  children: ReactNode
  graphViewEnabled?: boolean
  onToggleGraphView?: () => void
}

const navIcons: Record<string, string> = {
  Topology: '📊',
  Operations: '⚙️',
  Watch: '👁️',
  Extensions: '🧩',
  Dashboard: '📈',
  Settings: '🔧',
}

const topRow = [
  { label: 'Topology', path: '/topology' },
  { label: 'Operations', path: '/operations' },
  { label: 'Watch', path: '/watch' },
]

const bottomRow = [
  { label: 'Extensions', path: '/extensions' },
  { label: 'Dashboard', path: '/dashboards' },
  { label: 'Settings', path: '/settings' },
]

function ModulePageLayout({ title, children, graphViewEnabled = false, onToggleGraphView }: ModulePageLayoutProps) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const toggleExpanded = () => {
    setExpanded(prev => !prev)
    setProfileOpen(false)
  }

  const toggleProfileMenu = () => {
    setProfileOpen(prev => !prev)
    setExpanded(false)
  }

  const navigateTo = (path: string) => {
    navigate(path)
    setExpanded(false)
    setProfileOpen(false)
  }

  const [searchValue, setSearchValue] = useState('')
  const [searchResults, setSearchResults] = useState<EntityDto[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const allEntitiesRef = useRef<EntityDto[] | null>(null)
  const searchWrapperRef = useRef<HTMLDivElement | null>(null)
  const moreRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (searchOpen && searchWrapperRef.current && !searchWrapperRef.current.contains(target)) {
        setSearchOpen(false)
      }
      if (moreOpen && moreRef.current && !moreRef.current.contains(target)) {
        setMoreOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [searchOpen, moreOpen])

  const performSearch = async (term: string) => {
    const q = term.trim().toLowerCase()
    if (q.length < 3) {
      setSearchResults([])
      setSearchOpen(false)
      return
    }

    if (!allEntitiesRef.current) {
      try {
        allEntitiesRef.current = await getEntities()
      } catch (err) {
        console.error('Unable to load entities for search', err)
        allEntitiesRef.current = []
      }
    }

    const matches = (allEntitiesRef.current || []).filter(e => {
      const caption = (e.caption ?? '').trim() || e.name || ''
      return caption.toLowerCase().includes(q)
    })

    setSearchResults(matches.slice(0, 12))
    setSearchOpen(matches.length > 0)
  }

  const handleSearch = () => {
    performSearch(searchValue)
  }

  return (
    <div className="module-page">
      <header className={`home-nav ${expanded ? 'expanded' : ''}`}>
        <div className="nav-leading">
          <div className="nav-logo">AutoOps</div>
        </div>

        <div className="nav-center">
          <button type="button" className="nav-main" onClick={toggleExpanded}>
            {title}
          </button>

          <div className="nav-grid" aria-hidden={!expanded}>
            <div className="nav-row">
              {topRow.map(item => (
                <button
                  key={item.label}
                  type="button"
                  className="nav-option"
                  onClick={() => navigateTo(item.path)}
                >
                  <span className="nav-icon">{navIcons[item.label]}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
            <div className="nav-row">
              {bottomRow.map(item => (
                <button
                  key={item.label}
                  type="button"
                  className="nav-option"
                  onClick={() => navigateTo(item.path)}
                >
                  <span className="nav-icon">{navIcons[item.label]}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="profile-wrapper">
          <button
            type="button"
            className="profile-button"
            aria-label="Profile"
            aria-expanded={profileOpen}
            onClick={toggleProfileMenu}
          >
            <span>RK</span>
          </button>

          <div className={`profile-menu ${profileOpen ? 'open' : ''}`}>
            <button type="button" className="profile-menu-item" onClick={() => navigateTo('/settings')}>
              Settings
            </button>
            <button type="button" className="profile-menu-item" onClick={() => navigateTo('/about')}>
              About
            </button>
          </div>
        </div>
      </header>

      <div className="sub-nav" role="navigation" aria-label="Module sub navigation">
        <div className="sub-left">
          <button
            type="button"
            className={`icon-button graph-toggle${graphViewEnabled ? ' active' : ''}`}
            title="Toggle Topology Graph View"
            aria-label="Toggle Topology Graph View"
            onClick={() => onToggleGraphView?.()}
          >
            📈
          </button>
        </div>

        

        <div className="sub-right">
          <div className="search-wrapper" ref={searchWrapperRef}>
            <input
              className="search-input"
              placeholder="Search entity..."
              value={searchValue}
              onChange={e => {
                setSearchValue(e.target.value)
                if (e.target.value.trim().length >= 3) performSearch(e.target.value)
                else {
                  setSearchResults([])
                  setSearchOpen(false)
                }
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') handleSearch()
              }}
              aria-label="Search entity"
              style={{ color: '#0f172a' }}
            />
            <button
              type="button"
              className="icon-button search-button"
              title="Search"
              aria-label="Search"
              onClick={handleSearch}
            >
              🔍
            </button>

            {searchOpen && searchResults.length > 0 && (
              <div className="search-dropdown" role="listbox">
                {searchResults.map(e => {
                  const caption = (e.caption ?? '').trim() || e.name
                  return (
                    <button
                      key={e.id}
                      type="button"
                      className="search-result"
                      onClick={() => {
                        console.log('Selected entity', e)
                        setSearchOpen(false)
                      }}
                    >
                      <span className="result-caption">{caption}</span>
                      <span className="result-type">{` | ${e.type}`}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-button bookmarks-button"
            title="Bookmarks"
            aria-label="Bookmarks"
            onClick={() => console.log('Open bookmarks')}
          >
            📑
          </button>

          <div ref={moreRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="icon-button more-button"
              title="More options"
              aria-label="More options"
              onClick={() => setMoreOpen(prev => !prev)}
            >
              ⋮
            </button>

            {moreOpen && (
              <div className="more-dropdown" role="menu">
                <button
                  type="button"
                  className="more-item"
                  onClick={() => {
                    console.log('Import Data')
                    setMoreOpen(false)
                  }}
                >
                  Import Data
                </button>
                <button
                  type="button"
                  className="more-item danger"
                  onClick={() => {
                    console.log('Bulk Delete')
                    setMoreOpen(false)
                  }}
                >
                  Bulk Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="home-body">{children}</main>
    </div>
  )
}

export default ModulePageLayout
