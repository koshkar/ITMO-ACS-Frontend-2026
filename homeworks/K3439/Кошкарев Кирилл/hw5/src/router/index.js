import { createRouter, createWebHistory } from 'vue-router'

const notesPage = () => import('@/views/NotesPage.vue')

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'notes', component: notesPage },
    { path: '/favorites', name: 'favorites', component: notesPage, props: { favoritesOnly: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
