<script lang="ts">
  import { t } from '$lib/i18n';
  import X from '@lucide/svelte/icons/x';
  import { onValueChanged, readValue, writeValue } from '$lib/storage';
  import { toasts } from '$lib/state.svelte';
  import Panel from '../ui/Panel.svelte';

  interface TodoItem {
    id: string;
    text: string;
    done: boolean;
  }

  let items = $state<TodoItem[]>([]);
  let text = $state('');

  $effect(() => {
    readValue<TodoItem[]>('todos').then((v) => (items = Array.isArray(v) ? v : []));
    return onValueChanged('todos', (v) => (items = Array.isArray(v) ? (v as TodoItem[]) : []));
  });

  function save() {
    // storage.sync allows 8 KB per item: a long list fails there.
    writeValue('todos', $state.snapshot(items)).catch(() => toasts.push(t.todo.saveFailed));
  }

  function add(event: SubmitEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    items.push({ id: crypto.randomUUID(), text: value, done: false });
    text = '';
    save();
  }

  function toggle(item: TodoItem) {
    item.done = !item.done;
    save();
  }

  function remove(id: string) {
    items = items.filter((i) => i.id !== id);
    save();
  }

  function clearDone() {
    items = items.filter((i) => !i.done);
    save();
  }

  const doneCount = $derived(items.filter((i) => i.done).length);
</script>

<Panel title={t.widgets.todo} subtitle={items.length ? `${items.length - doneCount}/${items.length}` : undefined}>
  {#snippet actions()}
    {#if doneCount}<button class="btn small" onclick={clearDone}>{t.todo.clearDone}</button>{/if}
  {/snippet}
  <form onsubmit={add}>
    <input class="input" placeholder={`${t.todo.newTask}…`} bind:value={text} aria-label={t.todo.newTask} />
  </form>
  <ul>
    {#each items as item (item.id)}
      <li class:done={item.done}>
        <label>
          <input type="checkbox" checked={item.done} onchange={() => toggle(item)} />
          <span>{item.text}</span>
        </label>
        <button class="icon-btn" aria-label={t.todo.delete(item.text)} onclick={() => remove(item.id)}><X size={15} /></button>
      </li>
    {:else}
      <li class="empty">{t.todo.empty}</li>
    {/each}
  </ul>
</Panel>

<style>
  ul {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    gap: 4px;
    border-radius: 8px;
  }
  li:hover {
    background: var(--hover);
  }
  label {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 6px;
    font-size: 0.88rem;
    cursor: pointer;
    min-width: 0;
  }
  li.empty {
    padding: 8px 6px;
    color: var(--text-muted);
    font-size: 0.85rem;
  }
  li.empty:hover {
    background: none;
  }
  .done span {
    text-decoration: line-through;
    color: var(--text-muted);
  }
  .icon-btn {
    opacity: 0;
  }
  li:hover .icon-btn,
  .icon-btn:focus-visible {
    opacity: 1;
  }
</style>
