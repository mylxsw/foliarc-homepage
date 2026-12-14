import { usePreferences } from '../lib/preferences'
import { useEffect, useState } from 'react'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { Download } from 'lucide-react'
import { OrganizeMock, sampleOutline, type OrgState } from './mocks/OrganizeMock'

export function FeatureMindmap() {
  const { t, language } = usePreferences()
  const [state, setState] = useState<OrgState>('after')
  useEffect(() => {
    if (new URLSearchParams(location.search).get('org') === 'before') setState('before')
  }, [])
  return (
    <div>
      <FeatureHead
        step={`04 · ${t('形成输出')}`}
        title={t('从脑图到写作提纲')}
        lead={t('写《被打断后，怎么接着读》时，先让 AI 把摘录归类。调整好顺序，把脑图导出为 Markdown，就能按提纲接着写。')}
      />
      <Reveal className="mt-4 text-center">
        <a
          className="inline-flex items-center gap-2 py-1 text-[15px] font-semibold text-brand-ink underline-offset-4 hover:underline"
          download={`foliarc-${language}.md`}
          href={`data:text/markdown;charset=utf-8,${encodeURIComponent(sampleOutline(language))}`}
        >
          <Download size={16} aria-hidden />
          {t('下载示例提纲')} (.md)
        </a>
      </Reveal>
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
        <ScaledMock width={1064} height={640} minScale={0.64} focusX={state === 'after' ? 235 : 700}>
          <OrganizeMock state={state} />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
