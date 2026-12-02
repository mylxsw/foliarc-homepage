import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { StudySetMock } from './mocks/StudySetMock'

export function FeatureStudySet() {
  return (
    <div>
      <FeatureHead
        title={
          <>
            零散好文，
            <br />
            合成一个主题学习集
          </>
        }
        lead={
          <>
            收件箱里选几篇，一键合成学习集，
            <br className="sm:hidden" />
            顺手生成一张脑图。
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
