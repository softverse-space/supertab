import type { Component } from 'svelte';
import type { WidgetType } from '$lib/settings';
import Currency from './Currency.svelte';
import RecentlyClosed from './RecentlyClosed.svelte';
import ScreenTime from './ScreenTime.svelte';
import Todo from './Todo.svelte';
import TopSites from './TopSites.svelte';
import Weather from './Weather.svelte';

/** Widget components that are implemented. Settings offer only these widgets. */
export const WIDGET_COMPONENTS: Partial<Record<WidgetType, Component>> = {
  topSites: TopSites,
  weather: Weather,
  currency: Currency,
  recentlyClosed: RecentlyClosed,
  todo: Todo,
  screenTime: ScreenTime,
};

export const AVAILABLE_WIDGETS = Object.keys(WIDGET_COMPONENTS) as WidgetType[];
