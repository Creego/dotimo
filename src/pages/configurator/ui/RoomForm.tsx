import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'

import { type IRoomState, LIMITS, roomActions } from '@/entities/room'

import { Button, Input } from '@/shared/ui'

import styles from './ConfiguratorPage.module.scss'

const SIDES = ['width', 'length', 'height'] as const

export const RoomForm = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const size = useSelector((state: { room: IRoomState }) => {
    return state.room.size
  })
  const [draft, setDraft] = useState({ width: String(size.width), length: String(size.length), height: String(size.height) })
  const [submitted, setSubmitted] = useState(false)

  const value = (side: (typeof SIDES)[number]) => {
    return Number(draft[side].replace(',', '.'))
  }

  const error = (side: (typeof SIDES)[number]) => {
    const { min, max } = LIMITS[side]
    const valid = value(side) >= min && value(side) <= max

    return submitted && !valid ? t('configurator.range', { min, max }) : ''
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)

    const next = { width: value('width'), length: value('length'), height: value('height') }

    if (
      SIDES.every((side) => {
        return next[side] >= LIMITS[side].min && next[side] <= LIMITS[side].max
      })
    ) {
      dispatch(roomActions.resize(next))
    }
  }

  return (
    <form
      noValidate
      className={styles.configurator__row}
      onSubmit={submit}
    >
      {SIDES.map((side) => {
        return (
          <Input
            key={side}
            label={t(`configurator.${side}`)}
            value={draft[side]}
            error={error(side)}
            onChange={(next) => {
              setDraft({ ...draft, [side]: next })
            }}
          />
        )
      })}

      <Button
        type="submit"
        variant="secondary"
      >
        {t('configurator.apply')}
      </Button>
    </form>
  )
}
