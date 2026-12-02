import { useState } from 'react'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { OrganizeMock, type OrgState } from './mocks/OrganizeMock'

export function FeatureMindmap() {
  const [state, setState] = useState<OrgState>(() => (new URLSearchParams(location.search).get('org') === 'before' ? 'before' : 'after'))
  return (
    <div>
      <FeatureHead
        title={
          <>
            零散摘录，
            <br />
            一键理成脑图
          </>
        }
        lead={
          <>
            AI 先给出整理方案，逐条可改，
            <br className="sm:hidden" />
            满意了再应用。
          </>
        }
      />
      <Reveal className="stage stage-sky">
        <div className="mb-[22px] flex justify-center max-sm:pr-4">
          <div className="seg-toggle" role="group" aria-label="整理示例">
            <button type="button" aria-pressed={state === 'before'} onClick={() => setState('before')}>
              整理前
            </button>
            <button type="button" aria-pressed={state === 'after'} onClick={() => setState('after')}>
              整理后
            </button>
          </div>
        </div>
        <ScaledMock width={1064} height={640} minScale={0.52} focusX={state === 'after' ? 760 : 560}>
          <OrganizeMock state={state} />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
