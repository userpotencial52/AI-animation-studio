$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
Start-Transcript -Path (Join-Path $PSScriptRoot 'python-tools-install.log') -Force
function Find-Python311 {
 $candidates=@(
  (Join-Path $env:LOCALAPPDATA 'Programs\Python\Python311\python.exe'),
  (Join-Path $env:ProgramFiles 'Python311\python.exe')
 )
 foreach($key in @('HKCU:\Software\Python\PythonCore\3.11\InstallPath','HKLM:\Software\Python\PythonCore\3.11\InstallPath')){
  try{$dir=(Get-Item -LiteralPath $key -ErrorAction Stop).GetValue('');if($dir){$candidates+=Join-Path $dir 'python.exe'}}catch{}
 }
 foreach($p in $candidates){if($p -and (Test-Path -LiteralPath $p)){return $p}}
 $py=(Get-Command py.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
 if($py){
  try{ $result=& $py -3.11 -c 'import sys; print(sys.executable)' 2>$null
   if($LASTEXITCODE -eq 0 -and $result){$p=($result | Select-Object -Last 1);if(Test-Path -LiteralPath $p){return $p}}
  }catch{}
 }
 return $null
}
function Run([string]$exe,[string[]]$arguments){& $exe @arguments;if($LASTEXITCODE -ne 0){throw "Exit code $LASTEXITCODE"}}
try {
 $python=Find-Python311
 if(!$python){
  Write-Host 'Installing Python 3.11 via Windows Package Manager...' -ForegroundColor Cyan
  $winget=(Get-Command winget.exe -ErrorAction Stop).Source
  Run $winget @('install','--exact','--id','Python.Python.3.11','--source','winget')
  $env:PATH=[Environment]::GetEnvironmentVariable('Path','Machine')+';'+[Environment]::GetEnvironmentVariable('Path','User')+';'+$env:PATH
  $python=Find-Python311
 }
 if(!$python){throw 'Python 3.11 not found. Install it from https://www.python.org/downloads/windows/ and rerun this repair.'}
 Run $python @('--version')
 $venv=Join-Path $PSScriptRoot '.video-venv\Scripts\python.exe'
 if(!(Test-Path -LiteralPath $venv)){Run $python @('-m','venv','.video-venv')}
 Run $venv @('-m','pip','install','--upgrade','pip')
 $failed=@()
 foreach($package in @('manim','openai-whisper','opentimelineio')){
  try{Write-Host "Installing $package..." -ForegroundColor Cyan;Run $venv @('-m','pip','install',$package);Write-Host "OK: $package" -ForegroundColor Green}catch{$failed+=$package;Write-Host "FAILED: $package - $_" -ForegroundColor Red}
 }
 if($failed.Count){throw ('Failed packages: '+($failed -join ', '))}
 Run $venv @('-c','import manim, whisper, opentimelineio; print("Manim, Whisper, OpenTimelineIO: OK")')
 Write-Host 'ALL PYTHON TOOLS INSTALLED' -ForegroundColor Green
}catch{Write-Host "ERROR: $_" -ForegroundColor Red;exit 1}finally{Stop-Transcript}
