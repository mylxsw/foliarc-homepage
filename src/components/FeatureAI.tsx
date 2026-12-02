import { useState } from 'react'
import { FeatureHead } from './FeatureHead'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { AssistantMock, type AiMode } from './mocks/AssistantMock'

export function FeatureAI() {
  const [mode, setMode] = useState<AiMode>(() => (new URLSearchParams(location.search).get('ai') === 'verify' ? 'verify' : 'chat'))
  return (
    <div>
      <FeatureHead
        title={
          <>
            读不懂、拿不准，
            <br />
            就地问 AI
          </>
        }
        lead={
          <>
            选中一段直接问，联网查证带出处，
            <br className="sm:hidden" />
            每句都能点回原文。
          </>
        }
      />
      <Reveal className="stage stage-peach">
        <div className="mb-[22px] flex justify-center max-sm:pr-4">
          <div className="seg-toggle" role="group" aria-label="AI 示例">
            <button type="button" aria-pressed={mode === 'chat'} onClick={() => setMode('chat')}>
              对话提问
            </button>
            <button type="button" aria-pressed={mode === 'verify'} onClick={() => setMode('verify')}>
              联网查证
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
