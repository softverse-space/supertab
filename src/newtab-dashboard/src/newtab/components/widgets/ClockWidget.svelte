<script lang="ts">
  import { t } from '$lib/i18n';
  import Clock from '../Clock.svelte';
  import Panel from '../ui/Panel.svelte';
</script>

<!-- Clock as a widget (ADR-0025). It fills the panel: the size follows the panel size. -->
<Panel title={t.widgets.clock} bare>
  <div class="box"><Clock variant="widget" /></div>
</Panel>

<style>
  .box {
    position: absolute;
    inset: 0;
    container-type: size;
    display: grid;
    place-items: center;
    overflow: hidden;
  }
</style>
