<script lang="ts">
  import { onMount } from 'svelte'
  import gsap from 'gsap'
  import { Check, Copy, Terminal } from '@lucide/svelte'
  import { prefersReducedMotion } from '../motion'
  import { t } from '../i18n.svelte' // sesuaikan path helper kamu

  let { repo_url }: { repo_url: string } = $props()

  // Ganti ID paket sesuai yang benar-benar dipublikasikan
  let install_tabs = $derived([
    { tab_id: 'winget', tab_label: 'WinGet', install_command: 'winget install dor' },
    { tab_id: 'scoop', tab_label: 'Scoop', install_command: 'scoop install dor' },
    { tab_id: 'dotnet', tab_label: '.NET Tool', install_command: 'dotnet tool install --global dor.cli' },
    { tab_id: 'release', tab_label: 'GitHub Release', install_command: `${repo_url}/releases/latest` },
  ])

  let active_tab = $state('winget')
  let copy_state = $state<'idle' | 'copied' | 'error'>('idle')
  let active_command = $derived(install_tabs.find(tab => tab.tab_id === active_tab)!.install_command)

  let copy_message = $derived.by(() => {
    if (copy_state === 'copied') return t('Tersalin', 'Copied')
    if (copy_state === 'error') {
      return t('Gagal menyalin, pilih teksnya secara manual.', 'Copy failed, select the text manually.')
    }
    return ''
  })

  let root_element: HTMLElement
  let canvas_element: HTMLCanvasElement
  let reset_timer: number | undefined

  // Signal / Tangerine Orange (#FF6B1A)
  const ascii_hover = { r: 255, g: 107, b: 26 }

  function selectTab(tab_id: string) {
    active_tab = tab_id
    copy_state = 'idle'
  }

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(active_command)
      copy_state = 'copied'
    } catch {
      copy_state = 'error'
    }
    clearTimeout(reset_timer)
    reset_timer = window.setTimeout(() => {
      copy_state = 'idle'
    }, 2000)
  }

  onMount(() => {
    const reduced_motion = prefersReducedMotion()

    const ctx_gsap = reduced_motion
      ? undefined
      : gsap.context(() => {
          gsap.from('[data-hero]', {
            y: 28,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
          })
        }, root_element)

    // --- ASCII Ghost Wordmark Canvas ---
    const canvas_ctx = canvas_element?.getContext('2d')
    const mask_canvas = document.createElement('canvas')
    const mask_ctx = mask_canvas.getContext('2d', { willReadFrequently: true })

    const config = {
      glyphs: ' .:-=+*#%@',
      cell_w: 10,
      cell_h: 12,
      hover_radius: 170,
      ghost_reveal_radius: 240,
      ghost_ambient_alpha: 0.25,
      glow_rise: 0.26,
      glow_decay: 0.042,
      speed: 0.0011,
      max_dpr: 1.5,
      wordmark: 'DOR.',
    }

    let width = 1
    let height = 1
    let cols = 0
    let rows = 0
    let glow_grid = new Float32Array(0)
    let mask_grid = new Float32Array(0)
    let pointer_x = -9999
    let pointer_y = -9999
    let pointer_active = false
    let raf_id = 0
    let is_visible = true
    let disposed = false

    const fitWordmarkFontSize = (ctx: CanvasRenderingContext2D, target_width: number, max_height: number) => {
      let low = 48
      let high = Math.max(120, Math.min(target_width * 0.5, max_height * 1.35))
      const font_stack = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif'

      for (let i = 0; i < 14; i++) {
        const mid = (low + high) * 0.5
        ctx.font = `900 ${mid}px ${font_stack}`
        const metrics = ctx.measureText(config.wordmark)
        const box_height =
          (metrics.actualBoundingBoxAscent || mid * 0.72) +
          (metrics.actualBoundingBoxDescent || mid * 0.2)

        if (metrics.width <= target_width && box_height <= max_height) {
          low = mid
        } else {
          high = mid
        }
      }

      return { size: low, font_stack }
    }

    const rebuildGhostMask = () => {
      if (!mask_ctx) return
      mask_canvas.width = Math.max(1, Math.floor(width))
      mask_canvas.height = Math.max(1, Math.floor(height))
      mask_ctx.clearRect(0, 0, mask_canvas.width, mask_canvas.height)

      const side_pad = Math.max(8, width * 0.015)
      const usable_width = Math.max(80, width - side_pad * 2)
      const max_word_height = Math.max(96, height * 0.62)

      const { size: font_size, font_stack } = fitWordmarkFontSize(mask_ctx, usable_width, max_word_height)
      mask_ctx.font = `900 ${font_size}px ${font_stack}`
      mask_ctx.textAlign = 'left'
      mask_ctx.textBaseline = 'alphabetic'
      mask_ctx.fillStyle = '#ffffff'

      const metrics = mask_ctx.measureText(config.wordmark)
      const descent = metrics.actualBoundingBoxDescent || font_size * 0.16
      const text_x = side_pad
      const text_y = height - Math.max(10, descent * 0.65)
      mask_ctx.fillText(config.wordmark, text_x, text_y)

      const pixels = mask_ctx.getImageData(0, 0, mask_canvas.width, mask_canvas.height).data
      mask_grid = new Float32Array(cols * rows)

      for (let r = 0; r < rows; r++) {
        const py = Math.min(mask_canvas.height - 1, Math.floor(r * config.cell_h + config.cell_h * 0.5))
        for (let c = 0; c < cols; c++) {
          const px = Math.min(mask_canvas.width - 1, Math.floor(c * config.cell_w + config.cell_w * 0.5))
          const alpha = pixels[(py * mask_canvas.width + px) * 4 + 3] / 255
          mask_grid[r * cols + c] = alpha
        }
      }
    }

    const resizeCanvas = () => {
      if (!canvas_element || !canvas_ctx || !root_element) return
      const rect = root_element.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)

      const dpr = Math.min(window.devicePixelRatio || 1, config.max_dpr)
      canvas_element.width = Math.floor(width * dpr)
      canvas_element.height = Math.floor(height * dpr)
      canvas_ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.ceil(width / config.cell_w) + 1
      rows = Math.ceil(height / config.cell_h) + 1
      glow_grid = new Float32Array(cols * rows)
      rebuildGhostMask()
    }

    const renderAsciiFrame = (now_ms: number) => {
      if (disposed || !canvas_ctx) return

      canvas_ctx.clearRect(0, 0, width, height)
      canvas_ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
      canvas_ctx.textBaseline = 'top'

      const t = now_ms * config.speed
      const hover_r2 = config.hover_radius * config.hover_radius
      const ghost_r2 = config.ghost_reveal_radius * config.ghost_reveal_radius
      const ramp_len = config.glyphs.length

      for (let r = 0; r < rows; r++) {
        const y = r * config.cell_h
        const y_norm = y / height

        for (let c = 0; c < cols; c++) {
          const x = c * config.cell_w
          const idx = r * cols + c
          const ghost_mask = mask_grid[idx] || 0

          const wave =
            Math.sin(x * 0.014 + t * 1.4 + y_norm * 2.4) * 0.5 +
            Math.cos(x * 0.024 - t * 0.9 + y_norm * 3.8) * 0.5
          const wave_norm = Math.max(0, Math.min(1, wave * 0.5 + 0.5))

          let target_glow = 0
          if (pointer_active) {
            const dx = x - pointer_x
            const dy = y - pointer_y
            const d2 = dx * dx + dy * dy

            if (d2 < hover_r2) {
              const falloff = 1 - Math.sqrt(d2) / config.hover_radius
              target_glow = Math.max(target_glow, falloff * falloff * 0.5)
            }

            if (ghost_mask > 0.12 && d2 < ghost_r2) {
              const ghost_falloff = 1 - Math.sqrt(d2) / config.ghost_reveal_radius
              target_glow = Math.max(target_glow, ghost_mask * ghost_falloff * 1.25)
            }
          }

          const cur_glow = glow_grid[idx]
          glow_grid[idx] =
            target_glow > cur_glow
              ? cur_glow + (target_glow - cur_glow) * config.glow_rise
              : Math.max(0, cur_glow - config.glow_decay)

          const glow = glow_grid[idx]
          const density = Math.min(1, wave_norm * 0.55 + ghost_mask * 0.45 + glow * 0.45)
          const glyph = config.glyphs[Math.min(ramp_len - 1, Math.floor(density * ramp_len))]
          if (glyph === ' ') continue

          if (glow > 0.02) {
            const alpha = Math.min(0.95, glow * 0.95)
            const r_col = Math.min(255, Math.round(ascii_hover.r + 24 * glow))
            const g_col = Math.min(255, Math.round(ascii_hover.g + 33 * glow))
            const b_col = Math.min(255, Math.round(ascii_hover.b + 40 * glow))
            canvas_ctx.fillStyle = `rgba(${r_col}, ${g_col}, ${b_col}, ${alpha.toFixed(3)})`
          } else if (ghost_mask > 0.18) {
            const ghost_alpha = config.ghost_ambient_alpha * ghost_mask * (0.65 + 0.35 * wave_norm)
            canvas_ctx.fillStyle = `rgba(255, 140, 66, ${ghost_alpha.toFixed(3)})`
          } else {
            const base_alpha = 0.045 + wave_norm * 0.075
            canvas_ctx.fillStyle = `rgba(148, 163, 184, ${base_alpha.toFixed(3)})`
          }

          canvas_ctx.fillText(glyph, x, y)
        }
      }

      if (is_visible && !reduced_motion) {
        raf_id = requestAnimationFrame(renderAsciiFrame)
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = root_element.getBoundingClientRect()
      pointer_x = e.clientX - rect.left
      pointer_y = e.clientY - rect.top
      pointer_active = true
    }

    const handlePointerLeave = () => {
      pointer_active = false
    }

    const handleVisibilityChange = () => {
      is_visible = !document.hidden
      if (is_visible && !reduced_motion && !disposed) {
        cancelAnimationFrame(raf_id)
        raf_id = requestAnimationFrame(renderAsciiFrame)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        is_visible = entries[0]?.isIntersecting ?? true
        if (is_visible && !reduced_motion && !disposed) {
          cancelAnimationFrame(raf_id)
          raf_id = requestAnimationFrame(renderAsciiFrame)
        }
      },
      { threshold: 0.05 },
    )

    resizeCanvas()
    renderAsciiFrame(performance.now())

    if (!reduced_motion) {
      raf_id = requestAnimationFrame(renderAsciiFrame)
    }

    root_element.addEventListener('pointermove', handlePointerMove, { passive: true })
    root_element.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('resize', resizeCanvas, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)
    observer.observe(root_element)

    return () => {
      disposed = true
      cancelAnimationFrame(raf_id)
      clearTimeout(reset_timer)
      observer.disconnect()
      root_element.removeEventListener('pointermove', handlePointerMove)
      root_element.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('resize', resizeCanvas)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      ctx_gsap?.revert()
    }
  })
