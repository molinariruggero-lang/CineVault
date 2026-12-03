/** Bind each batch to the exact configuration generation used for its snapshot. */
export function createRoutingLease() {
 let address:string|null=null;
 let revision=0;
 function configure(next:string|null){address=next;revision++;}
 function capture(){
  if(!address)throw Error("Configura prima le destinazioni qBittorrent.");
  const target=address, stamp=revision;
  return {
   address:target,
   assertCurrent(){
    if(stamp!==revision||address!==target)throw Error("Configurazione qBittorrent cambiata: interrompi il lotto e verifica il client prima di riprovare.");
   },
  };
 }
 return {configure,capture,enabled:()=>address!==null};
}
