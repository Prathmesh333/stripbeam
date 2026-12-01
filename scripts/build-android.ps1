$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\android-env.ps1"
Push-Location "$PSScriptRoot\..\android"
try { & .\gradlew.bat --no-daemon testDebugUnitTest assembleDebug; if ($LASTEXITCODE -ne 0) { throw "Android build failed ($LASTEXITCODE)" } }
finally { Pop-Location }
