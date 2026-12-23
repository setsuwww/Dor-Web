<script lang="ts">
    import { onMount, tick } from "svelte";
    import gsap from "gsap";
    import { ScrollTrigger } from "gsap/ScrollTrigger";
    import { RotateCcw } from "@lucide/svelte";
    import { prefersReducedMotion } from "../motion";
      import { t } from '../i18n.svelte'

    gsap.registerPlugin(ScrollTrigger);

    interface EndpointPreset {
        id: string;
        route: string;
        request_expect: Record<string, string | number | boolean>;
        response: Record<string, string>;
        latency_ms: number;
    }

    const presets: EndpointPreset[] = [
        {
            id: "hello",
            route: "api::/hello-world",
            request_expect: { name: "rifqi", is_test: true },
            response: { status: "SUCCEED", message: "Hello World!" },
            latency_ms: 112,
        },
        {
            id: "logout",
            route: "api::/auth/logout",
            request_expect: { name: "John Doe", age: 16 },
            response: { status: "SUCCEED", message: "Nice verification!" },
            latency_ms: 146,
        },
    ];

    let selected_id = $state("logout");
    let is_json = $state(false);
    let root_element: HTMLElement;
    let ctx: gsap.Context | undefined;
    let copy_timer: number | undefined;

    let active_preset = $derived(
        presets.find((p) => p.id === selected_id) ?? presets[0],
    );

    let active_command = $derived(
        `dor ${active_preset.route}${is_json ? " --json" : ""}`,
    );

    type TerminalLine =
        | { kind: "cmd"; text: string }
        | { kind: "success"; text: string }
        | { kind: "ready"; text: string }
        | { kind: "blank" }
        | { kind: "label"; text: string }
        | { kind: "json"; text: string }
        | { kind: "latency"; value: number };

    let terminal_lines = $derived.by<TerminalLine[]>(() => {
        if (is_json) {
            const json_payload = JSON.stringify(
                {
                    route: active_preset.route,
                    request: active_preset.request_expect,
                    response: active_preset.response,
                    latency_ms: active_preset.latency_ms,
                },
                null,
                2,
            ).split("\n");

            return [
                { kind: "cmd", text: "npm install dor" },
                { kind: "success", text: "succeed!" },
                { kind: "blank" },
                { kind: "cmd", text: "dor scan" },
                { kind: "ready", text: "Dor is Ready, fire-power execute" },
                { kind: "blank" },
                { kind: "cmd", text: active_command },
                ...json_payload.map((text) => ({
                    kind: "json" as const,
                    text,
                })),
            ];
        }

        const req_lines = JSON.stringify(
            active_preset.request_expect,
            null,
            3,
        ).split("\n");
        const res_lines = JSON.stringify(active_preset.response, null, 3).split(
            "\n",
        );

        return [
            { kind: "cmd", text: "npm install dor" },
            { kind: "success", text: "succeed!" },
            { kind: "blank" },
            { kind: "cmd", text: "dor scan" },
            { kind: "ready", text: "Dor is Ready, fire-power execute" },
            { kind: "blank" },
            { kind: "cmd", text: active_command },
            { kind: "blank" },
            { kind: "label", text: "Request:" },
            ...req_lines.map((text) => ({ kind: "json" as const, text })),
            { kind: "blank" },
            { kind: "label", text: "Response:" },
            ...res_lines.map((text) => ({ kind: "json" as const, text })),
            { kind: "blank" },
            { kind: "latency", value: active_preset.latency_ms },
        ];
    });

    function playDemo(use_scroll = false) {
        ctx?.revert();
        if (prefersReducedMotion()) return;
        ctx = gsap.context(() => {
            const timeline = gsap.timeline({
                scrollTrigger: use_scroll
                    ? { trigger: root_element, start: "top 72%", once: true }
                    : undefined,
            });
            gsap.utils.toArray<HTMLElement>("[data-line]").forEach((line) => {
                if (line.dataset.command === "true") {
                    const char_count = Math.max(1, line.textContent!.length);
                    timeline.fromTo(
                        line,
                        { autoAlpha: 0, clipPath: "inset(0 100% 0 0)" },
                        {
                            autoAlpha: 1,
                            clipPath: "inset(0 0% 0 0)",
                            duration: char_count * 0.038,
                            ease: `steps(${char_count})`,
                        },
                        "+=0.22",
                    );
                } else {
                    timeline.from(
                        line,
                        { autoAlpha: 0, y: 3, duration: 0.14 },
                        "+=0.04",
                    );
                }
            });
        }, root_element);
    }

    async function selectPreset(id: string) {
        if (selected_id === id) {
            playDemo();
            return;
        }
        ctx?.revert();
        selected_id = id;
        await tick();
        playDemo();
    }

    async function toggleJson() {
        ctx?.revert();
        is_json = !is_json;
        await tick();
        playDemo();
    }

    onMount(() => {
        playDemo(true);
        return () => {
            clearTimeout(copy_timer);
            ctx?.revert();
        };
    });
</script>

