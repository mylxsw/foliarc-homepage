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
            {t('几篇相关文章，')}
            <br />
            {t('合在一起深入读')}
          </>
        }
        lead={
          <>
            {t('从收件箱勾选几篇同主题文章，')}
            <br className="sm:hidden" />
            {t('自动归拢到同一个工作区，顺手生成总览脑图。')}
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
