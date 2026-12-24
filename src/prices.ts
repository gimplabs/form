import type { Listing } from './data'

// Demo comparisons use the same starting price as the outfit estimate.
// The destinations are real searches, independent of the sample prices.
export function offersFor(item: Listing) {
  const terms = item.name
    .toLowerCase()
    .startsWith(item.brand.toLowerCase() + ' ')
    ? item.name
    : item.brand + ' ' + item.name
  const query = encodeURIComponent(terms)
  const stores = [
    {
      store: 'eBay',
      url: 'https://www.ebay.com/sch/i.html?_nkw=' + query + '&_sop=15',
    },
    { store: 'Depop', url: 'https://www.depop.com/search/?q=' + query },
    {
      store: 'Google Shopping',
      url: 'https://www.google.com/search?udm=28&q=' + query,
    },
  ]
  const start = item.name.length % stores.length
  return [0, 0.12, 0.25].map((markup, index) => ({
    ...stores[(start + index) % stores.length],
    price: item.price + Math.ceil(item.price * markup),
  }))
}
