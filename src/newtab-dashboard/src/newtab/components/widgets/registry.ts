import type { Component } from 'svelte';
import type { WidgetType } from '$lib/settings';
import TopSites from './TopSites.svelte';

/** Widget components that are implemented. Settings offer only these widgets. */
export const WIDGET_COMPONENTS: Partial<Record<WidgetType, Component>> = {
  topSites: TopSites,
};

export const AVAILABLE_WIDGETS = Object.keys(WIDGET_COMPONENTS) as WidgetType[];