</script>

<section
  bind:this={root_element}
  class="relative overflow-hidden bg-void-pure py-20 sm:py-28"
>
  <canvas
    bind:this={canvas_element}
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 z-0 h-full w-full select-none"
  ></canvas>

  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-0 top-0 z-[1] h-20 bg-gradient-to-b from-void-pure to-transparent"
  ></div>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16 bg-gradient-to-t from-void-pure/75 to-transparent"
  ></div>

  <div class="relative z-10 mx-auto max-w-5xl px-6">
    <div
      data-hero
      class="inline-flex items-center gap-2 rounded-full border border-charcoal-700/90 bg-charcoal-900/75 px-3.5 py-1 text-xs font-medium text-charcoal-300 backdrop-blur-sm"
    >
      <span class="h-1.5 w-1.5 rounded-full bg-fire-400"></span>
      <span>{t('C# Native AOT · Tanpa Database', 'C# Native AOT · Zero Databases')}</span>
    </div>

    <h1
      data-hero
      class="mt-6 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-snow-100 sm:text-6xl"
    >
      Zero setup, zero effort — minimal
      <span class="bg-clip-text text-transparent bg-linear-to-r from-fire-500 to-yellow-400">API Tester</span>
    </h1>

    <p
      data-hero
      class="mt-6 max-w-xl text-lg text-charcoal-300"
    >
      {t(
        'dor. memindai endpoint di proyek Anda lalu langsung mengetesnya. Tanpa config, tanpa effort, tanpa database.',
        'dor. scans endpoints in your project and tests them right away. No config, no effort, no database.',
      )}
    </p>

    <div
      data-hero
      class="mt-10 max-w-2xl overflow-hidden border border-charcoal-700 bg-charcoal-900/90 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-md"
    >
      <div
        role="tablist"
        aria-label={t('Metode instalasi dor.', 'dor. installation methods')}
        class="flex overflow-x-auto border-b border-charcoal-700 bg-void-950/60"
      >
        {#each install_tabs as tab (tab.tab_id)}
          <button
            type="button"
            role="tab"
            aria-selected={active_tab === tab.tab_id}
            aria-pressed={active_tab === tab.tab_id}
            class={[
              'whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer',
              active_tab === tab.tab_id
                ? 'border-fire-500 bg-charcoal-900/70 text-snow-100'
                : 'border-transparent text-charcoal-300 hover:text-snow-100',
            ]}
            onclick={() => selectTab(tab.tab_id)}
          >
            {tab.tab_label}
          </button>
        {/each}
      </div>

      <div class="flex items-center gap-3 p-4">
        <Terminal size={16} class="shrink-0 text-fire-400" />
        <code class="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm text-snow-100">
          {active_command}
        </code>
        <button
          type="button"
          aria-label={t('Salin perintah', 'Copy command')}
          class="inline-flex shrink-0 items-center gap-1.5 border border-charcoal-700 bg-void-950/70 px-3 py-1.5 text-xs font-medium text-fire-400 transition-colors hover:border-fire-500/60 hover:bg-charcoal-800 cursor-pointer"
          onclick={copyCommand}
        >
          {#if copy_state === 'copied'}
            <Check size={16} />
            <span>{t('Tersalin', 'Copied')}</span>
          {:else}
            <Copy size={16} />
            <span>{t('Salin', 'Copy')}</span>
          {/if}
        </button>
      </div>
    </div>

    <p aria-live="polite" class="mt-2 h-5 text-sm text-charcoal-300">{copy_message}</p>
  </div>
</section>
