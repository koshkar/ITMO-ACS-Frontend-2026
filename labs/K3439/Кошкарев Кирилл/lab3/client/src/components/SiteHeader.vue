<script setup>
import { ref, onUnmounted, watchEffect } from 'vue'
import { useAccount } from '../stores/account'
import { usePanel } from '../composables/usePanel'

const account = useAccount()
const { panel: city } = usePanel()
const { panel: theme } = usePanel()
const choices = { system: 'Как в системе', light: 'Светлая', dark: 'Тёмная' }
const media = window.matchMedia('(prefers-color-scheme: dark)')
const dark = ref(media.matches)
const selected = ref(localStorage.getItem('theme') || 'system')

function update() {
  dark.value = media.matches
  selected.value = localStorage.getItem('theme') || 'system'
}

function save() {
  if (selected.value === 'system') localStorage.removeItem('theme')
  else localStorage.setItem('theme', selected.value)
}

watchEffect(() => {
  const current = dark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = selected.value === 'system' ? current : selected.value
})
media.addEventListener('change', update)
window.addEventListener('storage', update)
onUnmounted(() => {
  media.removeEventListener('change', update)
  window.removeEventListener('storage', update)
})
</script>

<template>
  <header id="top" class="masthead" tabindex="-1">
    <RouterLink to="/"><img src="/images/logo.webp" class="logo" alt="Жилфонд — главная"></RouterLink>
    <details ref="city" class="city">
      <summary>Санкт-Петербург <AppIcon name="chevron-down" /></summary>
      <div class="paper-panel">Пока работаем только в Санкт-Петербурге.</div>
    </details>
    <nav aria-label="Основное меню">
      <RouterLink to="/favorites" aria-label="Избранное">
        <AppIcon name="heart" /><span>Избранное</span>
      </RouterLink>
      <RouterLink to="/messages" aria-label="Сообщения">
        <AppIcon name="chat-dots" /><span>Сообщения</span>
      </RouterLink>
      <RouterLink :to="account.signedIn ? '/profile' : '/login'"
                  :aria-label="account.signedIn ? 'Кабинет' : 'Войти'">
        <AppIcon name="person" /><span>{{ account.signedIn ? 'Кабинет' : 'Войти' }}</span>
      </RouterLink>
    </nav>
    <details ref="theme" class="theme">
      <summary aria-label="Тема оформления" title="Тема оформления"></summary>
      <fieldset class="paper-panel">
        <legend>Тема оформления</legend>
        <label v-for="(label, value) in choices" :key="value">
          <input v-model="selected" type="radio" name="theme" :value="value" @change="save">
          {{ label }}
        </label>
      </fieldset>
    </details>
  </header>
</template>
