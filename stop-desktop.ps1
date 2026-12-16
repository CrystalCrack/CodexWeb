$ErrorActionPreference='Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$target=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($env:CODEX_WEB_TARGET))
if ([string]::IsNullOrWhiteSpace($target)) {exit 1}
$package=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
if (!$package) {exit 1}
$appPath=Join-Path $package.InstallLocation 'app'
$allowed=@((Join-Path $appPath 'ChatGPT.exe'),(Join-Path $appPath 'Codex.exe'))
$session=(Get-Process -Id $PID).SessionId
$windows=@(Get-Process -Name 'ChatGPT','Codex' -ErrorAction SilentlyContinue | Where-Object {
  $_.MainWindowHandle -ne 0 -and $_.SessionId -eq $session -and $_.Path -in $allowed
})
if ($windows.Count -ne 1) {exit 2}
$window=[System.Windows.Automation.AutomationElement]::FromHandle($windows[0].MainWindowHandle)
$buttons=[System.Windows.Automation.PropertyCondition]::new(
  [System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Button)
$scope=[System.Windows.Automation.TreeScope]::Descendants
$stopName='^(?:Stop(?: (?:generating|generation|turn|task|response|current task|running))?|\u505c\u6b62(?:\u5f53\u524d)?(?:\u751f\u6210|\u56de\u7b54|\u54cd\u5e94|\u4efb\u52a1|\u8fd0\u884c|\u6267\u884c|\u5904\u7406)?|\u4e2d\u65ad(?:\u4efb\u52a1)?)(?:\s*[\(\uff08]?(?:Esc|Escape)[\)\uff09]?)?$'
$expected='STOP'
if ($env:CODEX_WEB_RESUME -eq '1') {
  $expected='RESUME'
  $stopName='^(?:Resume(?: (?:the )?(?:interrupted )?(?:turn|task|response|work|generation))?|Continue(?: task)?|(?:\u7ee7\u7eed|\u6062\u590d|\u5f00\u59cb)(?:\u5df2\u4e2d\u65ad\u7684)?(?:\u5f53\u524d)?(?:\u4efb\u52a1|\u8fd0\u884c|\u6267\u884c|\u751f\u6210|\u56de\u7b54)?)(?:\s*[\(\uff08]?(?:Enter|Return)[\)\uff09]?)?$'
}
function Find-CodexStopButton {
  $box=$window.Current.BoundingRectangle
  if ($box.Width -lt 300 -or $box.Height -lt 270 -or $window.Current.IsOffscreen) {return}
  $headers=@()
  $stops=@()
  foreach ($control in $window.FindAll($scope,$buttons)) {
    $info=$control.Current
    if ($info.IsOffscreen -or !$info.IsEnabled) {continue}
    $rect=$info.BoundingRectangle
    if ($rect.IsEmpty -or $rect.Width -lt 4 -or $rect.Height -lt 4) {continue}
    $name=($info.Name -replace '\s+',' ').Trim()
    if ($name -ceq $target -and $rect.Top -ge $box.Top -and $rect.Top -lt ($box.Top+[Math]::Min(175,$box.Height*0.27))) {
      $headers+=$control
    }
    if ($name -match $stopName -and $rect.Top -gt ($box.Top+$box.Height*0.55) -and
      $rect.Width -lt 120 -and $rect.Height -lt 120 -and $rect.Left -gt ($box.Left+$box.Width*0.3)) {
      $stops+=$control
    }
  }
  if ($headers.Count -ne 1 -or $stops.Count -ne 1) {return}
  if ($headers[0].Current.BoundingRectangle.Left -ge $stops[0].Current.BoundingRectangle.Left) {return}
  return $stops[0]
}
$button=$null
for ($i=0;$i -lt 6 -and !$button;$i++) {
  Start-Sleep -Milliseconds 200
  $button=Find-CodexStopButton
}
if (!$button) {exit 3}
[Console]::WriteLine('READY')
[Console]::Out.Flush()
if ([Console]::ReadLine() -cne $expected) {exit 4}
$again=Find-CodexStopButton
if (!$again -or ![System.Windows.Automation.Automation]::Compare($button,$again)) {exit 5}
$invoke=$again.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
$invoke.Invoke()
exit 0
