/** Official project pages, not scraped mirrors. These are directory records, not live peers. */
export type PublicCategory="Sistemi operativi"|"Giochi"|"Ricerca e dati"|"Film aperti";
export interface PublicTorrentSource {id:string;name:string;category:PublicCategory;url:string;description:string;keywords:string;distribution:"torrent"|"catalogo";}
export const PUBLIC_SOURCES:readonly PublicTorrentSource[]=[
 {id:"ubuntu",name:"Ubuntu",category:"Sistemi operativi",url:"https://ubuntu.com/download/alternative-downloads",description:"Immagini di installazione Desktop e Server distribuite dal progetto.",keywords:"linux canonical iso desktop server",distribution:"torrent"},
 {id:"debian",name:"Debian",category:"Sistemi operativi",url:"https://www.debian.org/CD/index.en.html",description:"Supporti di installazione ufficiali per varie architetture.",keywords:"linux iso amd64 arm",distribution:"torrent"},
 {id:"fedora",name:"Fedora",category:"Sistemi operativi",url:"https://fedoraproject.org/torrents/",description:"Pagina BitTorrent del Fedora Project.",keywords:"linux workstation server iso",distribution:"torrent"},
 {id:"arch",name:"Arch Linux",category:"Sistemi operativi",url:"https://archlinux.org/download/",description:"Download ufficiali, torrent e verifica della firma.",keywords:"linux iso rolling release",distribution:"torrent"},
 {id:"mint",name:"Linux Mint 22.3",category:"Sistemi operativi",url:"https://www.linuxmint.com/edition.php?id=327",description:"Pagina di una edizione con download diretto e torrent; non indica la versione più recente.",keywords:"linux mint zena iso",distribution:"torrent"},
 {id:"academic",name:"Academic Torrents",category:"Ricerca e dati",url:"https://academictorrents.com/browse.php",description:"Archivio scientifico distribuito; controlla la licenza del singolo dataset.",keywords:"dataset paper ricerca scientifica machine learning corsi",distribution:"catalogo"},
 {id:"0ad",name:"0 A.D.",category:"Giochi",url:"https://play0ad.com/download/win/",description:"Pagina di distribuzione del gioco di strategia open source.",keywords:"gioco strategia wildfire games windows",distribution:"catalogo"},
 {id:"xonotic",name:"Xonotic",category:"Giochi",url:"https://xonotic.org/download/",description:"Pagina di download del gioco arena open source.",keywords:"gioco fps arena sparatutto windows",distribution:"catalogo"},
 {id:"blender",name:"Blender Studio — Open Movies",category:"Film aperti",url:"https://studio.blender.org/films/",description:"Catalogo ufficiale dei film aperti; le modalità di distribuzione dipendono dal titolo.",keywords:"big buck bunny sintel tears of steel elephants dream spring hero animazione film cortometraggio",distribution:"catalogo"}
];
export const PUBLIC_CATEGORIES:readonly PublicCategory[]=["Sistemi operativi","Giochi","Ricerca e dati","Film aperti"];
function normalize(s:string){return s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();}
export function searchPublicSources(query:string,category:string,torrentOnly:boolean){
 const words=normalize(query).split(/\s+/).filter(Boolean);
 return PUBLIC_SOURCES.filter(p=>(!category||p.category===category)&&(!torrentOnly||p.distribution==="torrent")&&words.every(w=>normalize(p.name+" "+p.description+" "+p.keywords).includes(w)));
}
/** Imported public RSS metadata stays offline; no arbitrary links, magnets or credentials are read. */
export interface AcademicRecord {id:string;title:string;description:string;url:string;}
export function academicRecord(title:string,description:string,link:string):AcademicRecord|null{
 try{const u=new URL(link.trim());if(u.origin!=="https://academictorrents.com"||u.username||u.password||u.search||u.hash)return null;
 const match=/^\/details\/([a-f0-9]{40})\/?$/i.exec(u.pathname);
 if(!match||!title.trim())return null;const id=match[1]!.toLowerCase();return {id,title:title.trim().slice(0,300),description:description.trim().slice(0,1200),url:"https://academictorrents.com/details/"+id};}catch{return null;}
}
export function searchAcademic(rows:readonly AcademicRecord[],query:string){const words=normalize(query).split(/\s+/).filter(Boolean);return rows.filter(r=>words.every(w=>normalize(r.title+" "+r.description).includes(w)));}
export function readAcademicRss(raw:string):AcademicRecord[]{
 if(raw.length>16*1024*1024||/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error("XML troppo grande o con dichiarazioni non consentite.");
 const doc=new DOMParser().parseFromString(raw,"application/xml");
 if(doc.querySelector("parsererror")||doc.documentElement.localName!=="rss")throw Error("Feed RSS non valido.");
 const nodes=doc.querySelectorAll("channel > item");if(nodes.length>30000)throw Error("Massimo 30.000 record.");
 const found=new Map<string,AcademicRecord>();
 for(const node of Array.from(nodes)){const get=(key:string)=>node.querySelector(key)?.textContent??"";const item=academicRecord(get("title"),get("description"),get("link"));if(item)found.set(item.id,item);}
 return [...found.values()];
}

/** A title handoff carries metadata only; no tracker or download is selected. */
export function validatePublicSourcesSearch(raw:Record<string,unknown>):{q?:string;original?:string;year?:string;category?:PublicCategory}{
 const clean=(v:unknown)=>typeof v==="string"?v.trim().slice(0,300):"";
 const q=clean(raw.q),original=clean(raw.original),year=clean(raw.year);
 const category=PUBLIC_CATEGORIES.find(c=>c===raw.category);
 return {...(q?{q}:{}),...(original&&original!==q?{original}:{}),...(/^\d{4}$/.test(year)?{year}:{}),...(category?{category}:{})};
}
export function publicFilmSearch(title:{title:string;originalTitle:string;year:string}){
 return validatePublicSourcesSearch({q:title.title,original:title.originalTitle,year:title.year,category:"Film aperti"});
}
