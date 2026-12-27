param(
    [string]$PluginsDir = (Join-Path $PSScriptRoot "plugins")
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

$destRoot = Join-Path $env:APPDATA "com.pot-app.desktop\plugins"
$files = Get-ChildItem -Path $PluginsDir -Filter "*.kitext" -File -ErrorAction SilentlyContinue
if (-not $files) {
    Write-Host "No .kitext files found in $PluginsDir"
    Read-Host "Press Enter to exit"
    exit 1
}

foreach ($file in $files) {
    $zip = $null
    try {
        $zip = [System.IO.Compression.ZipFile]::OpenRead($file.FullName)
        $entry = $zip.GetEntry("kit-plugin.json")
        if ($null -eq $entry) {
            Write-Host "[SKIP] $($file.Name): missing kit-plugin.json"
            continue
        }
        $reader = New-Object System.IO.StreamReader($entry.Open(), [System.Text.Encoding]::UTF8)
        $manifest = $reader.ReadToEnd() | ConvertFrom-Json
        $reader.Close()
        $type = [string]$manifest.plugin_type
        $id = [string]$manifest.id
        if (-not $type -or -not $id) {
            Write-Host "[SKIP] $($file.Name): invalid manifest"
            continue
        }
        $target = Join-Path (Join-Path $destRoot $type) $id
        $zip.Dispose()
        $zip = $null

        if (Test-Path $target) { Remove-Item -Path $target -Recurse -Force }
        New-Item -ItemType Directory -Force -Path $target | Out-Null
        [System.IO.Compression.ZipFile]::ExtractToDirectory($file.FullName, $target)
        Write-Host "[OK] $($file.Name) -> $type\$id"
    } catch {
        Write-Host "[FAIL] $($file.Name): $($_.Exception.Message)"
    } finally {
        if ($zip) { $zip.Dispose() }
    }
}

Write-Host ""
Write-Host "Done. Plugins installed to: $destRoot"
Write-Host "Next: start kit.exe, open Settings -> Services, click 'Add external plugin' to enable them."
Read-Host "Press Enter to exit"
