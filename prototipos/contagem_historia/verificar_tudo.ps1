# Confere o som das cenas com os ganhos de sons.js: primeiro o volume contra as metas (medir.html?verificar=1), depois o
# teste de estresse dos picos (depurar.html: cada segundo e o zero 6 vezes). Grava verificacao.json e estresse.json.
param([string]$so = "")
$pasta = $PSScriptRoot
powershell -ExecutionPolicy Bypass -File "$pasta\medir.ps1" verificar $so
Copy-Item "$pasta\resultado.json" "$pasta\verificacao.json" -Force
powershell -ExecutionPolicy Bypass -File "$pasta\depurar.ps1" medir $so
Copy-Item "$pasta\resultado.json" "$pasta\estresse.json" -Force
