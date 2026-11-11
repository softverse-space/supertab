import { mount } from 'svelte';
import '../newtab/app.css';
import Overlay from './Overlay.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('Missing #app element');

export default mount(Overlay, { target });
