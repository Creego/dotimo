import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'

import {
  bottom,
  CATALOG,
  estimate,
  FINISHES,
  type FinishId,
  type IItem,
  type IRoomState,
  ITEM_TYPES,
  itemSize,
  type PaintId,
  PAINTS,
  roomActions
} from '@/entities/room'

import { Button, Select } from '@/shared/ui'

import styles from './ConfiguratorPage.module.scss'
import { RoomForm } from './RoomForm'
import { useLocale } from '@/shared/i18n'

const STEP = 0.05
const MOVES = [
  ['moveLeft', '←', -STEP, 0],
  ['moveBack', '↑', 0, -STEP],
  ['moveFront', '↓', 0, STEP],
  ['moveRight', '→', STEP, 0]
] as const
const HEIGHTS = [
  ['moveUp', '⤒', STEP],
  ['moveDown', '⤓', -STEP]
] as const

export const Panel = () => {
  const { t } = useTranslation()
  const locale = useLocale()
  const dispatch = useDispatch()
  const room = useSelector((state: { room: IRoomState }) => {
    return state.room
  })
  const { surfaces, products, total } = estimate(room)
  const selected = room.items.find((item) => {
    return item.id === room.selected
  })
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 })

  const update = (item: IItem, patch: Partial<IItem>) => {
    dispatch(roomActions.update({ id: item.id, patch }))
  }

  const paints = Object.keys(PAINTS).map((id) => {
    return { value: id, label: t(`paints.${id}`) }
  })
  const finishes = Object.keys(FINISHES).map((id) => {
    return { value: id, label: t(`finishes.${id}`) }
  })

  const name = (item: IItem) => {
    const { w, d } = itemSize(item)

    return `${t(`items.${item.type}`)} ${Math.round(w * 100)}×${Math.round(d * 100)}`
  }

  return (
    <aside className={styles.configurator__panel}>
      <h1>{t('configurator.title')}</h1>

      {room.noSpace && (
        <p
          role="alert"
          className={styles.configurator__error}
        >
          {t('configurator.noSpace')}
        </p>
      )}

      <section>
        <h2>{t('configurator.room')}</h2>

        <RoomForm key={`${room.size.width}-${room.size.length}-${room.size.height}`} />

        <div className={styles.configurator__row}>
          {(['wall', 'floor'] as const).map((surface) => {
            return (
              <Select
                key={surface}
                label={t(`configurator.${surface}`)}
                options={finishes}
                value={room[surface]}
                onChange={(finish) => {
                  dispatch(roomActions.setFinish({ surface, finish: finish as FinishId }))
                }}
              />
            )
          })}
        </div>
      </section>

      <section>
        <h2>{t('configurator.lighting')}</h2>

        <Button
          size="small"
          variant={room.daylight ? 'primary' : 'secondary'}
          aria-pressed={room.daylight}
          onClick={() => {
            dispatch(roomActions.toggleDaylight())
          }}
        >
          {t('configurator.daylight')}
        </Button>

        <p className={styles.configurator__hint}>{t('configurator.lightingHint')}</p>
      </section>

      <section>
        <h2>{t('configurator.add')}</h2>

        <div className={styles.configurator__row}>
          {ITEM_TYPES.map((type) => {
            return (
              <Button
                key={type}
                size="small"
                variant="secondary"
                onClick={() => {
                  dispatch(roomActions.add({ id: crypto.randomUUID(), type }))
                }}
              >
                {t(`items.${type}`)}
              </Button>
            )
          })}
        </div>
      </section>

      <section>
        <h2>{t('configurator.items')}</h2>

        {room.items.length === 0 && <p className={styles.configurator__hint}>{t('configurator.empty')}</p>}

        <ul className={styles.configurator__row}>
          {room.items.map((item) => {
            return (
              <li key={item.id}>
                <Button
                  size="small"
                  variant={item.id === room.selected ? 'primary' : 'ghost'}
                  onClick={() => {
                    dispatch(roomActions.select(item.id))
                  }}
                >
                  {name(item)}
                </Button>
              </li>
            )
          })}
        </ul>

        {selected && (
          <div
            role="group"
            aria-label={name(selected)}
            className={styles.configurator__row}
          >
            {CATALOG[selected.type].sizes.length > 1 && (
              <Select
                label={t('configurator.size')}
                value={String(selected.size)}
                options={CATALOG[selected.type].sizes.map(({ w, d }, index) => {
                  return { value: String(index), label: `${Math.round(w * 100)}×${Math.round(d * 100)}` }
                })}
                onChange={(size) => {
                  update(selected, { size: Number(size) })
                }}
              />
            )}

            <Select
              label={t('configurator.body')}
              value={selected.body}
              options={paints}
              onChange={(body) => {
                update(selected, { body: body as PaintId })
              }}
            />

            {CATALOG[selected.type].hasFront && (
              <Select
                label={t('configurator.front')}
                value={selected.front}
                options={paints}
                onChange={(front) => {
                  update(selected, { front: front as PaintId })
                }}
              />
            )}

            {CATALOG[selected.type].light !== undefined && (
              <Button
                size="small"
                variant={selected.off ? 'secondary' : 'primary'}
                aria-pressed={!selected.off}
                onClick={() => {
                  update(selected, { off: !selected.off })
                }}
              >
                {t('configurator.lamp')}
              </Button>
            )}

            {MOVES.map(([key, arrow, dx, dz]) => {
              return (
                <Button
                  key={key}
                  size="small"
                  variant="secondary"
                  onClick={() => {
                    update(selected, { x: selected.x + dx, z: selected.z + dz })
                  }}
                >
                  <span aria-hidden="true">{arrow}</span>

                  <span className={styles.configurator__hidden}>{t(`configurator.${key}`)}</span>
                </Button>
              )
            })}

            {CATALOG[selected.type].y > 0 &&
              HEIGHTS.map(([key, arrow, dy]) => {
                return (
                  <Button
                    key={key}
                    size="small"
                    variant="secondary"
                    onClick={() => {
                      update(selected, { y: bottom(selected) + dy })
                    }}
                  >
                    <span aria-hidden="true">{arrow}</span>

                    <span className={styles.configurator__hidden}>{t(`configurator.${key}`)}</span>
                  </Button>
                )
              })}

            {!CATALOG[selected.type].onWall && (
              <Button
                size="small"
                variant="secondary"
                onClick={() => {
                  update(selected, { turn: (selected.turn + 1) % 4 })
                }}
              >
                {t('configurator.rotate')}
              </Button>
            )}

            <Button
              size="small"
              variant="danger"
              onClick={() => {
                dispatch(roomActions.remove(selected.id))
              }}
            >
              {t('configurator.remove')}
            </Button>
          </div>
        )}
      </section>

      <section>
        <h2>{t('configurator.estimate')}</h2>

        <table className={styles.configurator__estimate}>
          <tbody>
            {surfaces.map(({ surface, finish, area, price }) => {
              return (
                <tr key={surface}>
                  <th scope="row">
                    {t(`configurator.${surface}`)}: {t(`finishes.${finish}`)}, {t('configurator.area', { area: area.toFixed(1) })}
                  </th>

                  <td>{money.format(price)}</td>
                </tr>
              )
            })}

            {products.map(({ item, price }) => {
              return (
                <tr key={item.id}>
                  <th scope="row">{name(item)}</th>

                  <td>{money.format(price)}</td>
                </tr>
              )
            })}
          </tbody>

          <tfoot>
            <tr>
              <th scope="row">{t('configurator.total')}</th>

              <td>{money.format(total)}</td>
            </tr>
          </tfoot>
        </table>

        <p className={styles.configurator__hint}>{t('configurator.demoPrices')}</p>
      </section>

      <Button
        variant="ghost"
        onClick={() => {
          dispatch(roomActions.reset())
        }}
      >
        {t('configurator.reset')}
      </Button>
    </aside>
  )
}
