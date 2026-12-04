import {create} from "zustand";
export type EmbeddedTitle={id:string;title:string};
export const useEmbeddedPlayer=create<{current:EmbeddedTitle|null;open:(id:string,title:string)=>void;close:()=>void}>(set=>({current:null,open:(id,title)=>set({current:{id,title}}),close:()=>set({current:null})}));
export function openEmbedded(id:string,title:string){useEmbeddedPlayer.getState().open(id,title);}
export const resumeKey=(id:string,part:number)=>"drlode.resume.v1."+id+"."+part;
export function validResume(raw:unknown,duration:number){const n=typeof raw==="string"&&raw.trim()?Number(raw):0;return Number.isFinite(n)&&n>=5&&Number.isFinite(duration)&&n<duration-15?n:0;}

/** Do not overwrite saved progress before metadata or after playback completes. */
export function resumeSnapshot(position:number,duration:number,ready:boolean,ended:boolean):string|null{
 if(!ready||ended||!Number.isFinite(position)||!Number.isFinite(duration)||duration<=0||position<0||position>duration)return null;
 return String(position);
}
