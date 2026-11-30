$ErrorActionPreference='Stop'
$codex=(Get-Command codex.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if(!$codex){
 $app=Get-AppxPackage -Name 'OpenAI.Codex' -ErrorAction SilentlyContinue | Sort-Object Version -Descending | Select-Object -First 1
 if($app){$codex=Join-Path $app.InstallLocation 'app\resources\codex.exe'}
}
if(!$codex){Write-Host 'Install Codex CLI: https://learn.chatgpt.com/docs/codex/cli';exit 1}
& $codex login
& $codex login status
