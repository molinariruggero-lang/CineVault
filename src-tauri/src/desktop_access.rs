//! Separate desktop access credential. The web server's own password is not modified.
use cv_web::auth::{Auth, AUTH_FILE, check_new_password, session_key};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime};
use tauri::State;

const SESSION_LIFETIME: Duration = Duration::from_secs(48 * 60 * 60);
const SESSION_SERVICE: &str = "app.cinevault.desktop.access.v1";

fn epoch_seconds() -> Option<u64> {
    SystemTime::now().duration_since(SystemTime::UNIX_EPOCH).ok().map(|d| d.as_secs())
}
fn remaining_at(issued: u64, now: u64) -> Option<Duration> {
    let age = now.checked_sub(issued)?;
    SESSION_LIFETIME.checked_sub(Duration::from_secs(age)).filter(|d| !d.is_zero())
}
fn password_fingerprint(path: &std::path::Path) -> Option<String> {
    std::fs::read_to_string(path.join(AUTH_FILE)).ok().map(|s| session_key(&s))
}
fn credential(path: &std::path::Path) -> Result<keyring::Entry, keyring::Error> {
    keyring::Entry::new(SESSION_SERVICE, &session_key(&path.to_string_lossy()))
}
fn restore_session(path: &std::path::Path) -> Option<Instant> {
    let entry = credential(path).ok()?;
    let value = entry.get_password().ok()?;
    let (fingerprint, issued) = value.split_once(':')?;
    if fingerprint != password_fingerprint(path)? { return None; }
    let remaining = remaining_at(issued.parse().ok()?, epoch_seconds()?)?;
    Instant::now().checked_add(remaining)
}
fn remember_session(path: &std::path::Path) -> bool {
    let Some(fingerprint) = password_fingerprint(path) else { return false; };
    let Some(issued) = epoch_seconds() else { return false; };
    credential(path).and_then(|entry| entry.set_password(&format!("{fingerprint}:{issued}"))).is_ok()
}


struct Gate {
    auth: Result<Auth, String>,
    expires_at: Option<Instant>,
    persistence_path: Option<PathBuf>,
    failures: u32,
    blocked_until: Option<Instant>,
}

pub struct DesktopAccess(Arc<Mutex<Gate>>);

fn error() -> String { "Protezione locale non disponibile. Riprova o contatta l'assistenza.".to_owned() }

impl DesktopAccess {
    pub fn open(path: PathBuf) -> Self {
        Self::open_with_persistence(path, true)
    }
    fn open_with_persistence(path: PathBuf, persist: bool) -> Self {
        let auth = std::fs::create_dir_all(&path)
            .map_err(|_| error())
            .and_then(|_| Auth::open(&path).map_err(|_| error()));
        let expires_at = if persist && auth.as_ref().is_ok_and(|a| a.has_password()) { restore_session(&path) } else { None };
        Self(Arc::new(Mutex::new(Gate { auth, expires_at, persistence_path: persist.then_some(path), failures: 0, blocked_until: None })))
    }
    pub fn is_unlocked(&self) -> bool {
        self.0.lock().is_ok_and(|gate| gate.status() == "unlocked")
    }
}

impl Gate {
    fn status(&self) -> &'static str {
        match &self.auth {
            Err(_) => "error",
            Ok(auth) if !auth.has_password() => "setup",
            Ok(_) if self.expires_at.is_some_and(|t| Instant::now() < t) => "unlocked",
            Ok(_) => "locked",
        }
    }
    fn check_delay(&self) -> Result<(), String> {
        if let Some(t) = self.blocked_until {
            if let Some(left) = t.checked_duration_since(Instant::now()) {
                return Err(format!("Troppi tentativi. Riprova tra {} secondi.", left.as_secs() + 1));
            }
        }
        Ok(())
    }
    fn failed(&mut self) {
        self.failures = self.failures.saturating_add(1);
        let seconds = 2u64.pow(self.failures.min(6));
        self.blocked_until = Some(Instant::now() + Duration::from_secs(seconds));
    }
    fn success(&mut self) {
        self.failures = 0;
        self.blocked_until = None;
        self.expires_at = Instant::now().checked_add(SESSION_LIFETIME);
        if let Some(path) = &self.persistence_path { let _ = remember_session(path); }
    }
}

pub fn is_access_command(command: &str) -> bool {
    matches!(command, "desktop_access_status" | "desktop_access_setup" | "desktop_access_unlock" | "desktop_access_lock" | "desktop_access_touch" | "desktop_access_change")
}

fn validate(password: &str, confirm: &str) -> Result<(), String> {
    if password.chars().count() > 256 {
        return Err("La password può contenere al massimo 256 caratteri.".to_owned());
    }
    check_new_password(password, confirm).map_err(|_| "Usa almeno 12 caratteri e conferma la stessa password.".to_owned())
}

#[tauri::command]
#[specta::specta]
pub fn desktop_access_status(state: State<'_, DesktopAccess>) -> String {
    state.0.lock().map_or_else(|_| "error".to_owned(), |g| g.status().to_owned())
}

