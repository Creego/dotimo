import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/shared/ui'

import styles from './ConfiguratorPage.module.scss'
import { Panel } from './Panel'
import { type ISceneHandle, Scene } from './Scene'

export const ConfiguratorPage = () => {
  const { t } = useTranslation()
  const scene = useRef<ISceneHandle>(null)

  return (
    <div className={styles.configurator}>
      <div className={styles.configurator__view}>
        <Scene
          handle={scene}
          label={t('configurator.view')}
        />

        <div className={styles.configurator__snapshot}>
          <Button
            onClick={() => {
              scene.current?.snapshot()
            }}
          >
            {t('configurator.snapshot')}
          </Button>
        </div>
      </div>

      <Panel />
    </div>
  )
}
