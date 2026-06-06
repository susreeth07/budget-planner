import PropTypes from 'prop-types'
import { memo } from 'react'
import { FinancialPanel } from './FinancialPanel'

function VaultPanel({ onClose }) {
  return <FinancialPanel panelId="vault" onClose={onClose} />
}

VaultPanel.propTypes = { onClose: PropTypes.func.isRequired }
export default memo(VaultPanel)
