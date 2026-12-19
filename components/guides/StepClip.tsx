'use client'

import { useEffect, useRef } from 'react'
import styles from '@/app/guides/guides.module.css'

// Short muted loop above a prompt. The video only loads when it scrolls near the screen,
// and it stays on the poster for people who prefer reduced motion.
export default function StepClip({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            if (!v.src) {
              v.src = src
              v.load()
            }
            v.play().catch(() => {})
          } else if (v.src) {
            v.pause()
          }
        }
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  return (
    <video
      ref={ref}
      className={styles.clip}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      width={720}
      height={450}
    />
  )
}
