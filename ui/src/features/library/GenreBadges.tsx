import { t } from "../../i18n/catalog";
import { genreTone,italianGenres } from "./libraryOverviewModel";
import "./genreBadges.css";
export function GenreBadges({genres,compact=false}:{genres:readonly string[];compact?:boolean}){
  const values=italianGenres(genres);
  if(!values.length)return <span className="text-(length:--fs-12) text-text-muted">{t("library.genre.unknown")}</span>;
  const visible=compact?values.slice(0,2):values;
  return <div className={compact?"cv-genre-list cv-genre-compact":"cv-genre-list"} title={values.join(" · ")}>
    {visible.map(g=><span key={g} className="cv-genre-badge" data-tone={genreTone(g)}>{g}</span>)}
    {compact&&values.length>2&&<span className="cv-genre-badge" data-tone="neutral" aria-label={values.slice(2).join(", ")}>+{values.length-2}</span>}
  </div>;
}
