import { mount } from 'svelte';
import { applyDocumentLanguage, t } from '$lib/i18n';
import App from './App.svelte';
import './app.css';

applyDocumentLanguage(t.app.newTab);

const target = document.getElementById('app');
if (!target) throw new Error('Missing #app element');

export default mount(App, { target });
