export const MAX_SUBTITLE_BYTES=2*1024*1024;
function stamp(raw:string):number|null{
 const m=/^(?:(\d{1,3}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/.exec(raw);
 if(!m)return null;
 return Number(m[1]??0)*3600000+Number(m[2])*60000+Number(m[3])*1000+Number(m[4]);
}
function vttStamp(ms:number){const pad=(n:number,width=2)=>String(n).padStart(width,"0");return pad(Math.floor(ms/3600000))+":"+pad(Math.floor(ms/60000)%60)+":"+pad(Math.floor(ms/1000)%60)+"."+pad(ms%1000,3);}
export function normalizeSubtitles(raw:string):{vtt:string;count:number}{
 if(raw.length>MAX_SUBTITLE_BYTES)throw Error("Sottotitoli troppo grandi.");
 const lines=raw.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").split(/\n[ \t]*\n/);
 const cues:string[]=[];
 for(const block of lines){
  const parts=block.split("\n");
  if(/^(WEBVTT|NOTE(?:\s|$)|STYLE(?:\s|$)|REGION(?:\s|$))/.test(parts[0]??""))continue;
  const index=parts.findIndex((line,i)=>i<2&&line.includes("-->"));
  if(index<0)continue;
  const m=/^\s*(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/.exec(parts[index]??"");
  if(!m)continue;
  const start=stamp(m[1]??""),end=stamp(m[2]??"");
  if(start===null||end===null||end<=start)continue;
  const text=parts.slice(index+1).join("\n").trim().replace(/<[^>\n]*>/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  if(!text)continue;
  cues.push(vttStamp(start)+" --> "+vttStamp(end)+"\n"+text);
  if(cues.length>10000)throw Error("Massimo 10.000 sottotitoli.");
 }
 if(!cues.length)throw Error("Nessuna battuta valida in formato SRT o WebVTT.");
 return {vtt:"WEBVTT\n\n"+cues.join("\n\n")+"\n",count:cues.length};
}
