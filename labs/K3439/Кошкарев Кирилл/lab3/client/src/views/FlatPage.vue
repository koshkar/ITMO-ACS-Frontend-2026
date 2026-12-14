<script setup>
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { price } from '../format'
import { api } from '../api'
import { useRequest } from '../composables/useRequest'
import BackLink from '../components/BackLink.vue'
import LoadState from '../components/LoadState.vue'
import PhotoGallery from '../components/PhotoGallery.vue'

const props = defineProps({ id: String })
const router = useRouter()
const previous = router.options.history.state.back
const fromList = previous && ['catalog', 'favorites'].includes(router.resolve(previous).name)

function back(event) {
  if (fromList && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault()
    router.back()
  }
}
const { data: flat, pending, error, run } = useRequest(() => api.flat(props.id))
watch(flat, item => { document.title = item.address + ' — Жилфонд' })
run()
</script>

<template>
  <BackLink :to="fromList ? previous : '/'" @click.capture="back">К объявлениям</BackLink>
  <LoadState :pending="pending" :error="error" @retry="run()">
    <div class="row gy-4 gx-lg-5">
      <div class="col-lg-7"><PhotoGallery :flat="flat" /></div>
      <article class="col-lg-5">
        <h1 class="property-title">{{ flat.address }}</h1>
        <p class="station">
          <AppIcon name="train-front" /> {{ flat.metro }} · {{ flat.minutes }} мин
          {{ flat.type === 'Дом' ? 'на автобусе' : 'пешком' }}
        </p>
        <p class="py-3 my-4 ruled">
          {{ flat.type }} · {{ flat.area }} м² · {{ flat.type === 'Дом' ? flat.floor : 'Этаж ' + flat.floor }}
        </p>
        <h2 class="fw-bold">{{ price(flat.price) }}/мес.</h2>
        <p>Залог {{ price(flat.price) }} · Без комиссии</p>
        <RouterLink class="primary w-100" :to="'/messages/' + flat.id">
          Написать владельцу <AppIcon name="chat-dots" />
        </RouterLink>
        <h2 class="section-title">О жилье</h2>
        <p>{{ flat.description }}</p>
        <h2 class="section-title">Условия аренды</h2>
        <p>{{ flat.terms }} Коммунальные услуги оплачиваются отдельно.</p>
      </article>
    </div>
  </LoadState>
</template>
