<script setup>
import FavoriteButton from './FavoriteButton.vue'
import { price } from '../format'

defineProps({ flat: { type: Object, required: true }, inFavorites: Boolean })
</script>

<template>
  <article class="listing">
    <RouterLink class="listing-link" :to="'/flats/' + flat.id">
      <div class="photo">
        <img :src="'/images/' + flat.id + '.webp'" width="1260" height="840" :alt="flat.alt" loading="lazy">
      </div>
      <div class="listing-info">
        <div class="facts">
          <strong>{{ price(flat.price) }}/мес.</strong>
          <span>{{ flat.type }} · {{ flat.area }} м²</span>
        </div>
        <component :is="inFavorites ? 'h2' : 'h3'">{{ flat.address }}</component>
        <p class="station"><AppIcon name="train-front" /> {{ flat.metro }}</p>
      </div>
    </RouterLink>
    <FavoriteButton :flat="flat" />
  </article>
</template>
