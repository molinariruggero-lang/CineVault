import {useState} from "react";
import { Film } from "lucide-react";
export function CataloguePoster({url,title}:{url:string;title:string}) {
  const [failedUrl,setFailedUrl]=useState<string|null>(null);
  return <div className="relative flex aspect-[2/3] items-center justify-center overflow-hidden rounded bg-surface-card text-text-muted">
    {url&&failedUrl!==url?<img src={url} alt={"Locandina di "+title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={()=>setFailedUrl(url)}/>:<div className="flex flex-col items-center gap-2 p-2 text-center"><Film size={32}/><span>Locandina non disponibile</span></div>}
  </div>;
}
