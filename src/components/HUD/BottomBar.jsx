import PropTypes from 'prop-types'
import { memo, useCallback } from 'react'
import { financialSummary } from '../../data/mockData'
import { formatCurrency } from '../../utils/formatters'
import { useCountUp } from '../../hooks/useAnimations'

function Metric({ id, label, value, onOpenPanel }) {
  const animatedValue = useCountUp(value)
  const handleClick = useCallback(() => onOpenPanel(id), [id, onOpenPanel])
  return (
    <button type="button" className={`metric metric-${id}`} onClick={handleClick}>
      <small>{label}</small>
      <strong>{formatCurrency(animatedValue)}</strong>
    </button>
  )
}

Metric.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  onOpenPanel: PropTypes.func.isRequired,
}

export const BottomBar = memo(function BottomBar({ onOpenPanel }) {
  return (
    <div className="bottom-bar">
      <Metric id="vault" label="Income" value={financialSummary.income} onOpenPanel={onOpenPanel} />
      <Metric id="expenses" label="Expenses" value={financialSummary.expenses} onOpenPanel={onOpenPanel} />
      <Metric id="savings" label="Savings" value={financialSummary.savings} onOpenPanel={onOpenPanel} />
    </div>
  )
})

BottomBar.propTypes = {
  onOpenPanel: PropTypes.func.isRequired,
}
