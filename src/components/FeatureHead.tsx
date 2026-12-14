import { Reveal } from './Reveal'

export function FeatureHead({ step, title, lead }: { step: string; title: string; lead: string }) {
  return (
    <Reveal className="text-center">
      <p className="mb-3 text-sm font-semibold text-brand-ink">{step}</p>
      <h2 className="h2 text-balance [word-break:keep-all] wrap-anywhere">{title}</h2>
      <p className="lead mx-auto mt-4 max-w-[620px] text-balance">{lead}</p>
    </Reveal>
  )
}
