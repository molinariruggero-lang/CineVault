//! Manual database snapshot, independent from the daily rotation.
use tauri::State;
use crate::sources_ipc::LibraryState;
#[tauri::command]
#[specta::specta]
pub async fn library_backup_now(library:State<'_,LibraryState>)->Result<String,String>{
 let db=library.database().map_err(|e|e.to_string())?;
 tokio::task::spawn_blocking(move||{
  let now=chrono::Local::now();
  let dir=db.path().parent().ok_or("Cartella database non disponibile.")?.join("backups").join("manual").join(now.format("%Y%m%d-%H%M%S-%f").to_string());
  let copy=cv_db::backup::write(&db,&dir,now.date_naive()).map_err(|e|e.to_string())?;
  Ok(copy.to_string_lossy().into_owned())
 }).await.map_err(|_|"Backup interrotto.".to_owned())?
}

use std::path::{Path,PathBuf};
fn candidates(root:&Path)->Vec<PathBuf>{
 let mut out=Vec::new();let backup=root.join("backups");
 if let Ok(entries)=std::fs::read_dir(&backup){for entry in entries.flatten(){if entry.file_type().is_ok_and(|t|t.is_file())&&entry.file_name().to_str().is_some_and(cv_db::backup::is_daily_name){out.push(entry.path());}}}
 for kind in ["manual","restore"]{
 if let Ok(entries)=std::fs::read_dir(backup.join(kind)){for entry in entries.flatten().take(500){if !entry.file_type().is_ok_and(|t|t.is_dir()){continue;}if let Ok(files)=std::fs::read_dir(entry.path()){for file in files.flatten(){if file.file_type().is_ok_and(|t|t.is_file())&&(file.file_name().to_str().is_some_and(cv_db::backup::is_daily_name)||kind=="restore"&&file.file_name()=="before-restore.db"){out.push(file.path());}}}}}}
 out.sort();out.reverse();out.truncate(500);out
}
#[tauri::command]
#[specta::specta]
pub async fn library_backup_list(library:State<'_,LibraryState>)->Result<Vec<String>,String>{
 let db=library.database().map_err(|_|"Database non disponibile.")?;
 let root=db.path().parent().ok_or("Cartella non disponibile.")?;
 Ok(candidates(root).into_iter().map(|p|p.to_string_lossy().into_owned()).collect())
}
/// Validate a recognized backup without staging a restore or modifying the database.
#[tauri::command]
#[specta::specta]
pub async fn library_backup_verify(library:State<'_,LibraryState>,candidate:String)->Result<String,String>{
 let db=library.database().map_err(|_|"Database non disponibile.")?;
 let root=db.path().parent().ok_or("Cartella non disponibile.")?.to_owned();
 tokio::task::spawn_blocking(move||{
  let path=candidates(&root).into_iter().find(|p|p.to_string_lossy()==candidate).ok_or("Backup non riconosciuto.")?;
  cv_db::backup::verify_restore_candidate(&path).map_err(|_|"Backup incompatibile o danneggiato.")?;
  let size=std::fs::metadata(&path).map_err(|_|"Backup non leggibile.")?.len();
  Ok(serde_json::json!({"sizeBytes":size,"restorePending":root.join("restore-request.db").is_file()}).to_string())
 }).await.map_err(|_|"Verifica interrotta.".to_owned())?
}
#[tauri::command]
#[specta::specta]
pub async fn library_restore_stage(library:State<'_,LibraryState>,candidate:String)->Result<(),String>{
 let db=library.database().map_err(|_|"Database non disponibile.")?;
 let root=db.path().parent().ok_or("Cartella non disponibile.")?.to_owned();
 tokio::task::spawn_blocking(move||{
  let path=candidates(&root).into_iter().find(|p|p.to_string_lossy()==candidate).ok_or("Backup non riconosciuto.")?;
  cv_db::backup::verify_restore_candidate(&path).map_err(|_|"Backup incompatibile o danneggiato.")?;
  let staged=root.join("restore-request.db");let partial=root.join("restore-request.partial");
  if staged.exists(){return Err("Esiste già una richiesta di ripristino.".into());}
  let mut dest=std::fs::OpenOptions::new().write(true).create_new(true).open(&partial).map_err(|_|"Esiste già una richiesta in preparazione.")?;
  let result=(||->Result<(),String>{let mut src=std::fs::File::open(path).map_err(|_|"Backup non leggibile.")?;std::io::copy(&mut src,&mut dest).map_err(|_|"Copia non riuscita.")?;dest.sync_all().map_err(|_|"Copia non salvata.")?;drop(dest);cv_db::backup::verify_restore_candidate(&partial).map_err(|_|"Copia non valida.")?;std::fs::rename(&partial,&staged).map_err(|_|"Richiesta non salvata.")?;Ok(())})();
  if result.is_err(){let _=std::fs::remove_file(partial);}result
 }).await.map_err(|_|"Ripristino interrotto.".to_owned())?
}
/// Consume a request exactly once, before the library is opened, under the owner lock.
pub fn restore_before_boot(root:&Path)->Result<bool,String>{
 let staged=root.join("restore-request.db");if !staged.is_file(){return Ok(false);}
 let stamp=chrono::Local::now().format("%Y%m%d-%H%M%S-%f").to_string();
 let dir=root.join("backups").join("restore").join(stamp);
 std::fs::create_dir_all(&dir).map_err(|_|"Cartella di sicurezza non disponibile.")?;
 let source=dir.join("requested.db");std::fs::rename(&staged,&source).map_err(|_|"Richiesta non spostabile.")?;
 cv_db::backup::restore_offline(&root.join("library.db"),&source,&dir.join("before-restore.db")).map_err(|e|format!("Ripristino non riuscito: {e}"))?;Ok(true)
}
