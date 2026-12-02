export const PLAYBACK_RATES=[0.5,0.75,1,1.25,1.5,2] as const;
export type PlayerPreferences={volume:number;muted:boolean;rate:number};
export const DEFAULT_PLAYER:PlayerPreferences={volume:1,muted:false,rate:1};
export const PLAYER_PREFERENCES_KEY="drlode.player.preferences.v1";
export function clampVolume(n:number){return Number.isFinite(n)?Math.min(1,Math.max(0,n)):1;}
export function readPlayerPreferences(raw:string|null):PlayerPreferences{
 try{const p=JSON.parse(raw??"null");if(!p||typeof p!=="object")return {...DEFAULT_PLAYER};
 return {volume:typeof p.volume==="number"?clampVolume(p.volume):1,muted:p.muted===true,rate:typeof p.rate==="number"&&PLAYBACK_RATES.some(r=>r===p.rate)?p.rate:1};}catch{return {...DEFAULT_PLAYER};}
}
export function seekTarget(current:number,delta:number,duration:number){
 if(!Number.isFinite(duration)||duration<=0)return null;
 if(!Number.isFinite(current)||!Number.isFinite(delta))return null;
 return Math.min(duration,Math.max(0,current+delta));
}
export function resumePart(raw:string|null,count:number){
 if(raw===null||!raw.trim()||!Number.isSafeInteger(count)||count<=0)return 0;
 const n=Number(raw);return Number.isSafeInteger(n)&&n>=0&&n<count?n:0;
}
export function partKey(id:string){return "drlode.resume.part.v1."+id;}
export function isShortcutTarget(target:EventTarget|null){
 return target instanceof Element&&!!target.closest("input,textarea,select,button,a,[contenteditable=true],[role=button],video");
}
