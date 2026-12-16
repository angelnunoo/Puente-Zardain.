'use client'

import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { chatApi, WS_URL } from '../lib/api'
import { readSession } from '../lib/session'
import type { OrderStatus } from '../lib/types'
import { Loading } from './States'

type Message = { id?: string; sender: string; content: string }

export default function OrderChat({ orderId, onStatus }: { orderId: string; onStatus: (status: OrderStatus) => void }) {
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [replies, setReplies] = useState<string[]>([])
  const [text, setText] = useState('')
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')
  const socket = useRef<Socket | null>(null)
  const list = useRef<HTMLUListElement>(null)
  const statusRef = useRef(onStatus)
  statusRef.current = onStatus

  useEffect(() => {
    let alive = true
    const s = io(WS_URL, { auth: (cb) => cb({ token: readSession()?.token }), reconnectionAttempts: 5 })
    socket.current = s
    s.on('connect', () => {
      setConnected(true)
      s.emit('joinRoom', { orderId })
    })
    s.on('disconnect', () => setConnected(false))
    s.on('connect_error', () => setConnected(false))
    s.on('newMessage', (m: Message) => setMessages((prev) => [...(prev ?? []), m]))
    s.on('orderStatusUpdated', (p: { orderId: string; newStatus: OrderStatus }) => {
      if (p.orderId === orderId) statusRef.current(p.newStatus)
    })
    chatApi
      .history(orderId)
      .then((h) => alive && setMessages(Array.isArray(h) ? h : []))
      .catch((e: Error) => {
        if (!alive) return
        setMessages([])
        setError(e.message)
      })
    chatApi
      .quickReplies()
      .then((r) => alive && Array.isArray(r) && setReplies(r))
      .catch(() => {})
    return () => {
      alive = false
      s.disconnect()
    }
  }, [orderId])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [messages])

  const send = (content: string) => {
    if (!content.trim() || !connected) return
    socket.current?.emit('sendMessage', { orderId, sender: 'Cliente', content: content.trim() })
    setText('')
  }

  return (
    <div className="rise mt-4 space-y-3 border-t border-line pt-4">
      <p className="text-sm font-bold text-muted">{connected ? 'Chat conectado' : 'Sin conexión con el chat'}</p>
      {error && <p className="alert-error">{error}</p>}
      {!messages ? (
        <Loading />
      ) : (
        <ul ref={list} className="max-h-56 space-y-2 overflow-y-auto" aria-live="polite">
          {!messages.length && <li className="text-sm text-muted">Aún no hay mensajes.</li>}
          {messages.map((m, i) => (
            <li key={m.id ?? i} className={`max-w-[85%] break-words rounded-2xl px-3 py-2 text-sm ${m.sender === 'Cliente' ? 'ml-auto bg-amber/30' : 'bg-creamdeep'}`}>
              <span className="block text-xs font-bold">{m.sender}</span>
              {m.content}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        {replies.map((r) => (
          <button key={r} type="button" className="btn btn-soft" disabled={!connected} onClick={() => send(r)}>{r}</button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
      >
        <input className="input" aria-label="Mensaje" maxLength={500} placeholder="Escribe un mensaje…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-brick" disabled={!connected || !text.trim()}>Enviar</button>
      </form>
    </div>
  )
}
