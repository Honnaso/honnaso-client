import { useEffect, useRef, useState, type FormEvent } from 'react'
import { castImage } from '../content/cast'
import { LIMITS, type ChatMessage } from '../contract'
import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function Chat({ visible = true }: { visible?: boolean }) {
  const { socket, connected, self, request, room } = useRoom()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const log = useRef<HTMLUListElement>(null)
  const follow = useRef(true)
  useEffect(() => {
    if (visible && follow.current && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, visible])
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

  if (!self) return <aside className="show-chat"><h2>방청석</h2><p>방에 입장하면 채팅할 수 있어요.</p></aside>
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim() || action.busy) return
    follow.current = true
    if (await action.run(() => request('chat:send', { text: text.trim() }))) setText('')
  }

  return <aside className="show-chat" aria-label="채팅">
    <header><h2>방청석</h2><span>{room?.participants.filter((person) => person.connected && !person.isHost && !person.isExample).length ?? 0} / {LIMITS.maxParticipants}</span></header>
    <ul role="log" aria-label="방청석 메시지" ref={log} onScroll={({ currentTarget: node }) => {
      follow.current = node.scrollHeight - node.scrollTop - node.clientHeight < 40
    }}>
      {!messages.length && <li className="chat-empty">첫 인사를 남겨 보세요.</li>}
      {messages.map((message) => <li key={message.id} data-mine={message.senderId === self.participantId || undefined}>
      <img src={castImage(room?.participants.find(({ id }) => id === message.senderId)?.character)} alt="" />
      <div><strong>{message.nickname}</strong><p>{message.text}</p></div>{host && <button type="button" disabled={moderation.busy || !connected}
      onClick={() => void moderation.run(() => request('host:command', { type: 'hide_message', messageId: message.id }))}>
      숨기기</button>}</li>)}</ul>
    {moderation.error && <p role="alert">{moderation.error}</p>}
    <form onSubmit={submit}>
      <label className="sr-only" htmlFor="chat-text">메시지</label>
      <input id="chat-text" placeholder="한마디 남기기" value={text} onChange={(event) => setText(event.target.value)} maxLength={LIMITS.chatMaxLength} disabled={action.busy} />
      <button disabled={!connected || !socket || action.busy || !text.trim()}>보내기</button>
      {action.error && <p role="alert">{action.error}</p>}
    </form>
  </aside>
}
