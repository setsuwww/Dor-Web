<script lang="ts">
  import { FileJson, ScanSearch, ShieldCheck, Zap } from '@lucide/svelte'
  import { reveal } from '../motion'
    import { t } from '../i18n.svelte';

  const feature_list = [
    {
      feature_icon: ScanSearch,
      feature_title: 'Zero-config scan',
      feature_body_id: 'Jalankan dor scan di folder proyek. Endpoint ditemukan tanpa file konfigurasi.',
      feature_body_en: 'Run a `dor scan` in the project folder. Endpoints were discovered without a configuration file.',
    },
    {
      feature_icon: FileJson,
      feature_title: 'Zero database',
      feature_body_id: 'Hasil scan disimpan di .dor/manifest.json yang bisa Anda baca, diff, dan commit.',
      feature_body_en: 'Scan results are stored in .dor/manifest.json, which you can read, diff, and commit.',
    },
    {
      feature_icon: Zap,
      feature_title: 'AOT Native Speed',
      feature_body_id: 'Dikompilasi ke binary native, jadi start cepat tanpa pemanasan JIT.',
      feature_body_en: 'Compiled into a native binary, allowing for fast startup without JIT warm-up.',
    },
    {
      feature_icon: ShieldCheck,
      feature_title: 'Open source and Secure',
      feature_body_id: 'Kode terbuka. Pakai --dry-run untuk melihat aksi sebelum request dikirim.',
      feature_body_en: 'Open code. Use --dry-run to see the action before the request is sent.',
    },
  ]
</script>

<section id="features" use:reveal class="scroll-mt-20 py-20 bg-radial from-fire-500/10 to-fire-950/0">
  <h2 data-reveal class="text-3xl font-bold tracking-tight">{t('Ringan Sejak awal', 'Lightweight by Default')}</h2>
  <ul class="mt-8 grid gap-4 sm:grid-cols-2">
    {#each feature_list as feature}
      <li
        data-reveal
        class="rounded-sm border border-charcoal-700 bg-charcoal-900/40 backdrop-blur-sm p-6 transition-colors hover:border-fire-500/60"
      >
        <feature.feature_icon size={22} class="text-fire-400" />
        <h3 class="mt-4 text-lg font-semibold">{feature.feature_title}</h3>
        <p class="mt-2 text-charcoal-300">{t(feature.feature_body_id, feature.feature_body_en)}</p>
      </li>
    {/each}
  </ul>
</section>
