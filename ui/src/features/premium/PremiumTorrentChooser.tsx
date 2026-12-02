import {useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {publicFilmSearch} from "../torrents/publicTorrentSources";

export function PremiumTorrentChooser({item}:{item:{title:string;originalTitle:string;year:string}}){
 const navigate=useNavigate();
 const [open,setOpen]=useState(false);
 const search=publicFilmSearch(item);
 return <Dialog open={open} onOpenChange={setOpen}
  trigger={<Button size="sm">Motori torrent</Button>}
  title="Motori torrent" description={item.title+(item.year?" ("+item.year+")":"")}
  footer={<Button onClick={()=>setOpen(false)}>Chiudi</Button>}>
  <p className="text-text-muted">Scegli dove andare. Nessun download viene avviato automaticamente.</p>
  <Button variant="primary" onClick={()=>{setOpen(false);void navigate({to:"/torrents/public-sources",search});}}>Cerca nelle fonti ufficiali</Button>
  {search.original&&<Button onClick={()=>{setOpen(false);void navigate({to:"/torrents/public-sources",search:{...search,q:search.original,original:search.q}});}}>Cerca il titolo originale</Button>}
  <Button onClick={()=>{setOpen(false);void navigate({to:"/torrents/engines"});}}>Gestisci i motori configurati</Button>
 </Dialog>;
}
