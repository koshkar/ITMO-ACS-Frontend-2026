<script setup>
import { useRouter } from 'vue-router'
import { api } from '../api'
import { useAccount } from '../stores/account'
import { useRequest } from '../composables/useRequest'
import BackLink from '../components/BackLink.vue'
import LoadState from '../components/LoadState.vue'
import RentalRow from '../components/RentalRow.vue'

const router = useRouter()
const account = useAccount()
const { data, error, pending, run } = useRequest(async () => {
  const [user, flats, rentals] = await Promise.all([api.profile(), api.flats(), api.rentals()])
  const rows = rentals.map(item => ({ ...item, flat: flats.find(flat => flat.id === item.flatId) }))
  return { user, current: rows.filter(row => row.active), past: rows.filter(row => !row.active) }
})
run()

function logout() {
  account.logout()
  router.replace('/')
}
</script>

<template>
  <BackLink />
  <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
    <h1 class="page-title mb-0">Личный кабинет</h1>
    <button class="plain" @click="logout">Выйти <AppIcon name="box-arrow-right" /></button>
  </div>
  <LoadState :pending="pending" :error="error" @retry="run()">
    <p class="mt-3 text-break">{{ data.user.name }} · {{ data.user.email }}</p>
    <div class="d-flex gap-4 py-2 ruled">
      <RouterLink to="/messages" class="plain">Сообщения</RouterLink>
      <RouterLink to="/favorites" class="plain">Избранное</RouterLink>
    </div>
    <section>
      <h2 class="section-title">Сейчас в аренде</h2>
      <RentalRow v-for="row in data.current" :key="row.id" :flat="row.flat" :dates="row.dates" />
      <p v-if="!data.current.length">Пока нет арендованного жилья. <RouterLink class="plain" to="/">Перейти к поиску</RouterLink></p>
    </section>
    <section>
      <h2 class="section-title">История сделок</h2>
      <RentalRow v-for="row in data.past" :key="row.id" :flat="row.flat" :dates="row.dates" />
      <p v-if="!data.past.length">Здесь появятся завершённые сделки.</p>
    </section>
  </LoadState>
</template>
