# Return only this user's installed Codex desktop connector, in this login session.
# This lets Codex Web reconnect when the desktop app gets a new pipe on restart.
$ErrorActionPreference='Stop'
$package=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
if (!$package) { exit 1 }
$appPath=Join-Path $package.InstallLocation 'app'
$allowed=@((Join-Path $appPath 'ChatGPT.exe'), (Join-Path $appPath 'Codex.exe'))
$session=(Get-Process -Id $PID).SessionId
Add-Type @'
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;
public static class CodexPipe {
 [DllImport("kernel32.dll", SetLastError = true)]
 public static extern bool GetNamedPipeServerProcessId(SafePipeHandle handle, out uint proc);
}
'@
$names=[IO.Directory]::GetFiles('\\.\pipe\','codex-app-tools-*')
$matched=@()
foreach($name in $names){
 if($name -notmatch '^\\\\\.\\pipe\\codex-app-tools-[0-9a-f-]{36}$'){continue}
 $pipe=[IO.Pipes.NamedPipeClientStream]::new('.', [IO.Path]::GetFileName($name), [IO.Pipes.PipeDirection]::InOut, [IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Anonymous)
 try{
   $pipe.Connect(400)
   [uint32]$serverId=0
   if(![CodexPipe]::GetNamedPipeServerProcessId($pipe.SafePipeHandle,[ref]$serverId)){continue}
   $proc=Get-Process -Id $serverId
   if ($proc.SessionId -ne $session -or $proc.Path -notin $allowed) {continue}
   $sid=(Invoke-CimMethod -InputObject (Get-CimInstance Win32_Process -Filter "ProcessId=$serverId") -MethodName GetOwnerSid).Sid
   if($sid -eq [Security.Principal.WindowsIdentity]::GetCurrent().User.Value){$matched+=$name}
 }catch{continue}finally{$pipe.Dispose()}
}
if ($matched.Count -ne 1) { exit 1 }
Write-Output $matched[0]
