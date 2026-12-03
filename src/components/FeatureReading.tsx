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
            {t('划过的每一句，')}
            <br />
            {t('都能一步回到原文')}
          </>
        }
        lead={
          <>
            {t('PDF、电子书、网页一起读，')}
            <br className="sm:hidden" />
            {t('划线即卡片，点卡片跳回原句。')}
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
