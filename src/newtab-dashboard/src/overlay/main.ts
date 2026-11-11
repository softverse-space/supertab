import { mount } from 'svelte';
import { applyDocumentLanguage, t } from '$lib/i18n';
import '../newtab/app.css';
import Overlay from './Overlay.svelte';

applyDocumentLanguage(t.common.searchBookmarks);

const target = document.getElementById('app');
if (!target) throw new Error('Missing #app element');

export default mount(Overlay, { target });
