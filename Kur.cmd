@echo off
setlocal
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 (
 echo Kurulum icin Node.js 20 veya daha yeni bir surum gerekiyor.
 pause
 exit /b 1
)
choice /C KGC /M "EsoTrMax - K: Kur, G: Son kurulumu geri al, C: Cik"
if errorlevel 3 exit /b 0
if errorlevel 2 (set "MAX_ACTION=geri-al") else (set "MAX_ACTION=kur")
powershell.exe -NoProfile -NonInteractive -Command "$p=Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Elder Scrolls Online\live'; & node.exe '.\kur.mjs' $env:MAX_ACTION $p; exit $LASTEXITCODE"
set "MAX_EXIT=%ERRORLEVEL%"
popd
pause
exit /b %MAX_EXIT%
