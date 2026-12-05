import type {DetailVideo} from "../detail/detailBackend";
export type AudioStatus="italian"|"missing"|"unknown";
type VideoEvidence={analysed:boolean;streams:readonly Pick<DetailVideo["streams"][number],"kind"|"language"|"flags">[]};
const italian=/^(it|ita|italian|italiano)(-|$)/;
const names:Record<string,string>={english:"en",inglese:"en",french:"fr",francese:"fr",german:"de",tedesco:"de",spanish:"es",spagnolo:"es",japanese:"ja",giapponese:"ja",russian:"ru",russo:"ru",portuguese:"pt",portoghese:"pt"};
export function normalizeAudioLanguage(value:string):string|null{
 const lang=value.trim().toLowerCase().replace(/_/g,"-");
 if(italian.test(lang))return "it";
 if(Object.hasOwn(names,lang))return names[lang]!;
 if(!lang||/^(und|unknown|unk|mul|zxx|mis|undefined|un|xx)(-|$)/.test(lang))return null;
 return /^[a-z]{2,3}(?:-[a-z]{2,4})*$/.test(lang)?lang:null;
}
export function audioEvidence(videos:readonly VideoEvidence[]){
 let unknown=!videos.length,found=false;
 const languages=new Set<string>();
 for(const v of videos){
  if(!v.analysed){unknown=true;continue;}
  const audio=v.streams.filter(s=>s.kind==="audio"&&!s.flags.some(f=>/^(comment|commentary)$/i.test(f)));
  if(!audio.length){unknown=true;continue;}
  for(const a of audio){const lang=normalizeAudioLanguage(a.language);
   if(lang){languages.add(lang);if(lang==="it")found=true;}else unknown=true;
  }
 }
 const status:AudioStatus=found?"italian":unknown?"unknown":"missing";
 return {status,languages:[...languages].sort(),hasUnknown:unknown};
}
export function audioStatus(videos:readonly VideoEvidence[]):AudioStatus{return audioEvidence(videos).status;}
export const AUDIO_LABEL:Record<AudioStatus,string>={italian:"Audio italiano",missing:"Senza audio italiano",unknown:"Lingua da verificare"};
