$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
if(!$env:CODEX_ELECTRON_RESOURCES_PATH){
 $app=Get-AppxPackage -Name 'OpenAI.Codex' -ErrorAction SilentlyContinue | Sort-Object Version -Descending | Select-Object -First 1
 if($app){$env:CODEX_ELECTRON_RESOURCES_PATH=Join-Path $app.InstallLocation 'app\resources'}
}
$node=(Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if(!$node){
 $usual=Join-Path $env:ProgramFiles 'nodejs\node.exe'
 if(Test-Path -LiteralPath $usual){$node=$usual}
}
if(!$node){
 $runtime=Get-AppxPackage -Name '*CodexPrimaryRuntime*' -ErrorAction SilentlyContinue | Sort-Object Version -Descending | Select-Object -First 1
 if($runtime){$candidate=Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe';if(Test-Path -LiteralPath $candidate){$node=$candidate}}
}
if(!$node){Write-Host 'Node.js 22+ is required. Download: https://nodejs.org/' -ForegroundColor Yellow; Start-Process 'https://nodejs.org/'; exit 1}
# Restart only a Node process explicitly launched with this project's server file.
$serverFile=Join-Path $PSScriptRoot 'server.mjs'
try {
 $old=Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction Stop | Where-Object {
  $_.CommandLine -and ($_.CommandLine -match ('(?i)(?:^|\s|")'+[regex]::Escape($serverFile)+'(?:"|\s|$)'))
 }
 foreach($process in $old){
  Write-Host "Restarting this FrameForge instance (PID $($process.ProcessId))"
  Stop-Process -Id $process.ProcessId -ErrorAction Stop
 }
}catch{Write-Host 'If an old FrameForge window is open, close it before starting.' -ForegroundColor Yellow}
& $node --version
& $node (Join-Path $PSScriptRoot 'server.mjs') --open
if($LASTEXITCODE -ne 0){Write-Host "Server failed with code $LASTEXITCODE" -ForegroundColor Red;exit $LASTEXITCODE}


