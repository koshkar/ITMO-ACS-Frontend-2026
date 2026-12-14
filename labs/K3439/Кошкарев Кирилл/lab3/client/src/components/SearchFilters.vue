<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { usePanel } from '../composables/usePanel'
import { filterFlats } from '../catalog'
import { price, listingUnit } from '../format'

const props = defineProps({ flats: Array, query: Object })
const emit = defineEmits(['apply'])
const { panel: budget, close } = usePanel()
const form = ref(null)
const place = ref(null)
const filters = reactive({ place: '', type: '', min: '', max: '' })
const matches = computed(() => filterFlats(props.flats, filters).length)
const invalid = computed(() => filters.max !== '' && Number(filters.min) > Number(filters.max))
const label = computed(() => {
  const { min, max } = filters
  if (min !== '' && max !== '') return price(min) + ' – ' + price(max)
  if (min !== '') return 'От ' + price(min)
  if (max !== '') return 'До ' + price(max)
  return 'Цена в месяц'
})

function options(key) {
  return [...new Set(props.flats.map(flat => flat[key]))].sort()
}

function fill(query) {
  for (const key in filters) filters[key] = query[key] ?? ''
}
watch(() => [props.query.place, props.query.type, props.query.min, props.query.max],
  (values, old) => {
    if (!old || values.some((value, i) => value !== old[i])) fill(props.query)
  }, { immediate: true })

function reset() {
  fill({})
  emit('apply', {})
  place.value.focus()
}

function validate() {
  if (invalid.value) {
    budget.value.open = true
    form.value.elements.max.focus()
    return false
  }
  return form.value.reportValidity()
}

function apply() {
  if (!validate()) return
  budget.value.open = false
  emit('apply', { ...filters })
}
defineExpose({ reset })
</script>

<template>
  <form ref="form" class="filters" role="search" aria-label="Поиск жилья"
        @submit.prevent="apply" @invalid.capture="budget.open = true">
    <label>
      <AppIcon name="geo-alt" />
      <span class="dropdown-field">
        <select ref="place" v-model="filters.place" aria-label="Район или метро">
          <option value="">Район или метро</option>
          <optgroup v-for="(title, key) in { district: 'Районы', metro: 'Метро' }" :key="key" :label="title">
            <option v-for="value in options(key)" :key="value">{{ value }}</option>
          </optgroup>
        </select>
        <AppIcon class="chevron" name="chevron-down" />
      </span>
    </label>
    <label>
      <AppIcon name="key" />
      <span class="dropdown-field">
        <select v-model="filters.type" aria-label="Тип жилья">
          <option value="">Тип жилья</option>
          <option v-for="value in options('type')" :key="value">{{ value }}</option>
        </select>
        <AppIcon class="chevron" name="chevron-down" />
      </span>
    </label>
    <details ref="budget" class="budget">
      <summary><AppIcon name="coins" /><span>{{ label }}</span><AppIcon class="chevron" name="chevron-down" /></summary>
      <div class="paper-panel">
        <label>От, ₽<input v-model="filters.min" class="form-control" type="number" min="0" placeholder="0"></label>
        <label>До, ₽<input v-model="filters.max" name="max" class="form-control" type="number" min="0"
                           :aria-invalid="invalid" placeholder="Без лимита"></label>
        <p v-if="invalid" role="alert" class="error m-0">Укажите максимальную цену не ниже минимальной.</p>
        <button type="button" class="plain" aria-label="Очистить цену" @click="filters.min = filters.max = ''">Очистить</button>
        <button type="button" class="primary" @click="validate() && close()">Готово</button>
      </div>
    </details>
    <button class="primary" type="submit">
      Показать {{ matches }} <span class="visually-hidden">{{ listingUnit(matches) }}</span>
      <AppIcon name="arrow-right" />
    </button>
  </form>
</template>
