<script setup>
import { computed, ref } from 'vue'
import { api } from '../api'
import { useRequest } from '../composables/useRequest'
import BackLink from '../components/BackLink.vue'
import LoadState from '../components/LoadState.vue'
import ChatThread from '../components/ChatThread.vue'

const props = defineProps({ id: String })
const messages = ref([])
const { data: flats, pending, error, run } = useRequest(async () => {
  const [items, history] = await Promise.all([api.flats(), api.messages()])
  messages.value = history
  return items
})
run()

const chats = computed(() => {
  const ids = new Set(messages.value.map(item => item.flatId))
  if (props.id) ids.add(props.id)
  return [...ids].map(id => flats.value.find(flat => flat.id === id)).filter(Boolean)
})
const current = computed(() => props.id ? chats.value.find(flat => flat.id === props.id) : chats.value[0])
const thread = computed(() => messages.value.filter(item => item.flatId === current.value.id))
</script>

<template>
  <BackLink to="/profile">Личный кабинет</BackLink>
  <h1 class="page-title">Сообщения</h1>
  <LoadState :pending="pending" :error="error" @retry="run()">
    <div class="row gx-lg-5 gy-4">
      <aside id="chats" class="col-md-4" aria-label="Диалоги">
        <RouterLink v-for="flat in chats" :key="flat.id" :to="'/messages/' + flat.id"
                    :aria-current="flat.id === current?.id ? 'page' : undefined">
          <img :src="'/images/' + flat.id + '.webp'" alt="">
          <span><b>{{ flat.owner }}</b><br>{{ flat.address }}</span>
        </RouterLink>
      </aside>
      <ChatThread v-if="current" :key="current.id" :flat="current" :messages="thread" @sent="messages.push($event)" />
      <div v-else class="col-md-8">
        <p>{{ id ? 'Объявление не найдено.' : 'Здесь пока нет диалогов.' }}</p>
        <RouterLink class="primary" to="/">Выбрать жильё</RouterLink>
      </div>
    </div>
  </LoadState>
</template>
