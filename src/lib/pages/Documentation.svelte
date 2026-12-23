<script lang="ts">
  import { onMount } from 'svelte'
  import gsap from 'gsap'
  import { ScrollTrigger } from 'gsap/ScrollTrigger'
  import {
    BookOpen,
    Terminal,
    ShieldCheck,
    FolderGit2,
    Copy,
    Check,
    ArrowUpRight,
  } from '@lucide/svelte'
  import { prefersReducedMotion } from '../motion'

  gsap.registerPlugin(ScrollTrigger)

  interface Props {
    repo_url?: string
    on_back_home?: () => void
  }

  let {
    repo_url = 'https://github.com/example/dor-cli',
    on_back_home,
  }: Props = $props()

  interface DocSection {
    id: string
    title: string
    badge: string
  }

  interface CommandRow {
    command: string
    summary: string
    example: string
  }

  const sections: DocSection[] = [
    { id: 'quickstart', title: 'Quickstart', badge: '01' },
    { id: 'commands', title: 'Commands & Flags', badge: '02' },
    { id: 'manifest', title: 'Manifest & Config', badge: '03' },
    { id: 'security', title: 'Security & Trust', badge: '04' },
  ]

  const commands: CommandRow[] = [
    {
      command: 'dor scan',
      summary: 'Membaca folder api/ dan menulis index lokal ke .dor/manifest.json.',
      example: 'dor scan --dir ./src/api',
    },
    {
      command: 'dor api::<route>',
      summary: 'Menjalankan request ke endpoint yang sudah terindeks beserta latency asli.',
      example: "dor 'api::/hello-world'",
    },
    {
      command: '--json',
      summary: 'Mengubah output menjadi JSON terstruktur untuk CI, skrip, atau agent.',
      example: 'dor api::/auth/logout --json',
    },
    {
      command: '--dry-run',
      summary: 'Menampilkan payload & target tanpa mengirim mutating request (POST/PUT/DELETE).',
      example: 'dor api::/users --dry-run',
    },
    {
      command: '--allow-remote',
      summary: 'Mengizinkan target base_url di luar localhost / 127.0.0.1.',
      example: 'dor api::/health --allow-remote',
    },
  ]

  const manifest_snippet = `{
  "version": 1,
  "generated_at_utc": "2026-12-23T06:00:00Z",
  "endpoints": [
    {
      "route": "/api/hello-world",
      "method": "POST",
      "allowed_methods": ["POST", "OPTIONS"],
      "request_expect": { "name": "rifqi", "umur": 18 },
      "source": "inferred",
      "file_hash": "sha256:9f86d081..."
    }
  ]
}`

  const checksum_snippet = `# Verifikasi binary Windows (PowerShell)
Get-FileHash .\\dor-win-x64.zip -Algorithm SHA256

# Bandingkan dengan SHA256SUMS.txt dari GitHub Releases`

  let active_section = $state('quickstart')
  let copied_key = $state<string | null>(null)
  let root_element: HTMLElement
  let copy_timer: number | undefined

  async function copySnippet(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      copied_key = key
      clearTimeout(copy_timer)
      copy_timer = window.setTimeout(() => {
        copied_key = null
      }, 1600)
    } catch {
      // Abaikan jika clipboard ditolak browser
    }
  }

  onMount(() => {
    const ctx = prefersReducedMotion()
      ? undefined
      : gsap.context(() => {
          gsap.from('[data-doc-reveal]', {
            y: 18,
            autoAlpha: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          })

          sections.forEach(sec => {
            const el = document.getElementById(sec.id)
            if (!el) return
            ScrollTrigger.create({
              trigger: el,
              start: 'top 35%',
              end: 'bottom 35%',
              onEnter: () => {
                active_section = sec.id
              },
              onEnterBack: () => {
                active_section = sec.id
              },
            })
          })
        }, root_element)

    return () => {
      clearTimeout(copy_timer)
      ctx?.revert()
    }
  })
</script>

<main
  bind:this={root_element}
  class="theme-dark min-h-screen bg-void-pure text-snow-100"
