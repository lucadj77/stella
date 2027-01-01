import VideoButton from '../components/VideoButton'
import { useCurrentVideos } from '../videoScreen'
import { lazy } from 'react'

// I componenti di servizio di App e dei suoi pezzi.
// finestre usate di rado: si caricano la prima volta che si aprono (la versione web parte prima)
export const ExportDialog = lazy(() => import('../export/ExportDialog'))
export const PageDocumentExport = lazy(() => import('../export/PageDocumentExport'))

/** L'icona play della barra in alto: i video della schermata aperta */
export function ScreenVideoButton(): React.JSX.Element | null {
  const spots = useCurrentVideos()
  return spots.length ? <VideoButton spots={spots} className="header-video" /> : null
}
