import { mount } from 'svelte';
import '../newtab/app.css';
import Popup from './Popup.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('Missing #app element');

export default mount(Popup, { target });
