<script setup>
import { price } from '../format'
defineProps({ flat: Object, dates: String })
</script>

<template>
  <article class="rental">
    <RouterLink :to="'/flats/' + flat.id" :aria-label="'Открыть объявление — ' + flat.address">
      <img :src="'/images/' + flat.id + '.webp'" :alt="flat.alt">
    </RouterLink>
    <div>
      <h3><RouterLink :to="'/flats/' + flat.id">{{ flat.address }}</RouterLink></h3>
      <p>{{ price(flat.price) }}/мес. · {{ dates }}</p>
      <RouterLink class="plain" :to="'/messages/' + flat.id">
        Переписка с владельцем<span class="visually-hidden"> — {{ flat.address }}</span>
      </RouterLink>
    </div>
  </article>
</template>
