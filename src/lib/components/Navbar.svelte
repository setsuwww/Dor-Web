<script lang="ts">
    import { Languages } from "@lucide/svelte";
    import { siGithub } from "simple-icons";
    import { locale, t, toggleLang } from "../i18n.svelte";

    let { repo_url }: { repo_url: string } = $props();
    const nav_links = [
        { section_id: "demo", indo_label: "Demo", english_label: "Demo" },
        {
            section_id: "features",
            indo_label: "Fitur",
            english_label: "Features",
        },
        {
            section_id: "security",
            indo_label: "Keamanan",
            english_label: "Security",
        },
    ];
</script>

<header
    class="sticky top-0 z-20 border-b border-charcoal-700 bg-void-pure/30 backdrop-blur-sm"
>
    <nav
        class="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4"
    >
        <div class="flex items-center space-x-2">
            <img
                src="/ico-transparent.png"
                alt="Dor. Branding"
                class="w-7 h-7"
            />
            <a
                href="#top"
                class="text-lg font-bold tracking-tight text-fire-500"
            >
                Dor.
            </a>
        </div>
        <div class="flex gap-3 text-sm text-charcoal-300 sm:gap-8">
            {#each nav_links as link}
                <a href={`#${link.section_id}`} class="hover:text-snow-100">
                    {t(link.indo_label, link.english_label)}
                </a>
            {/each}
        </div>
        <div class="flex items-center gap-2">
            <button
                type="button"
                onclick={toggleLang}
                aria-label={t(
                    "Ganti ke bahasa Inggris",
                    "Switch to Indonesian",
                )}
                class="flex items-center gap-1.5 rounded-md border border-charcoal-700 px-2.5 py-1.5 text-sm hover:border-azure-400"
            >
                <Languages size={16} />
                {locale.lang.toUpperCase()}
            </button>
            <a
                href={repo_url}
                target="_blank"
                rel="noopener"
                aria-label="GitHub"
                class="rounded-md border border-charcoal-700 p-2 hover:border-azure-400"
            >
                <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path d={siGithub.path} />
                </svg>
            </a>
        </div>
    </nav>
</header>
