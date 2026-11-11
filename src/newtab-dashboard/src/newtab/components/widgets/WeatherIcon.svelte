<script lang="ts">
  import Cloud from '@lucide/svelte/icons/cloud';
  import CloudDrizzle from '@lucide/svelte/icons/cloud-drizzle';
  import CloudFog from '@lucide/svelte/icons/cloud-fog';
  import CloudHail from '@lucide/svelte/icons/cloud-hail';
  import CloudLightning from '@lucide/svelte/icons/cloud-lightning';
  import CloudMoon from '@lucide/svelte/icons/cloud-moon';
  import CloudMoonRain from '@lucide/svelte/icons/cloud-moon-rain';
  import CloudRain from '@lucide/svelte/icons/cloud-rain';
  import CloudSnow from '@lucide/svelte/icons/cloud-snow';
  import CloudSun from '@lucide/svelte/icons/cloud-sun';
  import CloudSunRain from '@lucide/svelte/icons/cloud-sun-rain';
  import Moon from '@lucide/svelte/icons/moon';
  import Sun from '@lucide/svelte/icons/sun';
  import type { WeatherIcon } from '$lib/weather';

  let {
    icon,
    size = 20,
    animate = false,
    label,
  }: {
    icon: WeatherIcon;
    size?: number;
    /** Small motion: the sun turns, rain falls, lightning flashes. Use it only for the main icon. */
    animate?: boolean;
    label?: string;
  } = $props();

  const ICONS = {
    sun: Sun,
    moon: Moon,
    'cloud-sun': CloudSun,
    'cloud-moon': CloudMoon,
    cloud: Cloud,
    fog: CloudFog,
    drizzle: CloudDrizzle,
    rain: CloudRain,
    'showers-day': CloudSunRain,
    'showers-night': CloudMoonRain,
    snow: CloudSnow,
    hail: CloudHail,
    storm: CloudLightning,
  } as const;
  const Icon = $derived(ICONS[icon]);
</script>

<span class="wi" class:animate data-icon={icon} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
  <Icon {size} strokeWidth={1.75} />
</span>

<!--
  Colors are set per part of the Lucide icon. The selectors use the order of the parts (svg children):
  sun: circle, rays · cloud-sun: 1–5 sun, 6 cloud · cloud-moon: 1 cloud, 2 moon
  cloud-*: 1 cloud, then drops, flakes, fog lines or the bolt
  cloud-sun-rain: 1–5 sun, 6 cloud, 7–8 drops · cloud-moon-rain: 1 drop, 2 moon, 3 cloud, 4 drop
