; Preserve the CineVault installer registry identity and update path; rename only visible branding.
!macro NSIS_HOOK_POSTINSTALL
  ; Current-user installer: keep the original uninstall key and update it explicitly.
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "Dr. Lode Theatre"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  IfFileExists "$SMPROGRAMS\CineVault.lnk" 0 theatre_no_start
  IfFileExists "$SMPROGRAMS\Dr. Lode Theatre.lnk" theatre_no_start 0
  Rename "$SMPROGRAMS\CineVault.lnk" "$SMPROGRAMS\Dr. Lode Theatre.lnk"
  theatre_no_start:
  IfFileExists "$DESKTOP\CineVault.lnk" 0 theatre_no_desktop
  IfFileExists "$DESKTOP\Dr. Lode Theatre.lnk" theatre_no_desktop 0
  Rename "$DESKTOP\CineVault.lnk" "$DESKTOP\Dr. Lode Theatre.lnk"
  theatre_no_desktop:
!macroend
!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode != 1
    Delete "$SMPROGRAMS\Dr. Lode Theatre.lnk"
    Delete "$DESKTOP\Dr. Lode Theatre.lnk"
  ${EndIf}
!macroend
