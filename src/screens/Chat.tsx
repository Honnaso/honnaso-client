import { useEffect, useState, type FormEvent } from 'react'
import { LIMITS, type ChatMessage } from '../contract'
import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function Chat() {
  const { socket, connected, self, request, room } = useRoom()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const action = useAction()
  const moderation = useAction()
  const host = room?.participants.some(({ id, isHost }) => id === self?.participantId && isHost)
  useEffect(() => {
    if (!socket || !self?.participantId) return
    const add = (message: ChatMessage) => setMessages((previous) => [...previous.filter((item) => item.id !== message.id).slice(-99), message])
    const hide = ({ messageId }: { messageId: string }) => setMessages((previous) => previous.filter(({ id }) => id !== messageId))
    const clear = () => setMessages([])
    socket.on('chat:message', add)
    socket.on('chat:hidden', hide)
    socket.on('disconnect', clear)
    return () => {
      socket.off('chat:message', add)
      socket.off('chat:hidden', hide)
      socket.off('disconnect', clear)
      clear()
    }
  }, [socket, self?.participantId])

  if (!self) return null
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    if (await action.run(() => request('chat:send', { text: text.trim() }))) setText('')
  }

  return <aside aria-label="채팅">
    <h2>채팅</h2>
    <ul role="log">{messages.map((message) => <li key={message.id}><strong>{message.nickname}</strong> {message.text}{host && <button type="button" disabled={moderation.busy || !connected}
      onClick={() => void moderation.run(() => request('host:command', { type: 'hide_message', messageId: message.id }))}>
      숨기기</button>}</li>)}</ul>
    {moderation.error && <p role="alert">{moderation.error}</p>}
    <form onSubmit={submit}>
      <label htmlFor="chat-text">메시지</label>
      <input id="chat-text" value={text} onChange={(event) => setText(event.target.value)} maxLength={LIMITS.chatMaxLength} disabled={action.busy} />
      <button disabled={!connected || !socket || action.busy || !text.trim()}>보내기</button>
      {action.error && <p role="alert">{action.error}</p>}
    </form>
  </aside>
}
