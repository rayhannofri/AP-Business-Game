import type { Career } from './engine.ts'

export const outfits = {
 college: {
  era: 'The College Dropout', year: 2004, accent: '#e99746',
  description: 'Orange and blue rugby stripes, a green striped layer, blue denim, a gold chain, and a backpack.',
 },
 registration: {
  era: 'Late Registration', year: 2005, accent: '#ee83ae',
  description: 'A pink short-sleeve polo, white trousers, and gold wristwear.',
 },
 heartbreak: {
  era: '808s & Heartbreak', year: 2008, accent: '#e88983',
  description: 'A grey checked suit, white buttoned shirt, black sunglasses, and a red broken-heart brooch.',
 },
 donda: {
  era: 'Donda', year: 2021, accent: '#ef675f',
  description: 'An oversized red quilted puffer, matching trousers and boots, a dark face covering, and black gloves.',
 },
} as const

export type Outfit = keyof typeof outfits
export const outfitIds = Object.keys(outfits) as Outfit[]
export const defaultOutfit: Outfit = 'heartbreak'
export const isOutfit = (value: unknown): value is Outfit => typeof value==='string'&&Object.hasOwn(outfits,value)
export const hasWardrobe = (game:Career) => game.name==='Yeezy'&&game.mode!=='sandbox'
