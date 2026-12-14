<script setup>
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAccount } from '../stores/account'
import { useRequest } from '../composables/useRequest'
import BackLink from '../components/BackLink.vue'

const route = useRoute()
const router = useRouter()
const account = useAccount()
const register = route.name === 'register'
const form = reactive({ name: '', email: '', password: '' })
const demo = { email: 'demo@example.test', password: 'demo-flat' }
const { pending, error, run } = useRequest((data, signup) => account.signIn(data, signup))

async function submit(isDemo) {
  const ok = await run(isDemo ? demo : { ...form }, !isDemo && register)
  if (!ok) return
  const next = route.query.next
  const local = typeof next === 'string' && /^\/(?![/\\])/.test(next)
  const target = local ? router.resolve(next) : null
  await router.replace(target && !target.meta.guest && target.name !== 'missing' ? target.fullPath : '/profile')
}
</script>

<template>
  <BackLink />
  <div class="account">
    <h1 id="account-title" class="page-title">{{ register ? 'Регистрация' : 'Вход' }}</h1>
    <form class="d-grid gap-3" aria-labelledby="account-title" @submit.prevent="submit(false)">
      <label v-if="register">Имя
        <input v-model.trim="form.name" required maxlength="45" pattern=".*\S.*" class="form-control" autocomplete="given-name">
      </label>
      <label>Электронная почта
        <input v-model.trim="form.email" type="email" name="email" required class="form-control" autocomplete="email">
      </label>
      <label>Пароль
        <input v-model="form.password" type="password" class="form-control" name="password" required minlength="6"
               :autocomplete="register ? 'new-password' : 'current-password'" aria-describedby="password-hint">
      </label>
      <small id="password-hint">Минимум 6 символов</small>
      <p v-if="error" class="error m-0" role="alert">{{ error.message }}</p>
      <button type="submit" class="primary" :disabled="pending">{{ register ? 'Создать аккаунт' : 'Войти' }}</button>
    </form>
    <div class="d-flex flex-wrap justify-content-between gap-2 mt-3">
      <RouterLink class="plain" :to="{ name: register ? 'login' : 'register', query: route.query }">
        {{ register ? 'Уже есть аккаунт? Войти' : 'Зарегистрироваться' }}
      </RouterLink>
      <button type="button" class="plain" :disabled="pending" @click="submit(true)">Демо-вход</button>
    </div>
    <p class="small mt-3">Учебная версия. Данные хранятся на локальном сервере. Используйте вымышленные данные и тестовый пароль.</p>
  </div>
</template>
