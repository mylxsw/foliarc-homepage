import { usePreferences } from '../lib/preferences'
import { useEffect, useState } from 'react'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { OrganizeMock, type OrgState } from './mocks/OrganizeMock'

export function FeatureMindmap() {
  const { t } = usePreferences()
  const [state, setState] = useState<OrgState>('after')
  useEffect(() => {
    if (new URLSearchParams(location.search).get('org') === 'before') setState('before')
  }, [])
  return (
    <div>
      <FeatureHead
        title={
          <>
            {t('碎片笔记太乱？')}
            <br />
            {t('让 AI 帮你理成脑图')}
          </>
        }
        lead={
          <>
            {t('自动归类生成结构，')}
            <br className="sm:hidden" />
            {t('觉得哪里不对随时微调，满意了再落盘。')}
          </>
        }
      />
      <Reveal className="stage stage-sky">
        <div className="mb-[22px] flex justify-center max-sm:pr-4">
          <div className="seg-toggle" role="group" aria-label={t('整理示例')}>
            <button type="button" aria-pressed={state === 'before'} onClick={() => setState('before')}>
              {t('整理前')}
            </button>
            <button type="button" aria-pressed={state === 'after'} onClick={() => setState('after')}>
              {t('整理后')}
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
