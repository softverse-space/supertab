import type { Component } from 'svelte';
import type { WidgetType } from '$lib/settings';
import ClockWidget from './ClockWidget.svelte';
import SearchWidget from './SearchWidget.svelte';
import Calendar from './Calendar.svelte';
import Currency from './Currency.svelte';
import Downloads from './Downloads.svelte';
import RecentlyClosed from './RecentlyClosed.svelte';
import ScreenTime from './ScreenTime.svelte';
import Todo from './Todo.svelte';
import TopSites from './TopSites.svelte';
import Weather from './Weather.svelte';

/** Widget components that are implemented. Settings offer only these widgets. */
export const WIDGET_COMPONENTS: Partial<Record<WidgetType, Component>> = {
  clock: ClockWidget,
  search: SearchWidget,
  topSites: TopSites,
  weather: Weather,
  currency: Currency,
  recentlyClosed: RecentlyClosed,
  todo: Todo,
  screenTime: ScreenTime,
  downloads: Downloads,
  calendar: Calendar,
};

export const AVAILABLE_WIDGETS = Object.keys(WIDGET_COMPONENTS) as WidgetType[];
