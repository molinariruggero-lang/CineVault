import {useNavigate} from "@tanstack/react-router";
import {Button} from "../../components/Button";
import {premiumTorrentSearch} from "./premiumTorrentSearch";
import type {PremiumTorrentItem} from "./premiumTorrentSearch";

export function PremiumTorrentChooser({item}:{item:PremiumTorrentItem}){
 const navigate=useNavigate();
 return <Button size="sm" onClick={()=>void navigate({to:"/torrents",search:premiumTorrentSearch(item)})}>Cerca torrent</Button>;
}
