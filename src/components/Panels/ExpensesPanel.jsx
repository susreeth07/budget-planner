import PropTypes from 'prop-types'
import { memo } from 'react'
import { FinancialPanel } from './FinancialPanel'

function ExpensesPanel({ onClose }) {
  return <FinancialPanel panelId="expenses" onClose={onClose} />
}

ExpensesPanel.propTypes = { onClose: PropTypes.func.isRequired }
export default memo(ExpensesPanel)
