import { CATALOG, FINISHES } from './catalog'
import { itemSize } from './geometry'
import type { IRoomState } from './room'

export const estimate = ({ size, wall, floor, items }: Pick<IRoomState, 'floor' | 'items' | 'size' | 'wall'>) => {
  const openings = items.reduce((sum, item) => {
    const { w, h } = itemSize(item)

    return CATALOG[item.type].onWall ? sum + w * h : sum
  }, 0)
  // shortcut: no windows, only doors are cut out of the walls
  const areas = { wall: 2 * (size.width + size.length) * size.height - openings, floor: size.width * size.length }
  const surfaces = (['wall', 'floor'] as const).map((surface) => {
    const finish = surface === 'wall' ? wall : floor

    return { surface, finish, area: areas[surface], price: Math.round(areas[surface] * FINISHES[finish].price) }
  })
  const products = items.map((item) => {
    return { item, ...itemSize(item) }
  })
  const total = [...surfaces, ...products].reduce((sum, line) => {
    return sum + line.price
  }, 0)

  return { surfaces, products, total }
}
