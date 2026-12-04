@echo off
setlocal
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Bu arac icin Node.js 20 veya daha yeni bir surum gerekiyor.
  pause
  exit /b 1
)
echo EsoTrMax - 1440p grafik profili
echo Oyunu kapattiktan sonra bir islem secin.
choice /C KUGF /M "K: Kontrol et, U: Grafik profilini uygula, G: Grafik profilini geri al, F: FPS siniri"
if errorlevel 5 exit /b 1
if not errorlevel 1 exit /b 1
if errorlevel 4 (
  set "MAX_PATCH_ACTION=fps"
) else if errorlevel 3 (
  set "MAX_PATCH_ACTION=geri-al"
) else if errorlevel 2 (
  set "MAX_PATCH_ACTION=uygula"
) else (
  set "MAX_PATCH_ACTION=kontrol"
)
powershell.exe -NoProfile -NonInteractive -Command "$p = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Elder Scrolls Online\live'; & node.exe '.\Tools\graphics.mjs' $env:MAX_PATCH_ACTION $p; exit $LASTEXITCODE"
set "MAX_PATCH_EXIT=%ERRORLEVEL%"
popd
pause
exit /b %MAX_PATCH_EXIT%