-->
<style>
  .wi {
    display: inline-grid;
    flex: none;
    color: var(--wx-cloud);
    --cloud-fill: color-mix(in srgb, var(--wx-cloud) 16%, transparent);
  }
  .wi :global(svg) {
    overflow: visible;
  }

  /* Sun and moon */
  .wi[data-icon='sun'] {
    color: var(--wx-sun);
  }
  .wi[data-icon='sun'] :global(circle) {
    fill: color-mix(in srgb, var(--wx-sun) 35%, transparent);
  }
  .wi[data-icon='moon'] {
    color: var(--wx-moon);
  }
  .wi[data-icon='moon'] :global(path) {
    fill: color-mix(in srgb, var(--wx-moon) 22%, transparent);
  }

  /* Clouds get a light fill, so they cover the sun or moon behind them. */
  .wi[data-icon='cloud'] :global(path),
  .wi[data-icon='fog'] :global(path:first-child),
  .wi[data-icon='drizzle'] :global(path:first-child),
  .wi[data-icon='rain'] :global(path:first-child),
  .wi[data-icon='snow'] :global(path:first-child),
  .wi[data-icon='hail'] :global(path:first-child),
  .wi[data-icon='cloud-moon'] :global(path:first-child),
  .wi[data-icon='cloud-sun'] :global(path:nth-child(6)),
  .wi[data-icon='showers-day'] :global(path:nth-child(6)),
  .wi[data-icon='showers-night'] :global(path:nth-child(3)) {
    fill: var(--cloud-fill);
  }

  .wi[data-icon='cloud-sun'] :global(path:nth-child(-n + 5)),
  .wi[data-icon='showers-day'] :global(path:nth-child(-n + 5)) {
    color: var(--wx-sun);
  }
  .wi[data-icon='cloud-moon'] :global(path:nth-child(2)),
  .wi[data-icon='showers-night'] :global(path:nth-child(2)) {
    color: var(--wx-moon);
  }

  /* Precipitation */
  .wi[data-icon='drizzle'] :global(path:not(:first-child)),
  .wi[data-icon='rain'] :global(path:not(:first-child)),
  .wi[data-icon='showers-day'] :global(path:nth-child(n + 7)),
  .wi[data-icon='showers-night'] :global(path:nth-child(1)),
  .wi[data-icon='showers-night'] :global(path:nth-child(4)) {
    color: var(--wx-rain);
  }
  .wi[data-icon='snow'] :global(path:not(:first-child)),
  .wi[data-icon='hail'] :global(path:not(:first-child)) {
    color: var(--wx-snow);
  }
  .wi[data-icon='fog'] {
    color: var(--wx-fog);
  }

  /* Storm: a dark cloud and a bright bolt. */
  .wi[data-icon='storm'] {
    color: var(--wx-storm);
    --cloud-fill: color-mix(in srgb, var(--wx-storm) 30%, transparent);
  }
  .wi[data-icon='storm'] :global(path:first-child) {
    fill: var(--cloud-fill);
  }
  .wi[data-icon='storm'] :global(path:nth-child(2)) {
    color: var(--wx-bolt);
    fill: color-mix(in srgb, var(--wx-bolt-glow) 45%, transparent);
  }
  .wi[data-icon='storm'] :global(svg) {
    filter: drop-shadow(0 0 2px color-mix(in srgb, var(--wx-bolt-glow) 55%, transparent));
  }

  /* Motion (off with prefers-reduced-motion, app.css). */
  .animate[data-icon='sun'] :global(svg) {
    animation: -global-wx-spin 40s linear infinite;
  }
  .animate[data-icon='cloud-sun'] :global(path:nth-child(-n + 4)),
  .animate[data-icon='showers-day'] :global(path:nth-child(-n + 4)) {
    animation: -global-wx-pulse 3.2s ease-in-out infinite;
  }
  .animate[data-icon='moon'] :global(svg),
  .animate[data-icon='cloud-moon'] :global(path:nth-child(2)) {
    animation: -global-wx-glow 5s ease-in-out infinite;
  }
  .animate[data-icon='drizzle'] :global(path:not(:first-child)),
  .animate[data-icon='rain'] :global(path:not(:first-child)),
  .animate[data-icon='showers-day'] :global(path:nth-child(n + 7)),
  .animate[data-icon='showers-night'] :global(path:nth-child(3n + 1)) {
    animation: -global-wx-fall 1.4s ease-in infinite;
  }
  .animate[data-icon='snow'] :global(path:not(:first-child)),
  .animate[data-icon='hail'] :global(path:not(:first-child)) {
    animation: -global-wx-flake 3s ease-in-out infinite;
  }
  .animate.animate.animate :global(path:nth-child(2n)) {
    animation-delay: -0.5s;
  }
  .animate.animate.animate :global(path:nth-child(3n)) {
    animation-delay: -0.9s;
  }
  /* The delays above stay below the rules with a shorthand, so they come after them and win by specificity. */
  .animate[data-icon='fog'] :global(path:not(:first-child)) {
    animation: -global-wx-drift 4s ease-in-out infinite alternate;
  }
  .animate[data-icon='storm'] :global(path:nth-child(2)) {
    animation: -global-wx-flash 5s linear infinite;
  }

  @keyframes -global-wx-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes -global-wx-pulse {
    50% {
      opacity: 0.45;
    }
  }
  @keyframes -global-wx-glow {
    50% {
      filter: drop-shadow(0 0 3px color-mix(in srgb, var(--wx-moon) 60%, transparent));
    }
  }
  @keyframes -global-wx-fall {
    0% {
      transform: translateY(-1.5px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    100% {
      transform: translateY(2px);
      opacity: 0;
    }
  }
  @keyframes -global-wx-flake {
    0%,
    100% {
      transform: translate(0, -0.5px);
      opacity: 0.5;
    }
    50% {
      transform: translate(0.6px, 1px);
      opacity: 1;
    }
  }
  @keyframes -global-wx-drift {
    to {
      transform: translateX(1.5px);
    }
  }
  @keyframes -global-wx-flash {
    0%,
    86%,
    92%,
    100% {
      opacity: 1;
    }
    88%,
    94% {
      opacity: 0.25;
    }
  }
</style>
