import type {DetailVideo} from "../detail/detailBackend";
export type AudioStatus="italian"|"missing"|"unknown";
export function audioStatus(videos:readonly {analysed:boolean;streams:readonly Pick<DetailVideo["streams"][number],"kind"|"language"|"flags">[]}[]):AudioStatus{
 let unknown=!videos.length,found=false;
 for(const v of videos){
  if(!v.analysed){unknown=true;continue;}
  const audio=v.streams.filter(s=>s.kind==="audio"&&!s.flags.includes("comment"));
  if(!audio.length){unknown=true;continue;}
  for(const a of audio){const lang=a.language.trim().toLowerCase().replace(/_/g,"-");
   if(/^(it|ita|italian|italiano)(-|$)/.test(lang))found=true;
   else if(!lang||/^(und|unknown|unk|mul|zxx|undefined)$/.test(lang))unknown=true;
  }
 }
 return found?"italian":unknown?"unknown":"missing";
}
export const AUDIO_LABEL:Record<AudioStatus,string>={italian:"Audio italiano",missing:"Senza audio italiano",unknown:"Lingua da verificare"};
