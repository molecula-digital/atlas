import { isStartupLike } from '@/config'
import type { StepProps } from './types'
import { StepHeading } from './StepHeading'
import {
  CommunityDetailFields,
  PersonDetailFields,
  SectorField,
  StartupDetailFields,
} from './DetailFields'

export default function StepDetails({ state, setField }: StepProps) {
  const { entryType } = state
  const props = { state, setField }

  return (
    <div>
      <StepHeading
        title="Detalles"
        description={
          entryType === 'person'
            ? 'Información sobre tu perfil profesional. Todos opcionales.'
            : entryType === 'community'
              ? 'Información sobre tu comunidad. Todos opcionales.'
              : 'Campos específicos según el tipo de registro. Todos opcionales.'
        }
      />
      <div className="space-y-5">
        <SectorField {...props} />
        {isStartupLike(entryType as string) && (
          <StartupDetailFields {...props} />
        )}
        {entryType === 'community' && <CommunityDetailFields {...props} />}
        {entryType === 'person' && <PersonDetailFields {...props} />}
      </div>
    </div>
  )
}
