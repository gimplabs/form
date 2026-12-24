import type { Listing } from './data'
const highRiskBrands = new Set([
  'acnestudios',
  'commedesgarcons',
  'yohjiyamamoto',
  'louisvuitton',
  'gucci',
  'prada',
  'chanel',
  'balenciaga',
  'dior',
  'hermes',
  'rickowens',
  'supreme',
  'arcteryx',
  'chromehearts',
  'maisonmargiela',
])
export const normalName = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
export const needsPhysicalReview = (x: Listing) =>
  highRiskBrands.has(normalName(x.brand)) || x.price >= 200
export const tradeEligible = (x: Listing) =>
  !x.sold &&
  x.trade &&
  (x.verified === 'Physical review' ||
    (!needsPhysicalReview(x) && x.verified === 'Photo reviewed'))
