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
        title={
          <>
            {t('所有资料一处读，')}
            <br />
            {t('划线直接变卡片')}
          </>
        }
        lead={
          <>
            {t('PDF、电子书、网页不用来回切；')}
            <br className="sm:hidden" />
            {t('每张卡片都锚定原句，随时回看上下文。')}
          </>
        }
      />
      <Reveal className="stage stage-warm">
        <ScaledMock width={1064} height={540} minScale={0.52} focusX={720}>
          <ReadingMock />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
