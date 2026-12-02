import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

export function FeatureHead({ title, lead }: { title: ReactNode; lead: ReactNode }) {
  return (
    <Reveal className="text-center">
      <h2 className="h2">{title}</h2>
      <p className="lead mx-auto mt-4 max-w-[620px]">{lead}</p>
    </Reveal>
  )
}
