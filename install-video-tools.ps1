$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$log=Join-Path $PSScriptRoot 'video-tools-install.log'
Start-Transcript -Path $log -Force
$failed=@()
function Step([string]$name,[scriptblock]$action){
 Write-Host "`n=== $name ===" -ForegroundColor Cyan
 try { & $action; Write-Host "OK: $name" -ForegroundColor Green } catch { $script:failed+= $name; Write-Host "FAILED: $name : $_" -ForegroundColor Red }
}
function Invoke-Native([string]$exe,[string[]]$arguments){
 & $exe @arguments
 if($LASTEXITCODE -ne 0){throw "$exe exited with code $LASTEXITCODE"}
}
function Refresh-Path {
 $env:PATH=([Environment]::GetEnvironmentVariable('Path','Machine')+';'+[Environment]::GetEnvironmentVariable('Path','User')+';'+$env:PATH)
}
$npm=(Get-Command npm.cmd -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if(!$npm){$candidate=Join-Path $env:ProgramFiles 'nodejs\npm.cmd';if(Test-Path $candidate){$npm=$candidate}}
if($npm){$env:PATH=(Split-Path -Parent $npm)+';'+$env:PATH}
Step 'Remotion, React, PixiJS (npm)' {
 if(!$npm){throw 'Install Node.js LTS from https://nodejs.org/ first.'}
 $version=(& $npm view remotion version --json | ConvertFrom-Json)
 if($LASTEXITCODE -ne 0 -or !$version){throw 'Could not resolve Remotion version'}
 Invoke-Native $npm @('install','--save-exact',"remotion@$version","@remotion/renderer@$version","@remotion/bundler@$version","@remotion/cli@$version","@remotion/player@$version",'react','react-dom','pixi.js','@ffmpeg-installer/ffmpeg')
}
Step 'FFmpeg' {
 Refresh-Path
 $ffmpeg=(Get-Command ffmpeg.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
 if(!$ffmpeg){
  $winget=(Get-Command winget.exe -ErrorAction Stop).Source
  try{Invoke-Native $winget @('install','--id','Gyan.FFmpeg','--exact','--source','winget')}catch{Write-Host 'winget failed; checking local npm fallback'}
  Refresh-Path
  $ffmpeg=(Get-Command ffmpeg.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
 }
 if(!$ffmpeg){$fallback=Join-Path $PSScriptRoot 'node_modules\@ffmpeg-installer\win32-x64\ffmpeg.exe';if(Test-Path $fallback){$ffmpeg=$fallback}}
 if(!$ffmpeg){throw 'Restart terminal if winget completed successfully.'}
 Invoke-Native $ffmpeg @('-version')
 if(Get-Command ffprobe.exe -ErrorAction SilentlyContinue){Invoke-Native (Get-Command ffprobe.exe).Source @('-version')}else{Write-Host 'FFprobe not found; install full FFmpeg distribution.' -ForegroundColor Yellow}
}
Step 'Python 3.11 and virtual environment' {
 Refresh-Path
 $py=(Get-Command py.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
 $python=$null
 if($py){$python=(& $py -3.11 -c 'import sys; print(sys.executable)' 2>$null | Select-Object -Last 1)}
 if(!$python){
  $candidate=Join-Path $env:LOCALAPPDATA 'Programs\Python\Python311\python.exe'
  if(Test-Path $candidate){$python=$candidate}
 }
 if(!$python){
  $winget=(Get-Command winget.exe -ErrorAction Stop).Source
  Invoke-Native $winget @('install','--id','Python.Python.3.11','--exact','--source','winget')
  Refresh-Path
  $candidate=Join-Path $env:LOCALAPPDATA 'Programs\Python\Python311\python.exe'
  if(Test-Path $candidate){$python=$candidate}
  else{$py=(Get-Command py.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source;if($py){$python=(& $py -3.11 -c 'import sys; print(sys.executable)' 2>$null | Select-Object -Last 1)}}
 }
 if(!$python -or !(Test-Path -LiteralPath $python)){throw 'Python 3.11 unavailable. Restart terminal after installation.'}
 Invoke-Native $python @('-m','venv','.video-venv')
}
$venv=Join-Path $PSScriptRoot '.video-venv\Scripts\python.exe'
Step 'Upgrade pip' {
 if(!(Test-Path $venv)){throw 'Python virtual environment missing'}
 Invoke-Native $venv @('-m','pip','install','--upgrade','pip')
}
foreach($package in @('manim','openai-whisper','opentimelineio')){
 Step $package {
  if(!(Test-Path $venv)){throw 'Python virtual environment missing'}
  Invoke-Native $venv @('-m','pip','install',$package)
 }
}
Step 'Verify JavaScript packages' {
 if(!$npm){throw 'npm not installed'}
 Invoke-Native $npm @('ls','remotion','@remotion/renderer','pixi.js','--depth=0')
}
Step 'Verify Python packages' {
 if(!(Test-Path $venv)){throw 'Python virtual environment missing'}
 Invoke-Native $venv @('-c','import manim, whisper, opentimelineio; print("Manim, Whisper, OpenTimelineIO: OK")')
}
Step 'Official Remotion and PixiJS skills for Codex' {
 if(!$npm){throw 'npm not installed'}
 $npx=Join-Path (Split-Path -Parent $npm) 'npx.cmd'
 if(!(Test-Path $npx)){throw 'npx not found'}
 Invoke-Native $npx @('--yes','skills@latest','add','https://github.com/remotion-dev/skills','--agent','codex','--skill','remotion-best-practices','--yes')
 Invoke-Native $npx @('--yes','skills@latest','add','https://github.com/pixijs/pixijs-skills','--agent','codex','--all','--yes')
 Invoke-Native $npx @('--yes','skills@latest','list','--agent','codex')
}
Write-Host 'Whisper downloads model weights when first used. Remotion may download a browser on first render.'
Write-Host "`nInstallation report: $log"
if($failed.Count){Write-Host ('Failed: '+($failed -join ', ')) -ForegroundColor Yellow}else{Write-Host 'ALL TOOLS INSTALLED' -ForegroundColor Green}
Stop-Transcript
if($failed.Count){exit 1}

