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
