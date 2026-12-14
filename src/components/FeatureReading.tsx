import { usePreferences } from '../lib/preferences'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { ReadingMock } from './mocks/ReadingMock'

export function FeatureReading() {
  const { t } = usePreferences()
  return (
    <div>
      <FeatureHead
        step={`02 · ${t('组织知识')}`}
        title={t('把划线整理成脑图')}
        lead={t('读电子书时，划下“用自己的话重说一遍”，把生成的卡片放到“检验理解”下面。下次阅读被打断，就试着复述上一段。')}
      />
      <Reveal className="stage stage-warm">
        <ScaledMock width={1064} height={540} minScale={0.52} focusX={720}>
          <ReadingMock />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
