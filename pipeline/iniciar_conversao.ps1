# Inicia a conversão das abertas de texto em múltipla escolha (pipeline/converter_abertas.py tudo; MANIFESTO §17) como
# processo independente, que continua rodando depois que a conversa ou o terminal forem fechados. A saída vai para
# pipeline/log/conversao_saida.txt.
# Uso, na raiz do projeto:  powershell -ExecutionPolicy Bypass -File pipeline\iniciar_conversao.ps1 [argumentos]
# Exemplo:                  powershell -ExecutionPolicy Bypass -File pipeline\iniciar_conversao.ps1 --temas História
# Figuras, depois da de texto: ... iniciar_conversao.ps1 --figuras --esperar-pid <pid da de texto>
#                           (saída em pipeline/log/conversao_figuras_saida.txt)
# Para parar:               crie o arquivo pipeline\PARAR (a conversão termina o tema atual e sai).
param([Parameter(ValueFromRemainingArguments = $true)] [string[]] $Resto)

$raiz = Split-Path -Parent $PSScriptRoot
$log = Join-Path $raiz "pipeline\log"
New-Item -ItemType Directory -Force $log | Out-Null
$python = (Get-Command python).Source
$argumentos = @("-u", "pipeline\converter_abertas.py", "tudo")
if ($Resto) { $argumentos += $Resto }
# A conversão das figuras (--figuras) tem a saída num arquivo próprio, para poder esperar a de texto (--esperar-pid).
$nome = if ($Resto -contains "--figuras") { "conversao_figuras" } else { "conversao" }
$p = Start-Process -FilePath $python -ArgumentList $argumentos -WorkingDirectory $raiz -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $log "$($nome)_saida.txt") `
    -RedirectStandardError (Join-Path $log "$($nome)_erros.txt") -PassThru
Write-Output "Conversão iniciada (pid $($p.Id)). Progresso: python pipeline\autopiloto.py --status"
