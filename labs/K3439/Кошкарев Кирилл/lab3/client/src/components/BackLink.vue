<script setup>
defineProps({ to: { type: [String, Object], default: '/' } })
</script>

<template>
  <RouterLink class="crumb" :to="to"><AppIcon name="arrow-left" /><slot>К поиску</slot></RouterLink>
</template>
