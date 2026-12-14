<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { api } from '../api'
import { useAccount } from '../stores/account'
import { useRequest } from '../composables/useRequest'
import LoadState from '../components/LoadState.vue'
import BackLink from '../components/BackLink.vue'
import FlatCard from '../components/FlatCard.vue'

const account = useAccount()
const { data: flats, pending, error, run } = useRequest(api.flats)
const saved = computed(() => flats.value?.filter(flat => account.ids.includes(flat.id)) || [])
const results = ref(null)
run()

watch(saved, async () => {
  const buttons = results.value?.querySelectorAll('.save') || []
  const index = [...buttons].indexOf(document.activeElement)
  if (index < 0) return
  await nextTick()
  const remaining = results.value?.querySelectorAll('.save')
  const target = remaining?.[index] || remaining?.[remaining.length - 1] || results.value?.querySelector('a')
  target?.focus()
})
</script>

<template>
  <BackLink />
  <h1 class="page-title">Избранное</h1>
  <LoadState :pending="pending || account.syncing" :error="error" @retry="run()">
    <section ref="results" class="catalog" aria-label="Сохранённые объявления">
      <FlatCard v-for="flat in saved" :key="flat.id" :flat="flat" in-favorites />
      <div v-if="!saved.length && !account.warning" class="empty">
        <p>Нажмите на сердце у понравившейся квартиры, чтобы сохранить её здесь.</p>
        <RouterLink class="primary" to="/">К объявлениям <AppIcon name="arrow-right" /></RouterLink>
      </div>
    </section>
  </LoadState>
</template>
