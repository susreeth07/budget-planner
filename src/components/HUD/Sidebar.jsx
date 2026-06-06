import PropTypes from 'prop-types'
import { memo, useCallback } from 'react'

const ITEMS = [
  { id: 'vault', label: 'Vault', shortcut: 'V' },
  { id: 'savings', label: 'Savings', shortcut: 'S' },
  { id: 'expenses', label: 'Expenses', shortcut: 'E' },
  { id: 'nova', label: 'Nova AI', shortcut: 'N' },
]

export const Sidebar = memo(function Sidebar({ activePanel, onOpenPanel }) {
  const handleClick = useCallback((event) => {
    onOpenPanel(event.currentTarget.dataset.panel)
  }, [onOpenPanel])

  return (
    <nav className="sidebar" aria-label="Primary">
      {ITEMS.map((item) => (
        <button
          type="button"
          key={item.id}
          data-panel={item.id}
          className={activePanel === item.id ? 'is-active' : ''}
          onClick={handleClick}
        >
          <span>{item.label}</span>
          <kbd>{item.shortcut}</kbd>
        </button>
      ))}
    </nav>
  )
})

Sidebar.propTypes = {
  activePanel: PropTypes.string,
  onOpenPanel: PropTypes.func.isRequired,
}

Sidebar.defaultProps = {
  activePanel: null,
}
