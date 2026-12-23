import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Svelte action: use:reveal pada section, data-reveal pada anaknya
export function reveal(node: HTMLElement) {
  if (prefersReducedMotion()) return
  const ctx = gsap.context(() => {
    gsap.from('[data-reveal]', {
      y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out',
      scrollTrigger: { trigger: node, start: 'top 82%', once: true },
    })
  }, node)
  return { destroy: () => ctx.revert() }
}
