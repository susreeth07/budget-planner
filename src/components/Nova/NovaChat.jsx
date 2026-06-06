import PropTypes from 'prop-types'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useNova } from '../../hooks/useNova'
import { PanelShell } from '../Panels/PanelShell'
import { audioSystem } from '../../utils/audioSystem'

function NovaChat({ onClose }) {
  const [input, setInput] = useState('')
  const { messages, isTyping, sendMessage } = useNova()
  const logRef = useRef(null)

  // Automatically scroll to the bottom of the chat log on new messages
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [messages, isTyping])

  const submit = useCallback((event) => {
    event.preventDefault()
    if (!input.trim() || isTyping) return
    audioSystem.playClick()
    sendMessage(input)
    setInput('')
  }, [input, isTyping, sendMessage])

  const handleSuggestionClick = useCallback((text) => {
    if (isTyping) return
    audioSystem.playClick()
    sendMessage(text)
  }, [isTyping, sendMessage])

  return (
    <PanelShell title="Nova AI" eyebrow="Financial intelligence" accent="blue" onClose={onClose}>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`chat-message chat-${message.sender}`}>
            <small>{message.sender === 'nova' ? 'NOVA' : 'YOU'}</small>
            <div className="chat-text">{message.text}</div>
          </div>
        ))}
        {isTyping && (
          <div className="chat-message chat-nova typing-indicator">
            <small>NOVA</small>
            <div className="chat-text">
              Analyzing<span className="dot-pulse">...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Action Pills */}
      <div className="chat-suggestions">
        <button
          type="button"
          onClick={() => handleSuggestionClick('Where am I overspending?')}
          className="suggestion-pill"
          disabled={isTyping}
        >
          [ Overspending? ]
        </button>
        <button
          type="button"
          onClick={() => handleSuggestionClick('Savings status')}
          className="suggestion-pill"
          disabled={isTyping}
        >
          [ Savings Rate ]
        </button>
        <button
          type="button"
          onClick={() => handleSuggestionClick('Budget status')}
          className="suggestion-pill"
          disabled={isTyping}
        >
          [ Budget Status ]
        </button>
      </div>

      <form className="chat-form" onSubmit={submit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask Nova anything..."
          aria-label="Message Nova"
        />
        <button type="submit" disabled={isTyping || !input.trim()}>Send</button>
      </form>
    </PanelShell>
  )
}

NovaChat.propTypes = {
  onClose: PropTypes.func.isRequired,
}

export default memo(NovaChat)
