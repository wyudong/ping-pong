import './app.css'
import './lib/pwa.svelte.js'
import { mount } from 'svelte'
import App from './App.svelte'

const target = document.getElementById('app')
target.textContent = ''
mount(App, { target })
