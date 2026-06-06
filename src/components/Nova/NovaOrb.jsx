import PropTypes from 'prop-types'
import { memo } from 'react'

export const NovaOrb = memo(function NovaOrb({ onClick }) {
  return (
    <button type="button" className="nova-orb" onClick={onClick} aria-label="Toggle Nova chat">
      <span className="nova-ring nova-ring-outer" />
      <span className="nova-ring nova-ring-inner" />
      <span className="nova-core" />
      <div className="nova-meta" style={{
        position: 'absolute',
        bottom: '-28px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        width: '100px'
      }}>
        <small className="nova-label" style={{
          color: 'var(--teal)',
          fontFamily: 'Orbitron, sans-serif',
          fontSize: '9px',
          letterSpacing: '0.4em',
          textShadow: '0 0 8px rgba(0, 245, 212, 0.4)',
          textTransform: 'uppercase',
          margin: 0
        }}>NOVA</small>
        <div className="nova-status" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <span className="status-dot" style={{
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            backgroundColor: '#34d399',
            boxShadow: '0 0 6px #34d399'
          }} />
          <span className="status-text" style={{
            color: '#7dd3fc',
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '7px',
            letterSpacing: '0.1em',
            opacity: 0.6
          }}>ACTIVE</span>
        </div>
      </div>
    </button>
  )
})

NovaOrb.propTypes = {
  onClick: PropTypes.func.isRequired,
}