#[tauri::command]
#[specta::specta]
pub async fn desktop_access_setup(state: State<'_, DesktopAccess>, password: String, confirm: String) -> Result<(), String> {
    validate(&password, &confirm)?;
    let inner = Arc::clone(&state.0);
    tauri::async_runtime::spawn_blocking(move || {
        let mut gate = inner.lock().map_err(|_| error())?;
        if gate.status() != "setup" { return Err("La password è già configurata o la protezione non è disponibile.".to_owned()); }
        let auth = gate.auth.as_ref().map_err(|_| error())?;
        auth.set_password_unattended(&password).map_err(|_| error())?;
        gate.success();
        Ok(())
    }).await.map_err(|_| error())?
}

#[tauri::command]
#[specta::specta]
pub async fn desktop_access_unlock(state: State<'_, DesktopAccess>, password: String) -> Result<(), String> {
    if password.len() > 1024 { return Err("Password non valida.".to_owned()); }
    let inner = Arc::clone(&state.0);
    tauri::async_runtime::spawn_blocking(move || {
        let mut gate = inner.lock().map_err(|_| error())?;
        gate.check_delay()?;
        let auth = gate.auth.as_ref().map_err(|_| error())?;
        if !auth.has_password() { return Err("Configura prima la password.".to_owned()); }
        if !auth.check_password_blocking(&password) { gate.failed(); return Err("Password errata.".to_owned()); }
        gate.success();
        Ok(())
    }).await.map_err(|_| error())?
}

#[tauri::command]
#[specta::specta]
pub fn desktop_access_lock(state: State<'_, DesktopAccess>) -> Result<(), String> {
    let mut gate = state.0.lock().map_err(|_| error())?;
    gate.expires_at = None;
    if let Some(path) = &gate.persistence_path {
        credential(path).and_then(|entry| entry.set_password("locked")).map_err(|_| error())?;
    }
    Ok(())
}

#[tauri::command]
#[specta::specta]
pub fn desktop_access_touch(state: State<'_, DesktopAccess>) -> Result<(), String> {
    let gate = state.0.lock().map_err(|_| error())?;
    if gate.status() == "unlocked" { Ok(()) }
    else { Err("Applicazione bloccata.".to_owned()) }
}

#[tauri::command]
#[specta::specta]
pub async fn desktop_access_change(state: State<'_, DesktopAccess>, current: String, password: String, confirm: String) -> Result<(), String> {
    validate(&password, &confirm)?;
    if current.len() > 1024 { return Err("Password non valida.".to_owned()); }
    let inner = Arc::clone(&state.0);
    tauri::async_runtime::spawn_blocking(move || {
        let mut gate = inner.lock().map_err(|_| error())?;
        if gate.status() != "unlocked" { return Err("Applicazione bloccata.".to_owned()); }
        gate.check_delay()?;
        let auth = gate.auth.as_ref().map_err(|_| error())?;
        if !auth.check_password_blocking(&current) { gate.failed(); return Err("Password attuale errata.".to_owned()); }
        auth.set_password_unattended(&password).map_err(|_| error())?;
        gate.success();
        Ok(())
    }).await.map_err(|_| error())?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn new_access_is_locked_until_setup() {
        let dir = tempfile::tempdir().unwrap();
        let state = DesktopAccess::open_with_persistence(dir.path().to_owned(), false);
        assert_eq!(state.0.lock().unwrap().status(), "setup");
        assert!(!state.is_unlocked());
    }
    #[test]
    fn without_secure_storage_restarts_require_password() {
        let dir = tempfile::tempdir().unwrap();
        let access = DesktopAccess::open_with_persistence(dir.path().to_owned(), false);
        { let mut g = access.0.lock().unwrap(); g.auth.as_ref().unwrap().set_password_unattended("a long test password").unwrap(); g.success(); }
        assert!(access.is_unlocked());
        let next = DesktopAccess::open_with_persistence(dir.path().to_owned(), false);
        assert_eq!(next.0.lock().unwrap().status(), "locked");
        assert!(!next.is_unlocked());
        assert!(next.0.lock().unwrap().auth.as_ref().unwrap().check_password_blocking("a long test password"));
    }
    #[test]
    fn absolute_timeout_and_progressive_delay() {
        let dir = tempfile::tempdir().unwrap();
        let access = DesktopAccess::open_with_persistence(dir.path().to_owned(), false);
        let mut g = access.0.lock().unwrap();
        g.auth.as_ref().unwrap().set_password_unattended("a long test password").unwrap();
        g.expires_at = Some(Instant::now());
        assert_eq!(g.status(), "locked");
        g.failed(); assert!(g.check_delay().is_err());
        g.success(); assert!(g.check_delay().is_ok());
    }
    #[test]
    fn remembered_session_expires_at_48_hours_and_rejects_future_timestamp() {
        assert_eq!(remaining_at(100, 100), Some(SESSION_LIFETIME));
        assert_eq!(remaining_at(100, 100 + 48 * 3600 - 1), Some(Duration::from_secs(1)));
        assert_eq!(remaining_at(100, 100 + 48 * 3600), None);
        assert_eq!(remaining_at(100, 99), None);
    }
    #[test]
    fn access_command_allowlist_is_exact() {
        assert!(is_access_command("desktop_access_unlock"));
        assert!(!is_access_command("desktop_access_read_secrets"));
        assert!(!is_access_command("list_provider_credentials"));
        assert!(validate("short","short").is_err());
        assert!(validate("long password one","long password two").is_err());
    }
}
