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
        step={`03 · ${t('开展研究')}`}
        title={t('关掉通知，就能专心读书吗？')}
        lead={t('从收件箱选三篇长文，合成一个专题。一篇说要关掉提醒，另一篇却说静音后依然分心。点开摘录，对照两位作者的经历。')}
      />
      <Reveal className="stage stage-plum">
        <ScaledMock width={1064} height={560} minScale={0.52} focusX={640}>
          <StudySetMock />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
