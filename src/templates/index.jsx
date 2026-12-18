import { queenHeartsTemplate } from './queenHearts.jsx'
import { receiptTemplate } from './receipt.jsx'
import { polaroidCamTemplate } from './polaroidCam.jsx'
import { magazineTemplate } from './magazine.jsx'
import { theaterTicketTemplate } from './theaterTicket.jsx'
import { musicPlayerTemplate } from './musicPlayer.jsx'
import { vintagePolaroidTemplate } from './vintagePolaroid.jsx'

function ClassicThumb() {
  return (
    <div className="w-10 h-full border-2 border-ink bg-white flex flex-col overflow-hidden">
      <div className="h-2.5 bg-ink" />
      <div className="flex-1 p-1 flex flex-col gap-1">
        <div className="flex-1 bg-ink/10 border border-ink/40" />
        <div className="flex-1 bg-ink/10 border border-ink/40" />
      </div>
    </div>
  )
}

export const STRIP_TEMPLATES = [
  {
    id: 'none',
    name: 'CLASSIC',
    Component: null,
    renderCanvas: null,
    Thumb: ClassicThumb,
  },
  queenHeartsTemplate,
  receiptTemplate,
  polaroidCamTemplate,
  magazineTemplate,
  theaterTicketTemplate,
  musicPlayerTemplate,
  vintagePolaroidTemplate,
]

export function getTemplateById(id) {
  return STRIP_TEMPLATES.find((t) => t.id === id) || STRIP_TEMPLATES[0]
}
