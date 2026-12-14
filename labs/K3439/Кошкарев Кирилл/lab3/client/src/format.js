export function price(value) {
  return Number(value).toLocaleString('ru-RU') + ' ₽'
}

const plural = new Intl.PluralRules('ru')
export function listingUnit(count) {
  return { one: 'объявление', few: 'объявления', many: 'объявлений' }[plural.select(count)]
}
