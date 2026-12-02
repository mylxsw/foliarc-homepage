import { useEffect, useRef, useState, type ReactNode } from 'react'

const still = typeof location !== 'undefined' && new URLSearchParams(location.search).has('still')

/** Fades a block in the first time it scrolls into view. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(still)
  useEffect(() => {
    const el = ref.current
    if (!el || shown) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])
  return (
    <div ref={ref} className={`reveal ${shown ? 'is-in' : ''} ${className}`}>
      {children}
    </div>
  )
}
