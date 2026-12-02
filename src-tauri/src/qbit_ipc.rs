//! Authenticated local qBittorrent WebUI connection on the user's own computer.
use reqwest::{Client, Url};
use serde_json::{Value,json};
use std::sync::Mutex;
use std::time::Duration;
static SESSION:Mutex<Option<(String,String)>>=Mutex::new(None);
fn base(raw:&str)->Result<String,String>{
 let u=Url::parse(raw.trim()).map_err(|_|"Indirizzo non valido.")?;
 if u.scheme()!="http"||!matches!(u.host_str(),Some("localhost"|"127.0.0.1"))||u.path()!="/"||!u.username().is_empty()||u.password().is_some()||u.query().is_some()||u.fragment().is_some(){return Err("Usa l'indirizzo WebUI locale, senza percorsi o credenziali.".into());}
 Ok(format!("http://127.0.0.1:{}",u.port_or_known_default().unwrap_or(80)))
}
fn client()->Result<Client,String>{Client::builder().no_proxy().redirect(reqwest::redirect::Policy::none()).timeout(Duration::from_secs(12)).build().map_err(|_|"Client HTTP non disponibile.".into())}
fn cookie_pair(raw:&str)->Option<String>{
 let pair=raw.split(';').next()?.trim();let(name,value)=pair.split_once('=')?;
 if !(name=="SID"||name.starts_with("QBT_SID_"))||value.is_empty()||value.len()>512||!value.bytes().all(|b|b.is_ascii_alphanumeric()||matches!(b,b'_'|b'-'|b'=')){return None;}
 Some(pair.to_owned())
}
async fn body(mut r:reqwest::Response)->Result<Vec<u8>,String>{
 if !r.status().is_success(){return Err(format!("qBittorrent: HTTP {}.",r.status().as_u16()));}
 let mut bytes=Vec::new();while let Some(chunk)=r.chunk().await.map_err(|_|"Risposta non leggibile.")?{if bytes.len()+chunk.len()>8*1024*1024{return Err("Risposta troppo grande.".into());}bytes.extend_from_slice(&chunk);}Ok(bytes)
}
async fn read(c:&Client,base:&str,cookie:&str,path:&str)->Result<Vec<u8>,String>{
 body(c.get(format!("{base}{path}")).header("Cookie",cookie).header("Referer",base).send().await.map_err(|_|"WebUI qBittorrent non raggiungibile.")?).await
}
async fn snapshot(c:&Client,base:&str,cookie:&str)->Result<Value,String>{
 let (rows,stats)=tokio::try_join!(read(c,base,cookie,"/api/v2/torrents/info"),read(c,base,cookie,"/api/v2/transfer/info"))?;
 let rows:Value=serde_json::from_slice(&rows).map_err(|_|"Elenco download non valido.")?;
 let stats:Value=serde_json::from_slice(&stats).map_err(|_|"Statistiche non valide.")?;
 let all=rows.as_array().ok_or("Elenco download non valido.")?;
 let items:Vec<_>=all.iter().take(2000).filter_map(|r|{let hash=r["hash"].as_str()?;if !matches!(hash.len(),40|64)||!hash.bytes().all(|b|b.is_ascii_hexdigit()){return None;}Some(json!({"id":hash,"name":r["name"],"category":r["category"],"progress":r["progress"],"size":r["size"],"speed":r["dlspeed"],"upload":r["upspeed"],"eta":r["eta"],"state":r["state"]}))}).collect();
 Ok(json!({"rows":items,"total":all.len(),"down":stats["dl_info_speed"],"up":stats["up_info_speed"]}))
}
#[tauri::command]
#[specta::specta]
pub async fn qbit_login(address:String,username:String,password:String)->Result<String,String>{
 let base=base(&address)?;if username.len()>200||password.len()>1024||username.trim().is_empty(){return Err("Credenziali non valide.".into());}
 let c=client()?;let mut form=Url::parse("http://localhost/").map_err(|_|"Errore interno.")?;form.query_pairs_mut().append_pair("username",&username).append_pair("password",&password);
 let r=c.post(format!("{base}/api/v2/auth/login")).header("Referer",&base).header("Content-Type","application/x-www-form-urlencoded").body(form.query().unwrap_or_default().to_owned()).send().await.map_err(|_|"WebUI qBittorrent non raggiungibile.")?;
 let cookie=r.headers().get_all("set-cookie").iter().filter_map(|v|v.to_str().ok()).find_map(cookie_pair).ok_or("Accesso non riuscito: controlla le credenziali WebUI.")?;
 let b=body(r).await?;if String::from_utf8_lossy(&b).trim()!="Ok."{return Err("Accesso rifiutato.".into());}
 let data=snapshot(&c,&base,&cookie).await?;*SESSION.lock().map_err(|_|"Sessione non disponibile.")?=Some((base,cookie));Ok(data.to_string())
}
#[tauri::command]
#[specta::specta]
pub async fn qbit_snapshot(address:String)->Result<String,String>{
 let base=base(&address)?;let cookie={let g=SESSION.lock().map_err(|_|"Sessione non disponibile.")?;g.as_ref().filter(|(b,_)|b==&base).map(|(_,c)|c.clone()).ok_or("Accedi a qBittorrent.")?};
 Ok(snapshot(&client()?,&base,&cookie).await?.to_string())
}
#[tauri::command]
#[specta::specta]
pub fn qbit_disconnect()->Result<(),String>{*SESSION.lock().map_err(|_|"Sessione non disponibile.")?=None;Ok(())}

