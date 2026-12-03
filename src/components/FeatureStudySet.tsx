import { usePreferences } from '../lib/preferences'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { StudySetMock } from './mocks/StudySetMock'

export function FeatureStudySet() {
  const { t } = usePreferences()
  return (
    <div>
      <FeatureHead
        title={
          <>
            {t('零散好文，')}
            <br />
            {t('合成一个主题学习集')}
          </>
        }
        lead={
          <>
            {t('收件箱里选几篇，一键合成学习集，')}
            <br className="sm:hidden" />
            {t('顺手生成一张脑图。')}
          </>
        }
      />
      <Reveal className="stage stage-plum">
        <ScaledMock width={1064} height={560} minScale={0.52} focusX={640}>
          <StudySetMock />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
