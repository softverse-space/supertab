<script lang="ts">
  import { t } from '$lib/i18n';
  import SearchBar from '../SearchBar.svelte';
  import Panel from '../ui/Panel.svelte';
</script>

<!-- Search field as a widget (ADR-0025). The field keeps its height and fills the panel width. -->
<Panel title={t.widgets.search} bare>
  <SearchBar />
</Panel>