<section id="demo" bind:this={root_element} class="scroll-mt-20 py-16">
    <div
        class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
        <div>
            <h2 class="text-3xl font-bold tracking-tight text-snow-100">
                <span
                    class="bg-clip-text text-transparent bg-linear-to-r from-fire-500 to-yellow-400"
                >
                    {t('Satu Perintah', 'One Command')}
                </span> {t('dan Jalan', 'and Run')}
            </h2>
            <p class="mt-2 text-sm text-charcoal-300">

                {t('Klik endpoint di bawah untuk mencoba simulasi output dor', 'Click the endpoint below to try the simulation output.')}
            </p>
        </div>

        <!-- Endpoint switcher interaktif -->
        <div class="flex flex-wrap gap-1.5">
            {#each presets as preset (preset.id)}
                <button
                    type="button"
                    onclick={() => selectPreset(preset.id)}
                    class={[
                        "border px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer",
                        selected_id === preset.id
                            ? "border-fire-500 bg-fire-500/15 text-fire-400"
                            : "border-charcoal-700 bg-charcoal-900 text-charcoal-300 hover:border-charcoal-500 hover:text-snow-100",
                    ]}
                >
                    {preset.route.replace("api::", "")}
                </button>
            {/each}
        </div>
    </div>

    <!-- Kotak Terminal Linux -->
    <div
        class="mt-6 overflow-hidden border border-charcoal-700 bg-[#090a0d] shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
    >
        <!-- Title Bar dekoratif (tanpa fungsi) -->
        <div
            class="flex items-center justify-between gap-3 border-b border-charcoal-700 bg-charcoal-900 px-4 py-2.5"
        >
            <div class="flex items-center gap-3">
                <div
                    aria-hidden="true"
                    class="flex items-center gap-1.5 select-none"
                >
                    <span
                        class="h-3 w-3 bg-[#ff5f56]/85 ring-1 ring-inset ring-black/20"
                    ></span>
                    <span
                        class="h-3 w-3 bg-[#ffbd2e]/85 ring-1 ring-inset ring-black/20"
                    ></span>
                    <span
                        class="h-3 w-3 bg-[#27c93f]/85 ring-1 ring-inset ring-black/20"
                    ></span>
                </div>
                <span class="font-mono text-xs text-charcoal-300">
                    bash — <span class="text-fire-400">dor.</span>
                </span>
            </div>

            <div class="flex items-center gap-2 text-xs">
                <button
                    type="button"
                    class="inline-flex items-center gap-1.5 border border-charcoal-700 bg-[#090a0d] px-2.5 py-1 font-mono text-charcoal-300 transition-colors hover:text-snow-100 cursor-pointer"
                    onclick={() => playDemo()}
                >
                    <RotateCcw size={13} />
                    <span>Replay</span>
                </button>

                <button
                    type="button"
                    aria-pressed={is_json}
                    onclick={toggleJson}
                    class={[
                        "border px-2.5 py-1 font-mono transition-colors cursor-pointer text-lime-400",
                        is_json
                            ? "border-lime-500 bg-lime-500/15 text-lime-400"
                            : "border-charcoal-700 bg-[#090a0d] text-charcoal-300 hover:text-snow-100",
                    ]}
                >
                    --json
                </button>
            </div>
        </div>

        <!-- Body Terminal Linux (font GoogleSansCode via font-mono) -->
        <div
            class="min-h-[30rem] overflow-x-auto p-5 font-mono text-[13px] leading-6"
        >
            {#each terminal_lines as line, index (`${selected_id}-${is_json}-${index}`)}
                <div
                    data-line
                    data-command={line.kind === "cmd"}
                    class="w-max whitespace-pre font-mono"
                >
                    {#if line.kind === "cmd"}
                        <span class="select-none font-semibold text-amber-400">
                            $
                        </span>
                        <span class="font-medium text-snow-100">
                            {line.text}
                        </span>
                    {:else if line.kind === "success"}
                        <span class="font-medium text-emerald-400">
                            {line.text}
                        </span>
                    {:else if line.kind === "ready"}
                        <span class="font-medium text-fire-400">
                            {line.text}
                        </span>
                    {:else if line.kind === "label"}
                        <span class="font-semibold text-sky-400">
                            {line.text}
                        </span>
                    {:else if line.kind === "json"}
                        <span class="text-snow-100/90">{line.text}</span>
                    {:else if line.kind === "latency"}
                        <span class="text-charcoal-300">Latency : </span>
                        <span class="font-semibold text-fire-400">
                            {line.value}ms
                        </span>
                    {:else}
                        <span>&nbsp;</span>
                    {/if}
                </div>
            {/each}

            <!-- Prompt aktif Linux -->
            <div class="mt-2 flex items-center gap-2 font-mono">
                <span class="select-none font-semibold text-amber-400">$</span>
                <span class="inline-block h-4 w-2 animate-pulse bg-amber-400"
                ></span>
            </div>
        </div>
    </div>

    <p class="mt-3 text-sm text-charcoal-300">
        Simulasi CLI. Latensi pada tiap endpoint adalah contoh.
    </p>
</section>
