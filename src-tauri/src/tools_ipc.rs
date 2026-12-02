//! The Tauri surface of the external tool commands.
//!
//! The state, the DTOs and the command bodies live in [`cv_ipc::tools`].

use tauri::State;
use tauri::ipc::Channel;

use crate::scan_ipc::ScanState;
use crate::settings_ipc::SettingsState;

pub use cv_ipc::tools::*;

/// Lists every tool with its state and version.
#[tauri::command]
#[specta::specta]
pub async fn list_tools(
    state: State<'_, ToolsState>,
) -> Result<Vec<ToolStatusDto>, ToolCommandError> {
    cv_ipc::tools::list_tools(&state).await
}

/// Sets the path to use for a tool (a file, or the folder that holds it), or clears it with
/// `None` so the downloaded copy is used again. Returns the updated list.
#[tauri::command]
#[specta::specta]
pub async fn set_tool_path(
    state: State<'_, ToolsState>,
    settings: State<'_, SettingsState>,
    tool: String,
    path: Option<String>,
) -> Result<Vec<ToolStatusDto>, ToolCommandError> {
    cv_ipc::tools::set_tool_path(&state, &settings, tool, path).await
}

/// Downloads the program that provides `tool`, checks its SHA-256 and installs it. Progress goes
/// to `on_progress`. Returns the updated list.
#[tauri::command]
#[specta::specta]
pub async fn install_tool(
    state: State<'_, ToolsState>,
    scan: State<'_, ScanState>,
    tool: String,
    on_progress: Channel<ToolInstallEvent>,
) -> Result<Vec<ToolStatusDto>, ToolCommandError> {
    cv_ipc::tools::install_tool(&state, &scan, tool, crate::ipc_sink::sink(on_progress)).await
}

/// Announces the tools the first-run setup is about to download, one after the other, so the
/// work that needs them (the media info of the first scan) waits for them instead of
/// reporting them missing. Unknown ids and ready tools are ignored.
#[tauri::command]
#[specta::specta]
pub fn expect_tools(state: State<'_, ToolsState>, tools: Vec<String>) {
    cv_ipc::tools::expect_tools(&state, tools)
}

/// Stops the running download. Returns false when none is running.
#[tauri::command]
#[specta::specta]
pub fn cancel_tool_install(state: State<'_, ToolsState>) -> bool {
    cv_ipc::tools::cancel_tool_install(&state)
}

/// Read-only search of the Windows Package Manager catalogue; no shell or installation.
#[tauri::command]
#[specta::specta]
pub async fn search_pc_programs(query: String) -> Result<String, String> {
    let query = query.trim();
    if query.chars().count() < 2 || query.chars().count() > 160 || query.starts_with('-') || query.chars().any(char::is_control) {
        return Err("Inserisci da 2 a 160 caratteri di ricerca.".to_owned());
    }
    #[cfg(not(target_os = "windows"))]
    { let _ = query; Err("WinGet è disponibile su Windows.".to_owned()) }
    #[cfg(target_os = "windows")]
    {
        let local = std::env::var_os("LOCALAPPDATA").ok_or("Cartella locale Windows non disponibile.")?;
        let exe = std::path::PathBuf::from(local).join("Microsoft").join("WindowsApps").join("winget.exe");
        let mut command = tokio::process::Command::new(exe);
        command.args(["search", "--query", query, "--source", "winget", "--count", "80", "--disable-interactivity"])
            .kill_on_drop(true).creation_flags(0x08000000);
        let output = tokio::time::timeout(std::time::Duration::from_secs(45), command.output()).await
            .map_err(|_| "Tempo di attesa WinGet esaurito.".to_owned())?
            .map_err(|_| "WinGet non disponibile. Installa o aggiorna App Installer dal Microsoft Store.".to_owned())?;
        if output.stdout.len() > 512 * 1024 || output.stderr.len() > 512 * 1024 {
            return Err("Risposta WinGet troppo grande.".to_owned());
        }
        // APPINSTALLER_CLI_ERROR_NO_APPLICATIONS_FOUND: distinguish zero results from other errors.
        if output.status.code().map(|n| n as u32) == Some(0x8A150014) {
            return Ok(String::new());
        }
        if !output.status.success() {
            return Err("Ricerca WinGet non riuscita. Controlla connessione, App Installer e condizioni della fonte nel terminale Windows.".to_owned());
        }
        Ok(String::from_utf8_lossy(&output.stdout).into_owned())
    }
}
