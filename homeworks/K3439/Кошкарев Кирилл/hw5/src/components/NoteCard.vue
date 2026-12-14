<script>
import { flats } from '@/flats'

export default {
  props: {
    flat: { type: String, required: true },
    name: { type: String, required: true },
    text: { type: String, required: true },
    favorite: Boolean,
  },
  emits: ['toggle'],
  computed: {
    address() {
      return flats[this.flat]
    },
  },
}
</script>

<template>
  <article>
    <img :src="`/images/${flat}.webp`" :alt="`Интерьер квартиры по адресу ${address}`">
    <div class="entry">
      <div class="address">{{ address }}</div>
      <h3>{{ name }}</h3>
      <p>{{ text }}</p>
    </div>
    <button class="favorite" type="button" :aria-pressed="favorite"
            :aria-label="`В избранное — ${name}`" @click="$emit('toggle')">
      <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"
           stroke="currentColor" stroke-width="1.7" :fill="favorite ? 'currentColor' : 'none'">
        <path d="M12 21 3.5 12.5C-2 6.5 6-1 12 6c6-7 14 0.5 8.5 6.5Z" />
      </svg>
    </button>
  </article>
</template>
