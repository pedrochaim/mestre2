# Mede o volume dos sons (medir.html) no Edge sem janela e grava resultado.json.
# Uso: powershell -ExecutionPolicy Bypass -File medir.ps1            (mede e calcula os ganhos)
#      powershell -ExecutionPolicy Bypass -File medir.ps1 verificar  (toca com os ganhos de sons.js e confere as metas)
param([string]$modo = "", [string]$so = "", [string]$rep = "")
$pasta = $PSScriptRoot
$perfil = Join-Path $env:TEMP "mestre2-medir-edge"
$url = "http://127.0.0.1:8766/medir.html"
if ($modo -eq "verificar") { $url += "?verificar=1" } else { $url += "?medir=1" }
if ($so) { $url += "&so=$so" }
if ($rep) { $url += "&rep=$rep" }
Remove-Item "$pasta\resultado.json" -ErrorAction SilentlyContinue
$srv = Start-Process python -ArgumentList "`"$pasta\servidor.py`"", "8766" -PassThru -WindowStyle Hidden
Start-Sleep -Milliseconds 800
$edge = Start-Process "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" -ArgumentList "--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=$perfil", $url -PassThru
$fim = (Get-Date).AddSeconds(300)
while (-not (Test-Path "$pasta\resultado.json") -and (Get-Date) -lt $fim) { Start-Sleep -Seconds 2 }
try { Stop-Process -Id $edge.Id -Force -ErrorAction Stop } catch {}
try { Stop-Process -Id $srv.Id -Force -ErrorAction Stop } catch {}
if (-not (Test-Path "$pasta\resultado.json")) { Write-Output "sem resultado"; exit 1 }
