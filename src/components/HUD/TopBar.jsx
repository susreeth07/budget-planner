import PropTypes from 'prop-types'
import { memo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { useCountUp } from '../../hooks/useAnimations'
import { financialSummary } from '../../data/mockData'
import { formatCurrency } from '../../utils/formatters'

export const TopBar = memo(function TopBar({ muted, onToggleMute }) {
  const { isLight, toggleTheme } = useTheme()
  const balance = useCountUp(financialSummary.balance)

  return (
    <header className="top-bar">
      <div className="brand-lockup">
        <span className="brand-mark">V</span>
        <span>
          <strong>VAULTSPACE</strong>
          <small>Financial universe</small>
        </span>
      </div>
      <div className="balance-block">
        <small>NET BALANCE</small>
        <strong>{formatCurrency(balance)}</strong>
        <span>+8.2% this month</span>
      </div>
      <div className="top-actions">
        <button type="button" onClick={onToggleMute} aria-label={muted ? 'Unmute sound' : 'Mute sound'}>
          {muted ? 'MUTED' : 'SOUND'}
        </button>
        <button type="button" onClick={toggleTheme} aria-label="Toggle color theme">
          {isLight ? 'DARK' : 'LIGHT'}
        </button>
      </div>
    </header>
  )
})

TopBar.propTypes = {
  muted: PropTypes.bool.isRequired,
  onToggleMute: PropTypes.func.isRequired,
}
