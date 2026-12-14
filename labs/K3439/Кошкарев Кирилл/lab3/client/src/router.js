import { createRouter, createWebHistory } from 'vue-router'
import { useAccount } from './stores/account'

const authPage = () => import('./views/AuthPage.vue')
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'catalog', component: () => import('./views/CatalogPage.vue'),
      meta: { title: 'Снять квартиру в Петербурге' } },
    { path: '/favorites', name: 'favorites', component: () => import('./views/FavoritesPage.vue'),
      meta: { title: 'Избранное' } },
    { path: '/flats/:id([a-z-]+)', name: 'flat', component: () => import('./views/FlatPage.vue'),
      props: true, meta: { title: 'Объявление' } },
    { path: '/login', name: 'login', component: authPage, meta: { title: 'Вход', guest: true } },
    { path: '/register', name: 'register', component: authPage, meta: { title: 'Регистрация', guest: true } },
    { path: '/profile', name: 'profile', component: () => import('./views/ProfilePage.vue'),
      meta: { title: 'Личный кабинет', private: true } },
    { path: '/messages/:id([a-z-]+)?', name: 'messages', component: () => import('./views/MessagesPage.vue'),
      props: true, meta: { title: 'Сообщения', private: true } },
    { path: '/:pathMatch(.*)*', name: 'missing', component: () => import('./views/NotFound.vue'),
      meta: { title: 'Страница не найдена' } },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path !== from.path) return { top: 0 }
  },
})

router.beforeEach(to => {
  const account = useAccount()
  if (to.meta.private && !account.signedIn) return { name: 'login', query: { next: to.fullPath } }
  if (to.meta.guest && account.signedIn) return { name: 'profile' }
})

router.afterEach((to, from, failure) => {
  if (failure) return
  document.title = to.meta.title + ' — Жилфонд'
  if (from.name && from.name !== to.name) {
    document.getElementById('content')?.focus({ preventScroll: true })
  }
})

export default router
