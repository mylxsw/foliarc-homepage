import { useEffect, useRef, useState, type ReactNode } from 'react'

/** The static markup stays visible. Enhance only sections below the fold. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || el.getBoundingClientRect().top < innerHeight || !('IntersectionObserver' in window)
        || matchMedia('(prefers-reduced-motion: reduce)').matches
        || new URLSearchParams(location.search).has('still')) return

    setPending(true)
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setPending(false)
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${pending ? '' : 'is-in'} ${className}`}>
      {children}
    </div>
  )
}
