import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'La carta' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
