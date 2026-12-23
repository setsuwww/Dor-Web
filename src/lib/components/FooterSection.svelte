<script lang="ts">
  import { Coffee } from '@lucide/svelte'
  import { reveal } from '../motion'

  let { repo_url }: { repo_url: string } = $props()
  const support_url = 'https://buymeacoffee.com/setsumsci'
</script>

<footer use:reveal class="border-t border-charcoal-700">
  <div class="mx-auto flex max-w-5xl flex-col gap-5 px-5 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
    <div class="flex gap-6 text-charcoal-300">
      <a data-reveal href={`${repo_url}/releases`} class="hover:text-snow-100">GitHub Releases</a>
      <a data-reveal href={`${repo_url}/blob/main/LICENSE`} class="hover:text-snow-100">License</a>
    </div>
    <a href={support_url} target="_blank" rel="noopener" class="flex w-fit items-center gap-2 rounded-md bg-azure-500 px-4 py-2 font-semibold text-void-pure hover:bg-azure-400">
      <Coffee size={16} /> Buy Me a Coffee
    </a>
  </div>
</footer>
