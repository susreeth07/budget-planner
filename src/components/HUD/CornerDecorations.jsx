import { memo } from 'react'

export const CornerDecorations = memo(function CornerDecorations() {
  return (
    <div className="corner-decorations" aria-hidden="true">
      <i className="corner corner-tl" />
      <i className="corner corner-tr" />
      <i className="corner corner-bl" />
      <i className="corner corner-br" />
    </div>
  )
})
