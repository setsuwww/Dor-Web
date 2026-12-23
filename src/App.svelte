<script lang="ts">
    const site = {
        name: 'Dor.',
        title: 'Dor. — Test endpoints. Skip the setup.',
        description: 'Test endpoints. Skip the setup.',
        url: 'https://dorv1.vercel.app',
        image: 'https://dorv1.vercel.app/og-cover.png'
    };

    import { onMount } from "svelte";
    import Documentation from "./lib/pages/Documentation.svelte";
    import Navbar from "./lib/components/Navbar.svelte";
    import HeroSection from "./lib/components/HeroSection.svelte";
    import TerminalDemo from "./lib/components/TerminalDemo.svelte";
    import FeaturesGrid from "./lib/components/FeaturesGrid.svelte";
    import SecurityStrip from "./lib/components/SecurityStrip.svelte";
    import FooterSection from "./lib/components/FooterSection.svelte";

    const repo_url = "https://github.com/setsuwww/DOR-Api-Tester";

    let pathname = $state(
        typeof window !== "undefined" ? window.location.pathname : "/",
    );

    function navigate(target: string) {
        if (target === pathname) return;
        window.history.pushState({}, "", target);
        pathname = target;
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    onMount(() => {
        const handlePopState = () => {
            pathname = window.location.pathname;
        };
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    });
</script>

<svelte:head>
  <title>{site.title}</title>
  <meta name="description" content={site.description} />

  <meta property="og:title" content={site.title} />
  <meta property="og:description" content={site.description} />
  <meta property="og:url" content={site.url} />
  <meta property="og:image" content={site.image} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={site.title} />
  <meta name="twitter:description" content={site.description} />
  <meta name="twitter:image" content={site.image} />
</svelte:head>

{#if pathname.startsWith("/documentation")}
    <Documentation {repo_url} on_back_home={() => navigate("/")} />
{:else}
    <div class="theme-dark min-h-screen bg-void-pure text-snow-100 antialiased">
        <Navbar {repo_url} />
        <main class="mx-auto max-w-5xl px-5">
            <HeroSection {repo_url} />
            <TerminalDemo />
            <FeaturesGrid />
            <SecurityStrip {repo_url} />
        </main>
        <FooterSection {repo_url} />
    </div>
{/if}
