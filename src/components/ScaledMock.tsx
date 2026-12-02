import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  /** Design width / height of the mock in CSS px (drawn 1:1, then scaled). */
  width: number
  height: number
  /**
   * Smallest scale before the mock stops shrinking and becomes horizontally
   * pannable (phones). Defaults to "always fit".
   */
  minScale?: number
  /** Initial horizontal scroll position (design px) when panning, e.g. to start on the AI panel. */
  focusX?: number
  className?: string
  children: ReactNode
}

/**
 * Renders a pixel-exact app mock at its design size and scales it to the
 * container width. On narrow screens it stops at `minScale` and pans.
 */
export function ScaledMock({ width, height, minScale = 0, focusX, className = '', children }: Props) {
  const outer = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [available, setAvailable] = useState(width)

  useLayoutEffect(() => {
    const el = outer.current
    if (!el) return
    const update = () => {
      const w = el.clientWidth
      setAvailable(w)
      setScale(Math.min(1, Math.max(minScale, w / width)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width, minScale])

  const pans = width * scale > available + 1

  useLayoutEffect(() => {
    const el = outer.current
    if (!el || !pans || focusX == null) return
    el.scrollLeft = Math.max(0, focusX * scale - (available - 0) / 2)
  }, [pans, focusX, scale, available])

  return (
    <div
      ref={outer}
      className={`mock relative w-full ${pans ? 'mock-pan' : ''} ${className}`}
      style={{ height: height * scale }}
    >
      <div style={{ width: width * scale, height: height * scale }} className="relative">
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ width, height, transform: `scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
