import './site.css';
import template from './board/template.html?raw';
import defineComponent from './board/component.js';
import { mountBoard } from './runtime';

const root = document.getElementById('app');
if (root) mountBoard(root, template, defineComponent as unknown as Parameters<typeof mountBoard>[2]);
