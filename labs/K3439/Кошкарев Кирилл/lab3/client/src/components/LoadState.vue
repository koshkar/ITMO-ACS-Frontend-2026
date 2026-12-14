<script setup>
defineProps({ pending: Boolean, error: Error })
defineEmits(['retry'])
</script>

<template>
  <p v-if="pending" role="status" class="my-4">Загрузка…</p>
  <div v-else-if="error" class="my-4">
    <h1 v-if="error.status === 404" class="page-title">{{ error.message }}</h1>
    <template v-else>
      <p role="alert">{{ error.message }}</p>
      <button class="primary" @click="$emit('retry')">Повторить</button>
    </template>
  </div>
  <slot v-else />
</template>
