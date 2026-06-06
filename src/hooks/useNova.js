import { useCallback, useEffect, useRef, useState } from 'react'

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'nova',
  text: 'Systems online. Ask me about spending, savings, or your monthly budget.',
}

/**
 * Manages Nova chat messages and delayed responses without unmounted updates.
 * @returns {object}
 */
export function useNova() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE])
  const [isTyping, setIsTyping] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const sendMessage = useCallback((text) => {
    const cleanText = text.trim()
    if (!cleanText || isTyping) return
    setMessages((current) => [...current, {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleanText,
    }])
    setIsTyping(true)
    timerRef.current = setTimeout(() => {
      const lower = cleanText.toLowerCase()
      let reply = 'Analysis complete. Capital allocations and transaction logs remain within nominal thresholds.'
      if (lower.includes('spend') || lower.includes('food') || lower.includes('overspend')) {
        reply = 'Analysis complete. Food services account for the primary variance, standing at 23% above baseline. Restricting discretionary allocation to Rs. 500 per week will stabilize the target.'
      } else if (lower.includes('saving') || lower.includes('goal')) {
        reply = 'Analysis complete. Savings yield is 20.5%. Transferring an additional Rs. 150 during this cycle will secure the reserve fund ahead of schedule.'
      } else if (lower.includes('budget') || lower.includes('utilization')) {
        reply = 'Analysis complete. Budget utilization has reached 78% with 8 days remaining. Limit non-essential transactions to under Rs. 700 to ensure threshold integrity.'
      } else if (lower.includes('status') || lower.includes('hello') || lower.includes('hi') || lower.includes('system')) {
        reply = 'Noted. Financial monitoring arrays are fully online. Command console ready for queries.'
      }
      setMessages((current) => [...current, {
        id: `nova-${Date.now()}`,
        sender: 'nova',
        text: reply,
      }])
      setIsTyping(false)
    }, 650)
  }, [isTyping])

  return { messages, isTyping, sendMessage }
}
