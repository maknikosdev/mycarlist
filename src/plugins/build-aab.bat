@echo off
setlocal
cd /d "%~dp0..\..\android"
set EXPECTED=E5:10:64:83:6C:4D:3D:25:6E:5B:D4:DF:97:AF:52:B4:CA:9E:1A:29
set KEYTOOL="C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe"
set AAB=app\build\outputs\bundle\release\app-release.aab

if not exist local.properties (
  echo sdk.dir=C:/Users/makni/AppData/Local/Android/Sdk> local.properties
)

call gradlew.bat --stop
call gradlew.bat bundleRelease
if errorlevel 1 (
  echo.
  echo === BUILD FAILED ===
  exit /b 1
)

echo.
echo === Signature check ===
%KEYTOOL% -printcert -jarfile %AAB% | findstr /C:"SHA1"
echo Expected: %EXPECTED%
echo.
echo AAB: %cd%\%AAB%
echo mapping.txt: %cd%\app\build\outputs\mapping\release\mapping.txt
endlocal
