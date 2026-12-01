import { TorrentSourcesSection } from "../settings/TorrentSourcesSection";
import { TorrentsViewSwitch } from "./TorrentsViewSwitch";
export function EnginesPage() {
  return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label="Motori di ricerca">
    <div className="flex flex-wrap items-center gap-3"><TorrentsViewSwitch value="engines"/><h1 className="text-text">Motori di ricerca</h1></div>
    <p className="text-text-muted">Gestisci i motori già supportati, verifica lo stato effettivo e configura il tuo servizio Torznab compatibile. Le fonti non vengono attivate automaticamente.</p>
    <div className="min-h-0 flex-1 overflow-auto"><TorrentSourcesSection/></div>
  </section>;
}
