<script setup>
import { useRoute } from 'vue-router'
import { useAccount } from './stores/account'
import SiteHeader from './components/SiteHeader.vue'

const route = useRoute()
const account = useAccount()
</script>

<template>
  <a class="skip" href="#content">Перейти к содержимому</a>
  <SiteHeader />
  <main id="content" tabindex="-1">
    <p v-if="account.warning" role="alert">
      {{ account.warning }}
      <button class="plain" :disabled="account.syncing" @click="account.syncFavorites()">Повторить</button>
    </p>
    <RouterView :key="route.name === 'messages' ? 'messages' : route.path" />
  </main>
  <footer class="d-flex justify-content-between">
    <RouterLink to="/">Жилфонд</RouterLink>
    <a href="#top">Наверх</a>
  </footer>
</template>
