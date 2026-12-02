export type License="open source"|"freeware";
export interface Program {id:string;name:string;category:string;publisher:string;description:string;license:License;url:string;}
export const PROGRAMS:readonly Program[]=[
 {id:"jellyfin",name:"Jellyfin",category:"Multimedia",publisher:"Jellyfin Project",description:"Server multimediale open source per la tua videoteca.",license:"open source",url:"https://jellyfin.org/downloads/"},
 {id:"vlc",name:"VLC",category:"Multimedia",publisher:"VideoLAN",description:"Riproduzione audio e video.",license:"open source",url:"https://www.videolan.org/vlc/"},
 {id:"libreoffice",name:"LibreOffice",category:"Ufficio",publisher:"The Document Foundation",description:"Documenti, fogli di calcolo e presentazioni.",license:"open source",url:"https://www.libreoffice.org/download/download-libreoffice/"},
 {id:"7zip",name:"7-Zip",category:"Compressione",publisher:"Igor Pavlov",description:"Gestione archivi compressi.",license:"open source",url:"https://www.7-zip.org/"},
 {id:"gimp",name:"GIMP",category:"Grafica",publisher:"GIMP Team",description:"Elaborazione delle immagini.",license:"open source",url:"https://www.gimp.org/downloads/"},
 {id:"blender",name:"Blender",category:"Grafica",publisher:"Blender Foundation",description:"Modellazione e animazione tridimensionale.",license:"open source",url:"https://www.blender.org/download/"},
 {id:"audacity",name:"Audacity",category:"Multimedia",publisher:"Audacity Team",description:"Registrazione e modifica audio.",license:"open source",url:"https://www.audacityteam.org/download/"},
 {id:"notepadpp",name:"Notepad++",category:"Sviluppo",publisher:"Notepad++ Team",description:"Editor di testo e codice.",license:"open source",url:"https://notepad-plus-plus.org/downloads/"},
 {id:"firefox",name:"Firefox",category:"Internet",publisher:"Mozilla",description:"Browser web.",license:"open source",url:"https://www.mozilla.org/firefox/"},
 {id:"obs",name:"OBS Studio",category:"Multimedia",publisher:"OBS Project",description:"Registrazione dello schermo e streaming.",license:"open source",url:"https://obsproject.com/download"},
 {id:"keepassxc",name:"KeePassXC",category:"Sicurezza",publisher:"KeePassXC Team",description:"Gestore locale di password.",license:"open source",url:"https://keepassxc.org/download/"},
 {id:"powertoys",name:"Microsoft PowerToys",category:"Utility",publisher:"Microsoft",description:"Strumenti di produttività per Windows.",license:"open source",url:"https://learn.microsoft.com/windows/powertoys/"},
 {id:"inkscape",name:"Inkscape",category:"Grafica",publisher:"Inkscape Project",description:"Editor di grafica vettoriale.",license:"open source",url:"https://inkscape.org/release/"}
];
export interface SavedProgram {id:string;name:string;category:string;installedVersion:string;rating:number|null;notes:string;}
export const SOFTWARE_STORE="cinevault.it.programs.v1";
const str=(v:unknown,n=200)=>typeof v==="string"?v.trim().slice(0,n):"";
export const norm=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
export function matches(text:string,query:string){return norm(query).split(/\s+/).every(w=>norm(text).includes(w));}
export function searchPrograms(query:string,category:string){return PROGRAMS.filter(p=>(!category||p.category===category)&&matches(p.name+" "+p.publisher+" "+p.category+" "+p.description+" "+p.id,query));}
export function parseSavedPrograms(raw:unknown):SavedProgram[]{
 if(!Array.isArray(raw)||raw.length>10000)throw Error("Raccolta non valida.");
 const found=new Map<string,SavedProgram>();
 for(const v of raw){if(!v||typeof v!=="object")continue;const r=v as Record<string,unknown>,id=str(r.id,200),name=str(r.name);if(!id||!name)continue;const rating=typeof r.rating==="number"&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5?r.rating:null;found.set(id,{id,name,category:str(r.category,80)||"Altro",installedVersion:str(r.installedVersion,80),rating,notes:str(r.notes,2000)});}
 return [...found.values()];
}
export function programBackup(rows:readonly SavedProgram[]):string{return JSON.stringify({schema:"cinevault-programs",version:1,items:rows},null,2);}
export function readProgramBackup(raw:unknown):SavedProgram[]{if(!raw||typeof raw!=="object"||!("schema" in raw)||raw.schema!=="cinevault-programs"||!("version" in raw)||raw.version!==1||!("items" in raw))throw Error("Backup non compatibile.");return parseSavedPrograms(raw.items);}

// Import an explicit user-created WinGet JSON export. Never execute commands or install packages.
export function readWingetExport(raw:unknown):SavedProgram[]{
 if(!raw||typeof raw!=="object")throw Error("Esportazione WinGet non valida.");
 const sources=(raw as Record<string,unknown>).Sources;if(!Array.isArray(sources)||sources.length>100)throw Error("Formato WinGet non riconosciuto.");
 const map=new Map<string,SavedProgram>();
 for(const source of sources){if(!source||typeof source!=="object"||!Array.isArray(source.Packages))throw Error("Origine WinGet non valida.");
 if(source.Packages.length>10000)throw Error("Esportazione WinGet troppo grande.");
 for(const pkg of source.Packages){if(!pkg||typeof pkg!=="object")throw Error("Pacchetto WinGet non valido.");const id=str(pkg.PackageIdentifier,160);if(!/^[A-Za-z0-9][A-Za-z0-9._+-]{0,159}$/.test(id))throw Error("Identificativo pacchetto non valido.");
 const key="winget:"+id.toLowerCase();const label=str(pkg.PackageName)||id;map.set(key,{id:key,name:label,category:"Altro",installedVersion:str(pkg.Version,80),rating:null,notes:"Importato da esportazione WinGet: "+id});if(map.size>10000)throw Error("Massimo 10.000 programmi.");}}
 return [...map.values()];
}
export function mergeProgramRows(current:readonly SavedProgram[],incoming:readonly SavedProgram[]):SavedProgram[]{
 const map=new Map(current.map(p=>[p.id,p]));for(const p of incoming)if(!map.has(p.id))map.set(p.id,p);
 if(map.size>10000)throw Error("Massimo 10.000 programmi: raccolta invariata.");
 return [...map.values()];
}
export function filterSavedPrograms(rows:readonly SavedProgram[],query:string,category:string,rating:string,sort:string){
 return rows.filter(p=>(!category||p.category===category)&&matches(p.name+" "+p.notes+" "+p.installedVersion,query)&&(!rating||(rating==="none"?p.rating===null:String(p.rating)===rating))).sort((a,b)=>sort==="rating"?(b.rating??0)-(a.rating??0)||a.name.localeCompare(b.name,"it"):a.name.localeCompare(b.name,"it"));
}

/** Reconcile versions from a fresh inventory; never overwrite ratings, categories or notes. */
export function reconcileWingetInventory(current:readonly SavedProgram[],incoming:readonly SavedProgram[]){
 const map=new Map(current.map(p=>[p.id,p]));let updated=0,added=0;
 for(const p of incoming){if(!p.id.startsWith("winget:"))throw Error("Inventario non valido.");const old=map.get(p.id);
 if(!old){map.set(p.id,p);added++;}else if(p.installedVersion&&old.installedVersion!==p.installedVersion){map.set(p.id,{...old,installedVersion:p.installedVersion});updated++;}}
 if(map.size>10000)throw Error("Massimo 10.000 programmi.");
 return {rows:[...map.values()],updated,added};
}
