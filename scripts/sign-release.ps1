param([switch]$InitializeKey)

$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\android-env.ps1"

$project = Split-Path -Parent $PSScriptRoot
$buildTools = Join-Path $env:ANDROID_HOME 'build-tools\35.0.0'
$unsigned = Join-Path $project 'android\app\build\outputs\apk\release\app-release-unsigned.apk'
$output = Join-Path $project 'artifacts\release'
$secrets = Join-Path $env:LOCALAPPDATA 'StripBeam\signing'
$keystore = Join-Path $secrets 'stripbeam-release.p12'
$passwordFile = Join-Path $secrets 'password.dpapi'
$alias = 'stripbeam-release'

if (-not (Test-Path -LiteralPath $unsigned)) { throw 'Run assembleRelease before signing.' }
if ($InitializeKey) {
    if ((Test-Path -LiteralPath $keystore) -or (Test-Path -LiteralPath $passwordFile)) {
        throw 'Signing files already exist. Sign without -InitializeKey or recover the original files.'
    }
    New-Item -ItemType Directory -Path $secrets -Force | Out-Null
} elseif (-not ((Test-Path -LiteralPath $keystore) -and (Test-Path -LiteralPath $passwordFile))) {
    throw 'Release signing files are missing. Recover the existing key or initialize the first release key.'
}

try {
    if ($InitializeKey) {
        $bytes = [byte[]]::new(32)
        $random = [Security.Cryptography.RandomNumberGenerator]::Create()
        try { $random.GetBytes($bytes) } finally { $random.Dispose() }
        $env:STRIPBEAM_SIGNING_PASSWORD = [Convert]::ToBase64String($bytes)
        ConvertTo-SecureString $env:STRIPBEAM_SIGNING_PASSWORD -AsPlainText -Force |
            ConvertFrom-SecureString | Set-Content -LiteralPath $passwordFile -NoNewline
        & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -noprompt -storetype PKCS12 -keystore $keystore `
            -storepass:env STRIPBEAM_SIGNING_PASSWORD -alias $alias -keyalg RSA -keysize 3072 `
            -validity 10000 -dname 'CN=StripBeam Release'
        if ($LASTEXITCODE -ne 0) { throw 'Could not create the release signing key.' }
    } else {
        $password = Get-Content -Raw -LiteralPath $passwordFile | ConvertTo-SecureString
        $env:STRIPBEAM_SIGNING_PASSWORD = [System.Net.NetworkCredential]::new('', $password).Password
    }
    New-Item -ItemType Directory -Path $output -Force | Out-Null
    $aligned = Join-Path $output 'StripBeam-aligned.apk'
    $signed = Join-Path $output 'StripBeam.apk'
    & "$buildTools\zipalign.exe" -f -P 16 4 $unsigned $aligned
    if ($LASTEXITCODE -ne 0) { throw 'APK alignment failed.' }
    & "$buildTools\apksigner.bat" sign --ks $keystore --ks-pass env:STRIPBEAM_SIGNING_PASSWORD `
        --ks-key-alias $alias --v4-signing-enabled false --out $signed $aligned
    if ($LASTEXITCODE -ne 0) { throw 'APK signing failed.' }
    & "$buildTools\apksigner.bat" verify --print-certs $signed
    if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed.' }
    $checksum = (Get-FileHash -LiteralPath $signed -Algorithm SHA256).Hash.ToLowerInvariant()
    "$checksum  StripBeam.apk" | Set-Content -LiteralPath (Join-Path $output 'StripBeam.apk.sha256') -Encoding ascii
} finally {
    Remove-Item Env:STRIPBEAM_SIGNING_PASSWORD -ErrorAction SilentlyContinue
}
