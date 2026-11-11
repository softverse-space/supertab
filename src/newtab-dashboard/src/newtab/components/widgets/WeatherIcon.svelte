<script lang="ts">
  import Cloud from '@lucide/svelte/icons/cloud';
  import CloudDrizzle from '@lucide/svelte/icons/cloud-drizzle';
  import CloudFog from '@lucide/svelte/icons/cloud-fog';
  import CloudLightning from '@lucide/svelte/icons/cloud-lightning';
  import CloudMoon from '@lucide/svelte/icons/cloud-moon';
  import CloudRain from '@lucide/svelte/icons/cloud-rain';
  import CloudSnow from '@lucide/svelte/icons/cloud-snow';
  import CloudSun from '@lucide/svelte/icons/cloud-sun';
  import Moon from '@lucide/svelte/icons/moon';
  import Sun from '@lucide/svelte/icons/sun';
  import type { WeatherIcon } from '$lib/weather';

  let { icon, size = 20 }: { icon: WeatherIcon; size?: number } = $props();

  const ICONS = {
    sun: Sun,
    moon: Moon,
    'cloud-sun': CloudSun,
    'cloud-moon': CloudMoon,
    cloud: Cloud,
    fog: CloudFog,
    drizzle: CloudDrizzle,
    rain: CloudRain,
    snow: CloudSnow,
    storm: CloudLightning,
  } as const;
  const Icon = $derived(ICONS[icon]);
  // Sun and moon get a warm color, clouds stay neutral.
  const warm = $derived(icon === 'sun' || icon === 'cloud-sun');
</script>

<span class="wi" class:warm><Icon {size} strokeWidth={1.75} /></span>

<style>
  .wi {
    display: inline-grid;
    color: var(--text);
  }
  .wi.warm {
    color: #f6b73c;
  }
</style>
