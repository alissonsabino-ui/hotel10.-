# Hotel10 - Android TV Q19: coleta ADB somente leitura
# Uso: powershell -NoProfile -File .\scripts\audit-tv19.ps1
# Nao altera configuracoes, nao instala apps, nao envia dados a nuvem.
param(
  [string]$Target = "192.168.21.123:34965",
  [string]$OutputDirectory = ".\\local-audits"
)
$ErrorActionPreference = "Stop"
if (-not (Get-Command adb -ErrorAction SilentlyContinue)) {
  throw "ADB nao encontrado. Instale o Android SDK Platform-Tools oficial."
}
# Nao presume que a porta atual seja a mesma da fotografia.
Write-Host "ADB version:"
& adb version
Write-Host "Dispositivos atualmente conectados:"
& adb devices -l
Write-Host "Iniciando conexao local ADB a $Target (somente leitura de propriedades)..."
& adb connect $Target
$devices = (& adb devices) -join "`n"
$escaped = [regex]::Escape($Target)
if ($devices -notmatch "(?m)^$escaped\s+device\s*$") {
  throw "A TV nao apareceu como 'device'. Confira a porta de conexao atual na TV, pareamento e rede. Nao prosseguir."
}
function Get-AdbProp([string]$Key) {
  $value = (& adb -s $Target shell getprop $Key 2>$null)
  if ($LASTEXITCODE -ne 0) { return $null }
  return (($value | Out-String).Trim())
}
$record = [ordered]@{
  schema_version = "hotel10.telemetry.adb.v1"
  asset_id = "hotel10-villa-q19-androidtv"
  source = "adb-local-readonly"
  collected_at_utc = (Get-Date).ToUniversalTime().ToString("o")
  target = $Target
  device = [ordered]@{
    manufacturer = Get-AdbProp "ro.product.manufacturer"
    model = Get-AdbProp "ro.product.model"
    android_version = Get-AdbProp "ro.build.version.release"
    android_api_level = Get-AdbProp "ro.build.version.sdk"
    build_fingerprint = Get-AdbProp "ro.build.fingerprint"
  }
  status = "observed"
  notes = "Nao valida ocupacao, configuracao de rede, versao de aplicativos nem conectividade remota."
}
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$path = Join-Path $OutputDirectory ("q19-adb-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".json")
$record | ConvertTo-Json -Depth 6 | Set-Content -Path $path -Encoding UTF8
Write-Host "Inventario salvo localmente: $path"
Write-Host "Nao houve upload, alteracao de configuracao nem abertura de porta publica."
