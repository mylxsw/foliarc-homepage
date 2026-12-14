import { usePreferences } from '../lib/preferences'
import { useEffect, useState } from 'react'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { AssistantMock, type AiMode } from './mocks/AssistantMock'

export function FeatureAI() {
  const { t } = usePreferences()
  const [mode, setMode] = useState<AiMode>('chat')
  useEffect(() => {
    if (new URLSearchParams(location.search).get('ai') === 'verify') setMode('verify')
  }, [])
  return (
    <div>
      <FeatureHead
        step={`01 · ${t('理解复杂内容')}`}
        title={t('回完消息，为什么读不进书了？')}
        lead={t('在 PDF 里读到“注意残留”，选中它，请 AI 举个生活中的例子。遇到拿不准的数字，还能联网查证，看看原始出处怎么说。')}
      />
      <Reveal className="stage stage-peach">
        <div className="mb-[22px] flex justify-center max-sm:pr-4">
          <div className="seg-toggle" role="group" aria-label={t('AI 示例')}>
            <button type="button" aria-pressed={mode === 'chat'} onClick={() => setMode('chat')}>
              {t('对话提问')}
            </button>
            <button type="button" aria-pressed={mode === 'verify'} onClick={() => setMode('verify')}>
              {t('联网查证')}
            </button>
          </div>
        </div>
        <ScaledMock width={1064} height={720} minScale={0.52} focusX={880}>
          <AssistantMock mode={mode} />
        </ScaledMock>
      </Reveal>
    </div>
  )
}
