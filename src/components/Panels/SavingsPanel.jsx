import PropTypes from 'prop-types'
import { memo } from 'react'
import { FinancialPanel } from './FinancialPanel'

function SavingsPanel({ onClose }) {
  return <FinancialPanel panelId="savings" onClose={onClose} />
}

SavingsPanel.propTypes = { onClose: PropTypes.func.isRequired }
export default memo(SavingsPanel)
