import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import styles from './ConfiguratorPage.module.scss'

/**
 * Frames per second the browser manages to produce. Not the number of scene renders:
 * the scene is redrawn only on changes, so that would read 0 while nothing moves.
 */
export const FpsCounter = () => {
  const { t } = useTranslation()
  const [fps, setFps] = useState<number | null>(null)

  useEffect(() => {
    let frames = 0
    let since = performance.now()

    const tick = (now: number) => {
      frames++

      if (now - since >= 500) {
        setFps(Math.round((frames * 1000) / (now - since)))
        frames = 0
        since = now
      }

      request = requestAnimationFrame(tick)
    }

    let request = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(request)
    }
  }, [])

  return <div className={styles.configurator__fps}>{t('configurator.fps', { fps: fps ?? '–' })}</div>
}