>
  <div class="mx-auto max-w-6xl px-6 py-14 sm:py-20">
    <!-- Top Header -->
    <header data-doc-reveal class="border-b border-charcoal-700 pb-10">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="inline-flex items-center gap-2 rounded-full border border-fire-950 bg-fire-500/10 px-3.5 py-1 text-xs font-medium text-fire-400">
          <BookOpen size={14} />
          <span>Documentation</span>
        </div>

        <div class="flex items-center gap-3 text-sm">
          {#if on_back_home}
            <button
              type="button"
              onclick={on_back_home}
              class="rounded-sm border border-charcoal-700 bg-charcoal-900 px-3.5 py-1.5 text-charcoal-300 transition-colors hover:border-fire-500/60 hover:text-snow-100 cursor-pointer"
            >
              Kembali ke Landing
            </button>
          {/if}
          <a
            href={`${repo_url}/releases/latest`}
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center gap-1.5 rounded-sm bg-fire-500 px-3.5 py-1.5 font-medium text-snow-pure transition-colors hover:bg-fire-600"
          >
            <span>Releases</span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>

      <h1 class="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
        Dokumentasi <span class="text-fire-400">dor.</span>
      </h1>
      <p class="mt-4 max-w-2xl text-base text-charcoal-300 sm:text-lg">
        Referensi ringkas untuk memindai folder API, membaca manifest lokal tanpa database, dan memverifikasi rilis CLI secara aman.
      </p>
    </header>

    <!-- Layout 2 Kolom -->
    <div class="mt-12 grid gap-10 lg:grid-cols-[230px_minmax(0,1fr)]">
      <!-- Sticky Sidebar TOC -->
      <aside class="lg:sticky lg:top-8 lg:self-start">
        <nav aria-label="Daftar isi dokumentasi" class="space-y-1">
          {#each sections as sec (sec.id)}
            <a
              href={`#${sec.id}`}
              onclick={() => {
                active_section = sec.id
              }}
              class={[
                'flex items-center justify-between rounded-sm border px-3.5 py-2.5 text-sm transition-colors',
                active_section === sec.id
                  ? 'border-fire-500/70 bg-fire-500/10 text-fire-400'
                  : 'border-transparent text-charcoal-300 hover:border-charcoal-700 hover:bg-charcoal-900/70 hover:text-snow-100',
              ]}
            >
              <span>{sec.title}</span>
              <span class="font-mono text-xs opacity-70">{sec.badge}</span>
            </a>
          {/each}
        </nav>
      </aside>

      <!-- Content Column -->
      <div class="space-y-16">
        <!-- 01 Quickstart -->
        <section id="quickstart" data-doc-reveal class="scroll-mt-20 space-y-5">
          <div class="flex items-center gap-2.5">
            <Terminal size={20} class="text-fire-400" />
            <h2 class="text-2xl font-bold tracking-tight">Quickstart</h2>
          </div>
          <p class="text-sm leading-relaxed text-charcoal-300">
            Alur kerja <span class="font-mono text-fire-400">dor.</span> sengaja dibuat dua langkah: scan sekali untuk membuat indeks lokal, lalu tembak endpoint dari terminal.
          </p>

          <div class="overflow-hidden rounded-sm border border-charcoal-700 bg-charcoal-900">
            <div class="flex items-center justify-between border-b border-charcoal-700 px-4 py-2.5 text-xs">
              <span class="font-mono text-charcoal-300">bash</span>
              <button
                type="button"
                onclick={() =>
                  copySnippet('quickstart', 'dor scan\ndor api::/hello-world')
                }
                class="inline-flex items-center gap-1.5 rounded-sm border border-charcoal-700 bg-void-950 px-2.5 py-1 font-mono text-charcoal-300 hover:border-fire-500/60 hover:text-snow-100 cursor-pointer"
              >
                {#if copied_key === 'quickstart'}
                  <Check size={13} class="text-emerald-400" />
                  <span>Copied</span>
                {:else}
                  <Copy size={13} />
                  <span>Copy</span>
                {/if}
              </button>
            </div>
            <pre class="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-snow-100"><span class="text-amber-400">$</span> dor scan
<span class="text-fire-400">Dor is Ready, fire-power execute</span>
<span class="text-amber-400">$</span> dor api::/hello-world</pre>
          </div>

          <div class="rounded-sm border border-charcoal-700 bg-charcoal-900/60 p-4 text-sm text-charcoal-300">
            <strong class="text-snow-100">Catatan shell:</strong> Di Zsh atau Bash, karakter <code class="text-fire-400">::</code> kadang sensitif terhadap globbing/history expansion. Gunakan tanda kutip tunggal seperti <code class="text-snow-100">dor 'api::/hello-world'</code> jika mengalami isu di terminal.
          </div>
        </section>

        <!-- 02 Commands & Flags -->
        <section id="commands" data-doc-reveal class="scroll-mt-20 space-y-5">
          <h2 class="text-2xl font-bold tracking-tight">Commands & Flags</h2>
          <div class="overflow-hidden rounded-sm border border-charcoal-700 bg-charcoal-900">
            <div class="divide-y divide-charcoal-700">
              {#each commands as row (row.command)}
                <div class="grid gap-3 p-4 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-start">
                  <code class="font-mono text-sm font-semibold text-fire-400">
                    {row.command}
                  </code>
                  <div class="space-y-2">
                    <p class="text-sm text-charcoal-300">{row.summary}</p>
                    <code class="block overflow-x-auto rounded-sm border border-charcoal-700/80 bg-void-950 px-3 py-1.5 font-mono text-xs text-snow-100">
                      $ {row.example}
                    </code>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </section>

        <!-- 03 Manifest & Config -->
        <section id="manifest" data-doc-reveal class="scroll-mt-20 space-y-5">
          <div class="flex items-center gap-2.5">
            <FolderGit2 size={20} class="text-fire-400" />
            <h2 class="text-2xl font-bold tracking-tight">Manifest & Config</h2>
          </div>
          <p class="text-sm leading-relaxed text-charcoal-300">
            <span class="font-mono text-fire-400">dor.</span> tidak memakai database. Hasil scan disimpan di <code class="text-snow-100">.dor/manifest.json</code> lengkap dengan <code class="text-snow-100">file_hash</code> agar CLI bisa mendeteksi endpoint yang berubah.
          </p>

          <div class="overflow-hidden rounded-sm border border-charcoal-700 bg-charcoal-900">
            <div class="flex items-center justify-between border-b border-charcoal-700 px-4 py-2.5 text-xs">
              <span class="font-mono text-charcoal-300">.dor/manifest.json</span>
              <button
                type="button"
                onclick={() => copySnippet('manifest', manifest_snippet)}
                class="inline-flex items-center gap-1.5 rounded-sm border border-charcoal-700 bg-void-950 px-2.5 py-1 font-mono text-charcoal-300 hover:border-fire-500/60 hover:text-snow-100 cursor-pointer"
              >
                {#if copied_key === 'manifest'}
                  <Check size={13} class="text-emerald-400" />
                  <span>Copied</span>
                {:else}
                  <Copy size={13} />
                  <span>Copy</span>
                {/if}
              </button>
            </div>
            <pre class="overflow-x-auto p-4 font-mono text-xs leading-6 text-snow-100/90">{manifest_snippet}</pre>
          </div>
        </section>

        <!-- 04 Security & Trust -->
        <section id="security" data-doc-reveal class="scroll-mt-20 space-y-5">
          <div class="flex items-center gap-2.5">
            <ShieldCheck size={20} class="text-fire-400" />
            <h2 class="text-2xl font-bold tracking-tight">Security & Trust</h2>
          </div>
          <p class="text-sm leading-relaxed text-charcoal-300">
            Binary Native AOT diproduksi otomatis lewat GitHub Actions tanpa eksekusi kode arbitrer dari folder yang di-scan. Jangan simpan token asli di manifest—pakai referensi environment variable.
          </p>

          <div class="overflow-hidden rounded-sm border border-charcoal-700 bg-charcoal-900">
            <div class="flex items-center justify-between border-b border-charcoal-700 px-4 py-2.5 text-xs">
              <span class="font-mono text-charcoal-300">SHA256 verification</span>
              <button
                type="button"
                onclick={() => copySnippet('checksum', checksum_snippet)}
                class="inline-flex items-center gap-1.5 rounded-sm border border-charcoal-700 bg-void-950 px-2.5 py-1 font-mono text-charcoal-300 hover:border-fire-500/60 hover:text-snow-100 cursor-pointer"
              >
                {#if copied_key === 'checksum'}
                  <Check size={13} class="text-emerald-400" />
                  <span>Copied</span>
                {:else}
                  <Copy size={13} />
                  <span>Copy</span>
                {/if}
              </button>
            </div>
            <pre class="overflow-x-auto p-4 font-mono text-xs leading-6 text-snow-100/90">{checksum_snippet}</pre>
          </div>

          <div class="rounded-sm border border-fire-950 bg-fire-500/5 p-4 text-sm text-charcoal-300">
            <strong class="text-fire-400">Windows SmartScreen:</strong> Rilis awal yang belum memakai sertifikat code signing bisa memicu peringatan. Verifikasi hash SHA-256 terlebih dahulu atau instal lewat package manager / build langsung dari source.
          </div>
        </section>
      </div>
    </div>
  </div>
</main>
