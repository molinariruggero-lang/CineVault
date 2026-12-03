//! Local Jellyfin bridge: fixed endpoints and loopback only, no shell or arbitrary requests.
use reqwest::{Client, Url, RequestBuilder};
use serde_json::{Value,json};
use std::time::Duration;
use std::sync::Mutex;
static SESSION: Mutex<Option<(String,String)>> = Mutex::new(None);
const SERVICE:&str="app.cinevault.jellyfin.local.v1";
fn local_base(raw:&str)->Result<String,String>{
 let u=Url::parse(raw.trim()).map_err(|_|"Indirizzo non valido.".to_owned())?;
 if u.scheme()!="http" || !matches!(u.host_str(),Some("localhost"|"127.0.0.1")) || !u.username().is_empty() || u.password().is_some() || u.query().is_some() || u.fragment().is_some() || u.path()!="/" {return Err("Usa un indirizzo HTTP locale, senza percorsi o credenziali.".into());}
 Ok(format!("http://127.0.0.1:{}",u.port_or_known_default().unwrap_or(80)))
}
fn valid_id(id:&str)->bool{(32..=36).contains(&id.len())&&id.bytes().all(|b|b.is_ascii_hexdigit()||b==b'-')}
fn valid_token(t:&str)->bool{(8..=512).contains(&t.len())&&t.bytes().all(|b|b.is_ascii_alphanumeric()||matches!(b,b'.'|b'_'|b'-'|b'~'))}
fn header(device:&str,token:Option<&str>)->Result<String,String>{
 if !valid_id(device)||token.is_some_and(|t|!valid_token(t)){return Err("Identificativo o token non valido.".into());}
 let mut s=format!("MediaBrowser Client=\"Dr.Lode Videoteca\", Device=\"Desktop\", DeviceId=\"{device}\", Version=\"5.0.0\"");
 if let Some(t)=token{s.push_str(&format!(", Token=\"{t}\""));}
 Ok(s)
}
fn client()->Result<Client,String>{Client::builder().no_proxy().redirect(reqwest::redirect::Policy::none()).timeout(Duration::from_secs(12)).build().map_err(|_|"Connessione locale non disponibile.".into())}
async fn answer(req:RequestBuilder)->Result<Value,String>{
 let mut res=req.send().await.map_err(|_|"Server Jellyfin non raggiungibile.".to_owned())?;
 let status=res.status().as_u16();if !(200..300).contains(&status){return Err(format!("Jellyfin: HTTP {status}."));}
 let mut body=Vec::new();while let Some(chunk)=res.chunk().await.map_err(|_|"Risposta non leggibile.".to_owned())?{if body.len()+chunk.len()>4*1024*1024{return Err("Risposta troppo grande.".into());}body.extend_from_slice(&chunk);}
 if body.is_empty(){return Ok(Value::Null);}serde_json::from_slice(&body).map_err(|_|"Risposta Jellyfin non valida.".into())
}
fn credential(base:&str,device:&str)->Result<keyring::Entry,String>{keyring::Entry::new(SERVICE,&format!("{base}/{device}")).map_err(|_|"Archivio credenziali non disponibile.".into())}
fn token(base:&str,device:&str)->Result<String,String>{
 let key=format!("{base}/{device}");
 {let guard=SESSION.lock().map_err(|_|"Sessione non disponibile.")?;if let Some((id,t))=guard.as_ref(){if id==&key&&valid_token(t){return Ok(t.clone());}}}
 let t=credential(base,device)?.get_password().map_err(|_|"Accedi a Jellyfin per continuare.".to_owned())?;
 if !valid_token(&t){return Err("Sessione non valida.".into());}Ok(t)
}
async fn probe(c:&Client,base:&str)->Result<Value,String>{
 let v=answer(c.get(format!("{base}/System/Info/Public"))).await?;
 if v["ProductName"].as_str()!=Some("Jellyfin Server"){return Err("Server non identificato come Jellyfin.".into());}
 Ok(json!({"name":v["ServerName"],"version":v["Version"]}))
}
fn endpoint_with_query(base:&str,path:&str,pairs:&[(&str,&str)])->Result<Url,String>{
 let mut url=Url::parse(&format!("{base}{path}")).map_err(|_|"Indirizzo Jellyfin non valido.".to_owned())?;
 {let mut q=url.query_pairs_mut();for (k,v) in pairs{q.append_pair(k,v);}}
 Ok(url)
}
async fn snapshot(c:&Client,base:&str,device:&str,t:&str)->Result<Value,String>{
 let h=header(device,Some(t))?;
 let user=answer(c.get(format!("{base}/Users/Me")).header("Authorization",&h)).await?;
 let id=user["Id"].as_str().filter(|s|valid_id(s)).ok_or("Utente non identificato.")?;
 let views=answer(c.get(endpoint_with_query(base,"/UserViews",&[("userId",id)])?).header("Authorization",&h)).await?;
 let libraries=views["Items"].as_array().ok_or("Librerie non valide.")?.iter().take(500).filter_map(|v|{let id=v["Id"].as_str()?;if !valid_id(id){return None;}Some(json!({"id":id,"name":v["Name"],"type":v["CollectionType"]}))}).collect::<Vec<_>>();
 let resume=answer(c.get(endpoint_with_query(base,"/UserItems/Resume",&[("userId",id),("limit","30"),("includeItemTypes","Movie,Episode")])?).header("Authorization",&h)).await;
 let (titles,warning)=match resume{Ok(v)=>(v["Items"].as_array().into_iter().flatten().take(30).filter_map(|v|{let id=v["Id"].as_str()?;if !valid_id(id){return None;}Some(json!({"id":id,"name":v["Name"],"series":v["SeriesName"],"positionTicks":v["UserData"]["PlaybackPositionTicks"],"runtimeTicks":v["RunTimeTicks"]}))}).collect::<Vec<_>>(),None),Err(e)=>(Vec::new(),Some(e))};
 Ok(json!({"user":user["Name"],"libraries":libraries,"resume":titles,"resumeWarning":warning}))
}
/// Detects the local Jellyfin server without credentials.
#[tauri::command]
#[specta::specta]
pub async fn jellyfin_local_probe(address:String)->Result<String,String>{let base=local_base(&address)?;Ok(probe(&client()?,&base).await?.to_string())}
/// Authenticates locally; returns metadata, never a password or access token.
#[tauri::command]
#[specta::specta]
pub async fn jellyfin_local_login(address:String,device:String,username:String,password:String,remember:bool)->Result<String,String>{
 let base=local_base(&address)?;let h=header(&device,None)?;
 if username.trim().is_empty()||username.len()>200||password.len()>1024{return Err("Credenziali non valide.".into());}
 let c=client()?;probe(&c,&base).await?;
 let result=answer(c.post(format!("{base}/Users/AuthenticateByName")).header("Authorization",h).header("Content-Type","application/json").body(json!({"Username":username,"Pw":password}).to_string())).await?;
 let t=result["AccessToken"].as_str().filter(|t|valid_token(t)).ok_or("Token non valido.")?.to_owned();
 let data=snapshot(&c,&base,&device,&t).await?;
 let saved=if remember{credential(&base,&device).and_then(|e|e.set_password(&t).map_err(|_|"Salvataggio non riuscito.".into())).is_ok()}else{if let Ok(e)=credential(&base,&device){let _=e.delete_credential();}false};
 *SESSION.lock().map_err(|_|"Sessione non disponibile.")?=Some((format!("{base}/{device}"),t));
 Ok(json!({"data":data,"remembered":saved}).to_string())
}
/// Reads the authenticated user's libraries and resume state.
#[tauri::command]
#[specta::specta]
pub async fn jellyfin_local_snapshot(address:String,device:String)->Result<String,String>{let base=local_base(&address)?;header(&device,None)?;let t=token(&base,&device)?;Ok(snapshot(&client()?,&base,&device,&t).await?.to_string())}
fn browse_url(base:&str,user:&str,parent:&str,start:u32,query:&str,kind:&str,sort:&str)->Result<Url,String>{
 if !valid_id(user)||!valid_id(parent)||start>100000||query.chars().count()>200{return Err("Parametri libreria non validi.".into());}
 let types=match kind{"all"=>"Movie,Series","Movie"=>"Movie","Series"=>"Series",_=>return Err("Tipo non valido.".into())};
 let order=match sort{"name"=>"SortName","recent"=>"DateCreated","year"=>"ProductionYear,SortName",_=>return Err("Ordinamento non valido.".into())};
 let offset=start.to_string();
 let mut pairs=vec![("userId",user),("parentId",parent),("recursive","true"),("includeItemTypes",types),("sortBy",order),("startIndex",offset.as_str()),("limit","100")];
 if sort!="name"{pairs.push(("sortOrder","Descending"));}
 if !query.trim().is_empty(){pairs.push(("searchTerm",query.trim()));}
 endpoint_with_query(base,"/Items",&pairs)
}
/// Reads a page using the existing native session; no token leaves the native process.
#[tauri::command]
#[specta::specta]
pub async fn jellyfin_local_browse(address:String,device:String,parent:String,start:u32,query:String,kind:String,sort:String)->Result<String,String>{
 let base=local_base(&address)?;header(&device,None)?;let t=token(&base,&device)?;let h=header(&device,Some(&t))?;let c=client()?;
 let user=answer(c.get(format!("{base}/Users/Me")).header("Authorization",&h)).await?;
 let id=user["Id"].as_str().filter(|s|valid_id(s)).ok_or("Utente non identificato.")?;
 let url=browse_url(&base,id,&parent,start,&query,&kind,&sort)?;
 let views=answer(c.get(endpoint_with_query(&base,"/UserViews",&[("userId",id)])?).header("Authorization",&h)).await?;
 if !views["Items"].as_array().is_some_and(|items|items.iter().any(|v|v["Id"].as_str()==Some(parent.as_str()))){return Err("Libreria non disponibile per questo utente.".into());}
 let page=answer(c.get(url).header("Authorization",&h)).await?;
 let items=page["Items"].as_array().filter(|items|items.len()<=100).ok_or("Risposta titoli non valida.")?;
 let safe:Vec<Value>=items.iter().map(|v|json!({"Id":v["Id"],"Name":v["Name"],"Type":v["Type"],"ProductionYear":v["ProductionYear"]})).collect();
 Ok(json!({"Items":safe,"TotalRecordCount":page["TotalRecordCount"]}).to_string())
}
/// Requests a scan only after explicit user action; server permissions apply.
#[tauri::command]
#[specta::specta]
pub async fn jellyfin_local_refresh(address:String,device:String)->Result<(),String>{let base=local_base(&address)?;header(&device,None)?;let t=token(&base,&device)?;answer(client()?.post(format!("{base}/Library/Refresh")).header("Authorization",header(&device,Some(&t))?)).await?;Ok(())}
/// Removes this app's local credential.
#[tauri::command]
#[specta::specta]
pub fn jellyfin_local_forget(address:String,device:String)->Result<(),String>{let base=local_base(&address)?;header(&device,None)?;*SESSION.lock().map_err(|_|"Sessione non disponibile.")?=None;match credential(&base,&device)?.delete_credential(){Ok(())|Err(keyring::Error::NoEntry)=>Ok(()),Err(_)=>Err("Impossibile rimuovere la credenziale protetta.".into())}}
#[cfg(test)]
mod tests{
 use super::*;
 #[test]fn local_only(){assert_eq!(local_base("http://localhost:8096").unwrap(),"http://127.0.0.1:8096");for s in ["http://192.168.1.1:8096","http://localhost@evil.test","http://localhost:8096/web","http://localhost:8096/?token=x"]{assert!(local_base(s).is_err());}}
 #[test]fn query_parameters_are_encoded(){
 let url=endpoint_with_query("http://127.0.0.1:8096","/UserItems/Resume",&[("userId","0123456789abcdef0123456789abcdef"),("limit","30"),("includeItemTypes","Movie,Episode")]).unwrap();
 assert_eq!(url.path(),"/UserItems/Resume");
 let pairs=url.query_pairs().collect::<std::collections::BTreeMap<_,_>>();
 assert_eq!(pairs.get("limit").map(|v|v.as_ref()),Some("30"));
 assert_eq!(pairs.get("includeItemTypes").map(|v|v.as_ref()),Some("Movie,Episode"));
 }
 #[test]fn native_browse_scope(){
 let id="0123456789abcdef0123456789abcdef";
 let u=browse_url("http://127.0.0.1:8096",id,id,100,"Città & mare","Series","recent").unwrap();
 let p=u.query_pairs().collect::<std::collections::BTreeMap<_,_>>();
 assert_eq!(u.path(),"/Items");assert_eq!(p.get("searchTerm").map(|v|v.as_ref()),Some("Città & mare"));assert_eq!(p.get("includeItemTypes").map(|v|v.as_ref()),Some("Series"));assert_eq!(p.get("parentId").map(|v|v.as_ref()),Some(id));
 assert!(browse_url("http://127.0.0.1:8096",id,"../bad",0,"","all","name").is_err());
 assert!(browse_url("http://127.0.0.1:8096",id,id,100001,"","all","name").is_err());
 }
 #[test]fn safe_header(){let id="0123456789abcdef0123456789abcdef";assert!(header(id,Some("abc12345")).is_ok());assert!(header(id,Some("bad\"token")).is_err());assert!(header("bad",None).is_err());}
}
