<script setup>
import { useAccount } from '../stores/account'
import { useRequest } from '../composables/useRequest'

const props = defineProps({ flat: { type: Object, required: true } })
const account = useAccount()
const { pending, error, run } = useRequest(() => account.toggle(props.flat.id))
</script>

<template>
  <button class="save" type="button" :aria-label="'В избранное — ' + flat.address"
          :aria-pressed="account.ids.includes(flat.id)" :aria-disabled="pending || account.syncing || Boolean(account.warning)" @click="run()">
    <AppIcon name="heart" /><AppIcon name="heart-fill" />
  </button>
  <p v-if="error" role="alert" class="error">{{ error.message }}</p>
</template>
