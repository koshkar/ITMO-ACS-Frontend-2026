<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { api } from '../api'
import { useRequest } from '../composables/useRequest'

const props = defineProps({ flat: Object, messages: Array })
const emit = defineEmits(['sent'])
const log = ref(null)
const input = ref(null)
const text = ref('')
const scrollable = ref(false)
const { pending, error, run } = useRequest(api.send)

function measure() {
  scrollable.value = log.value.scrollHeight > log.value.clientHeight
}

function showLatest() {
  measure()
  log.value.scrollTop = log.value.scrollHeight
}

const observer = new ResizeObserver(measure)
onMounted(() => {
  observer.observe(log.value)
  showLatest()
})
onUnmounted(() => observer.disconnect())
watch(() => props.messages.length, showLatest, { flush: 'post' })

async function send() {
  if (!text.value.trim()) return
  const message = await run(props.flat.id, text.value.trim())
  if (message) {
    emit('sent', message)
    text.value = ''
  }
  await nextTick()
  input.value?.focus()
}
</script>

<template>
  <section class="col-md-8" aria-labelledby="chat-title">
    <h2 class="h4">
      <RouterLink id="chat-title" :to="'/flats/' + flat.id">{{ flat.owner }} · {{ flat.address }}</RouterLink>
    </h2>
    <div id="history" ref="log" role="log" aria-label="История сообщений" :tabindex="scrollable ? 0 : undefined">
      <p v-for="item in messages" :key="item.id" :class="{ mine: item.mine }">
        <span class="visually-hidden">{{ item.mine ? 'Вы' : flat.owner }}: </span>{{ item.text }}
      </p>
    </div>
    <label class="small mb-2" for="message">Текст сообщения</label>
    <form id="compose" class="d-flex gap-2" @submit.prevent="send">
      <input id="message" ref="input" v-model="text" class="form-control" required :disabled="pending"
             pattern=".*\S.*" maxlength="1000" placeholder="Напишите владельцу">
      <button class="primary" aria-label="Отправить сообщение" :disabled="pending"><AppIcon name="send" /></button>
    </form>
    <p v-if="error" class="error" role="alert">{{ error.message }}</p>
    <p class="small mt-2">Учебная переписка сохраняется на сервере.</p>
  </section>
</template>
