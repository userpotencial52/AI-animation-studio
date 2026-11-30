param([ValidateSet('read','write')][string]$Mode)
$ErrorActionPreference='Stop'
$dir=Join-Path $env:LOCALAPPDATA 'FrameForge'
$file=Join-Path $dir 'settings.dpapi'
Add-Type -AssemblyName System.Security
if($Mode -eq 'read'){
 if(!(Test-Path -LiteralPath $file)){[Console]::Write('{}');exit 0}
 $data=[Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($file),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
 [Console]::OutputEncoding=[Text.Encoding]::UTF8
 [Console]::Write([Text.Encoding]::UTF8.GetString($data))
}else{
 [Console]::InputEncoding=[Text.Encoding]::UTF8
 $data=[Text.Encoding]::UTF8.GetBytes([Console]::In.ReadToEnd())
 $encrypted=[Security.Cryptography.ProtectedData]::Protect($data,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
 [IO.Directory]::CreateDirectory($dir)|Out-Null
 [IO.File]::WriteAllBytes($file,$encrypted)
}
