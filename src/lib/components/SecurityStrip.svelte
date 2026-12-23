<script lang="ts">
    import { t } from '../i18n.svelte';
  import { reveal } from '../motion'

  let { repo_url }: { repo_url: string } = $props()
  const verify_commands = [
    { os_name: 'Linux', command_text: 'sha256sum -c SHA256SUMS.txt --ignore-missing' },
    { os_name: 'macOS', command_text: 'shasum -a 256 -c SHA256SUMS.txt --ignore-missing' },
    { os_name: 'Windows (PowerShell)', command_text: 'Get-FileHash .\\<nama-file> -Algorithm SHA256' },
  ]
</script>

<section id="security" use:reveal class="scroll-mt-20 border-t border-charcoal-700 py-16">
  <h2 data-reveal class="text-3xl font-bold tracking-tight">Periksa sebelum percaya.</h2>
  <p data-reveal class="mt-4 max-w-2xl text-charcoal-300">
    {t("Rilis dibangun otomatis lewat", "Releases are built automatically via")} <a href={`${repo_url}/actions`} class="text-azure-400 underline">GitHub Actions</a>,
    {t("dan setiap rilis menyertakan SHA256SUMS.txt untuk verifikasi unduhan.", "and each release includes an SHA256SUMS.txt file for download verification.")}
  </p>
  <dl class="mt-8 space-y-4">
    {#each verify_commands as verify}
      <div data-reveal>
        <dt class="text-sm text-charcoal-300">{verify.os_name}</dt>
        <dd class="mt-1 overflow-x-auto whitespace-nowrap rounded-md bg-charcoal-900 p-3 font-mono text-sm">{verify.command_text}</dd>
      </div>
    {/each}
  </dl>
  <p data-reveal class="mt-8 max-w-2xl rounded-lg border border-charcoal-700 p-5 text-charcoal-300">
    <strong class="text-snow-100">{t('Binary belum ditandatangani', 'Our binaries are not yet signed.')}</strong>
    {t("Windows SmartScreen atau macOS Gatekeeper bisa menampilkan peringatan. Cocokkan checksum dengan rilis resmi sebelum memilih untuk menjalankannya. Checksum memastikan file sama dengan yang dirilis, tetapi bukan pengganti code signing.", "Windows SmartScreen or macOS Gatekeeper may display a warning. Verify the checksum against the official release before choosing to run the file. While a checksum confirms that the file matches the official release, it is not a substitute for code signing.")}
  </p>
</section>
