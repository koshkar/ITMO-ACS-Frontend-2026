<script setup>
import { computed, ref, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../api'
import { listingUnit } from '../format'
import { filterFlats, sortFlats } from '../catalog'
import { useRequest } from '../composables/useRequest'
import SearchFilters from '../components/SearchFilters.vue'
import FlatCard from '../components/FlatCard.vue'
import LoadState from '../components/LoadState.vue'

const route = useRoute()
const router = useRouter()
const search = ref(null)
const count = ref(null)
const { data: flats, pending, error, run } = useRequest(api.flats)
run()

const results = computed(() => sortFlats(filterFlats(flats.value || [], route.query), route.query.sort))
const filtered = computed(() => ['place', 'type', 'min', 'max'].some(key => key in route.query))
const list = computed(() => route.query.view === 'list')

function update(query) {
  const entries = Object.entries(query).filter(([, value]) => value !== '' && value != null)
  return router.replace({ query: Object.fromEntries(entries) })
}

async function apply(filters) {
  const { sort, view } = route.query
  await update({ sort, view, ...filters })
  await nextTick()
  if (Object.keys(filters).length) count.value.focus()
}
</script>

<template>
  <section class="hero">
    <h1>Снять квартиру <em>в Петербурге</em></h1>
  </section>
  <LoadState :pending="pending" :error="error" @retry="run()">
    <SearchFilters ref="search" :flats="flats" :query="route.query" @apply="apply" />
    <div class="toolbar">
      <h2 ref="count" tabindex="-1" aria-live="polite" aria-atomic="true">
        {{ results.length }} {{ listingUnit(results.length) }}
      </h2>
      <button v-if="filtered" class="plain" @click="search.reset()">Сбросить фильтры</button>
      <label class="sorting" for="sort">
        Сортировка
        <span class="dropdown-field sort-field">
          <select id="sort" :value="route.query.sort || ''" @change="update({ ...route.query, sort: $event.target.value })">
            <option value="">По умолчанию</option>
            <option value="cheap">Сначала дешевле</option>
            <option value="expensive">Сначала дороже</option>
            <option value="area">По площади</option>
          </select>
          <AppIcon name="chevron-down" class="chevron" />
        </span>
      </label>
      <div class="layouts" role="group" aria-label="Вид каталога">
        <button aria-label="Список" :aria-pressed="list" @click="update({ ...route.query, view: 'list' })">
          <AppIcon name="list" />
        </button>
        <button aria-label="Сетка" :aria-pressed="!list" @click="update({ ...route.query, view: '' })">
          <AppIcon name="grid" />
        </button>
      </div>
    </div>
    <section class="catalog" :class="{ list }" aria-label="Объявления">
      <FlatCard v-for="flat in results" :key="flat.id" :flat="flat" />
      <div v-if="!results.length" class="empty">
        <h3>Ничего не нашлось</h3>
        <p>Попробуйте выбрать другой район или расширить диапазон цен.</p>
      </div>
    </section>
  </LoadState>
</template>
