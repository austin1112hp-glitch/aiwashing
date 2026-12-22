# Run from a local checkout, without a server or network fetches.
param([string]$Browser = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",[switch]$Record)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$source = [uri](Join-Path $root 'phase1-tests.html')
$profile = Join-Path ([IO.Path]::GetTempPath()) ('acr-phase1-' + [guid]::NewGuid())
$target = Join-Path $root 'development\phase1-results.json'
$dump = "$profile.html"
$argsList = @('--headless','--disable-gpu','--no-first-run','--disable-background-networking',
  "--user-data-dir=""$profile""",'--dump-dom',$source.AbsoluteUri)
$proc = Start-Process -FilePath $Browser -ArgumentList $argsList -Wait -WindowStyle Hidden -PassThru -RedirectStandardOutput $dump
if ($proc.ExitCode -ne 0) { throw 'Browser failed' }
$html = [IO.File]::ReadAllText($dump)
$match = [regex]::Match($html,'(?s)<script type="application/json" id="report">(.*?)</script>')
if (!$match.Success) { throw "No test report. Inspect $dump" }
$json = $match.Groups[1].Value.Replace("`r",'').TrimEnd()
$result = ConvertFrom-Json $json
if (!$result.passed -or $result.failures.Count) { throw "Tests failed. $($result.failures -join ', ')" }
if ($Record) {
  [IO.File]::WriteAllText($target,$json + [char]10,(New-Object Text.UTF8Encoding($false)))
} elseif ([IO.File]::ReadAllText($target).Replace("`r",'').TrimEnd() -cne $json) {
  throw "Development results differ from the recorded run. Inspect $dump"
}
Write-Output "$($result.passed) checks passed. $($result.version). $($result.math.input.Count) scored concerns."
