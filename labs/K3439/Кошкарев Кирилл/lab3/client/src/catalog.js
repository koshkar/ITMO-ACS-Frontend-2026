export function filterFlats(flats, { place, type, min, max }) {
  return flats.filter(flat =>
    (!place || flat.district === place || flat.metro === place) &&
    (!type || type === flat.type) &&
    (min === '' || min == null || flat.price >= Number(min)) &&
    (max === '' || max == null || flat.price <= Number(max))
  )
}

export function sortFlats(flats, order) {
  const result = [...flats]
  if (order === 'cheap') result.sort((a, b) => a.price - b.price)
  if (order === 'expensive') result.sort((a, b) => b.price - a.price)
  if (order === 'area') result.sort((a, b) => b.area - a.area)
  return result
}