/// Pause or resume explicitly selected transfers, without deleting or moving files.
#[tauri::command]
#[specta::specta]
pub async fn qbit_control(address:String,hashes:Vec<String>,action:String)->Result<(),String>{
 let base=base(&address)?;
 if hashes.is_empty()||hashes.len()>100||hashes.iter().any(|h|!matches!(h.len(),40|64)||!h.bytes().all(|b|b.is_ascii_hexdigit())){return Err("Selezione trasferimenti non valida.".into());}
 let (endpoint,legacy)=match action.as_str(){"pause"=>("stop","pause"),"resume"=>("start","resume"),_=>return Err("Azione non consentita.".into())};
 let cookie={let g=SESSION.lock().map_err(|_|"Sessione non disponibile.")?;g.as_ref().filter(|(b,_)|b==&base).map(|(_,c)|c.clone()).ok_or("Accedi a qBittorrent.")?};
 let c=client()?;let mut form=Url::parse("http://localhost/").map_err(|_|"Errore interno.")?;form.query_pairs_mut().append_pair("hashes",&hashes.join("|"));
 let payload=form.query().unwrap_or_default().to_owned();
 let post=|ep:&str|c.post(format!("{base}/api/v2/torrents/{ep}")).header("Cookie",&cookie).header("Referer",&base).header("Content-Type","application/x-www-form-urlencoded").body(payload.clone());
 let mut res=post(endpoint).send().await.map_err(|_|"WebUI non raggiungibile.")?;
 if res.status().as_u16()==404{res=post(legacy).send().await.map_err(|_|"WebUI non raggiungibile.")?;}
 body(res).await?;Ok(())
}
#[cfg(test)]
mod tests{use super::*;#[test]fn local_only(){assert_eq!(base("http://localhost:8080").unwrap(),"http://127.0.0.1:8080");assert!(base("http://example.org:8080").is_err());assert!(base("http://localhost:8080/foo").is_err());}#[test]fn cookies(){assert_eq!(cookie_pair("SID=abc123; HttpOnly").as_deref(),Some("SID=abc123"));assert_eq!(cookie_pair("QBT_SID_8080=xyz; Path=/").as_deref(),Some("QBT_SID_8080=xyz"));assert!(cookie_pair("bad=abc").is_none());}}
