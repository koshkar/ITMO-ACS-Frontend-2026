<script setup>
import { computed, ref } from 'vue'
import FavoriteButton from './FavoriteButton.vue'

const props = defineProps({ flat: { type: Object, required: true } })
const dialog = ref(null)
const second = ref(false)
const src = computed(() => '/images/' + props.flat.id + (second.value ? '-2' : '') + '.webp')
const alt = computed(() => second.value ? props.flat.secondPhoto : props.flat.alt)
</script>

<template>
  <div class="gallery">
    <button class="zoom" aria-haspopup="dialog" aria-label="Увеличить фотографию"
            aria-describedby="photo" @click="dialog.showModal()">
      <img id="photo" class="interior" :src="src" :alt="alt">
      <AppIcon name="arrows-fullscreen" />
    </button>
    <FavoriteButton :flat="flat" />
  </div>
  <div v-if="flat.secondPhoto" class="d-flex align-items-center gap-3 mt-2">
    <button class="step" aria-label="Предыдущая фотография" @click="second = !second"><AppIcon name="chevron-left" /></button>
    <span aria-live="polite" aria-atomic="true">Фото {{ second ? 2 : 1 }} из 2</span>
    <button class="step" aria-label="Следующая фотография" @click="second = !second"><AppIcon name="chevron-right" /></button>
  </div>
  <dialog ref="dialog" aria-label="Просмотр фотографии" @click.self="dialog.close()">
    <button class="close-photo" autofocus aria-label="Закрыть фотографию" @click="dialog.close()"><AppIcon name="x-lg" /></button>
    <img class="enlarged" :src="src" :alt="alt">
  </dialog>
</template>
