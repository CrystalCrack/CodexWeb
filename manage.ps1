param([ValidateSet('start','stop','status')][string]$Action='start')
$ErrorActionPreference='Stop'
$base = $PSScriptRoot
$entry = Get-Item -LiteralPath $base -Force
if ($entry.LinkType -eq 'Junction' -and $entry.Target) { $base = @($entry.Target)[0] }
$pidFile = Join-Path $base '.pid'
$server = Join-Path $base 'server.mjs'
$localUrl = 'http://127.0.0.1:17863'
function Get-BridgeProcess {
    if (!(Test-Path -LiteralPath $pidFile)) {return}
    $pidText = (Get-Content -LiteralPath $pidFile -Raw).Trim()
    if ($pidText -notmatch '^\d+$') {return}
    $p = Get-CimInstance Win32_Process -Filter "ProcessId=$pidText AND Name='node.exe'"
    if ($p -and $p.CommandLine.Contains($server)) {return $p}
}
$bridge = Get-BridgeProcess
if ($Action -eq 'stop') {
    if ($bridge) {
        Stop-Process -Id $bridge.ProcessId -ErrorAction Stop
        Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
    }
    Write-Output 'Codex Web stopped.'
    exit 0
}
if ($Action -eq 'start' -and !$bridge) {
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    $env:BRIDGE_DRIVES = ((Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3').DeviceID -join ',')
    $env:BRIDGE_TS = Join-Path $env:ProgramFiles 'Tailscale\tailscale.exe'
    $pkg = Get-AppxPackage -Name OpenAI.Codex -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($pkg) { $env:BRIDGE_CODEX = Join-Path $pkg.InstallLocation 'app\resources\codex.exe' }
    if (!$env:BRIDGE_CODEX -or !(Test-Path -LiteralPath $env:BRIDGE_CODEX)) { $env:BRIDGE_CODEX = (Get-Command codex.exe -ErrorAction Stop).Source }
    $tailscaleUi = Join-Path $env:ProgramFiles 'Tailscale\tailscale-ipn.exe'
    if ((Test-Path -LiteralPath $tailscaleUi) -and !(Get-Process -Name 'tailscale-ipn' -ErrorAction SilentlyContinue)) {
        Start-Process -WindowStyle Hidden -FilePath $tailscaleUi
    }
    $proc = Start-Process -WindowStyle Hidden -FilePath $node -ArgumentList ('"'+$server+'"') -WorkingDirectory $base -PassThru -RedirectStandardOutput (Join-Path $base '.server.log') -RedirectStandardError (Join-Path $base '.errors.log')
    for ($i=0;$i -lt 25;$i++) {
        Start-Sleep -Milliseconds 250
        if ($proc.HasExited) {throw 'Cannot start Codex Web. Check .errors.log and port 17863.'}
        $bridge = Get-BridgeProcess
        if ($bridge -and $bridge.ProcessId -eq $proc.Id) {break}
    }
}
if (!$bridge) {Write-Output 'Codex Web is offline.'; exit 1}
Write-Output "Codex Web PID $($bridge.ProcessId)"
Write-Output $localUrl
$tailscaleCli = Join-Path $env:ProgramFiles 'Tailscale\tailscale.exe'
if (Test-Path -LiteralPath $tailscaleCli) {
    $tailIp = & $tailscaleCli ip -4 2>$null | Select-Object -First 1
    if ($tailIp) {Write-Output ('http://'+$tailIp+':17863')}
}
try {
    $sessionInfo = Invoke-RestMethod -Uri ($localUrl+'/api/session') -Method Post -ContentType 'application/json' -Headers @{'X-Codex-Web'='1'} -Body '{}' -TimeoutSec 3
    if ($sessionInfo.https) {Write-Output $sessionInfo.https}
} catch {Write-Output 'Web service is starting.'}
