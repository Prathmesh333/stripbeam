. "$PSScriptRoot\android-env.ps1"
$env:STUDIO_JDK = 'D:\Android\android-studio\jbr'
Start-Process -FilePath 'D:\Android\android-studio\bin\studio64.exe' -ArgumentList ('"' + (Resolve-Path "$PSScriptRoot\..\android").Path + '"') -WindowStyle Hidden
