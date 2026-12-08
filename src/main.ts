import { createApp } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import './style.css';
import App from './App.vue';
import { i18n } from './i18n';
import Home from './views/Home.vue';
import projects from './data/projects.json';
import models from './data/models.json';

const router = createRouter({
    // Hash URLs (#/projects) because GitHub Pages can't rewrite deep links to index.html.
    history: createWebHashHistory('/'),
    routes: [
        { path: '/', component: Home },
        { path: '/projects', component: () => import('./views/Projects.vue') },
        {
            path: '/projects/:id',
            component: () => import('./views/ProjectDetails.vue'),
            beforeEnter: (to) => projects.some((p) => p.id === Number(to.params.id)) || '/projects',
        },
        {
            path: '/models/:id',
            component: () => import('./views/ModelDetails.vue'),
            beforeEnter: (to) =>
                models.some((m) => m.id === Number(to.params.id)) || { path: '/projects', query: { tab: 'models' } },
        },
        { path: '/snake', component: () => import('./views/Snake.vue') },
        { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
    scrollBehavior(to, _from, savedPosition) {
        if (savedPosition) return savedPosition;
        if (to.hash) {
            // On small screens the header is sticky: keep the section heading below it.
            const header = document.getElementById('site-header');
            const offset = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight + 16 : 0;
            return { el: to.hash, top: offset, behavior: 'smooth' };
        }
        return { top: 0 };
    },
});

createApp(App).use(i18n).use(router).mount('#app');
