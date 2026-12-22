# Run from a local checkout, without a server or network fetches.
param([string]$Browser = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",[switch]$Record,[switch]$VerifyHistory)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$source = [uri](Join-Path $root 'phase1-tests.html')
$profile = Join-Path ([IO.Path]::GetTempPath()) ('acr-phase1-' + [guid]::NewGuid())
$target = Join-Path $root 'development\phase1_2_4-results.json'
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
# Compare the complete arithmetic block, including all per-company scenario changes.
$prior = [IO.File]::ReadAllText((Join-Path $root 'development\phase1-results.json')).Replace("`r",'')
$pattern = '(?s)"math": (.*?),\n  "development":'
$math = [regex]::Match($json,$pattern).Groups[1].Value
if (!$math -or $math -cne [regex]::Match($prior,$pattern).Groups[1].Value) { throw 'Phase 1 sensitivity calculations changed' }
$before = ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $root 'development\phase1_1-before.json')))
if ($before.probes.Count -ne $result.reliability.Count) { throw 'Different probe count' }
foreach ($row in $result.reliability) {
  $old = $before.probes[$row.id - 1]
  if ($row.claim -cne $old.claim -or $row.text -cne $old.text) { throw "Different probe $($row.id)" }
}
Write-Output "All $($result.reliability.Count) audit inputs and the complete Phase 1 math output match."
$phase12 = [IO.File]::ReadAllText((Join-Path $root 'development\phase1_2-results.json')).Replace("`r",'').TrimEnd()
# Keep a single copy of the unchanged math and original development summaries.
$section = '(?s)  "math": .*?(?=  "reliability": \[)'
$frozen = [regex]::Match($phase12,$section).Value
if (!$frozen -or $frozen -cne [regex]::Match($json,$section).Value) { throw 'Phase 1.2 math or development summaries changed' }
$json = $json.Replace($frozen,'  "mathAndDevelopment": "phase1_2-results.json",' + [char]10)
# The previous 900 checks must still reproduce their complete recorded output.
# Compare before replacing the unchanged block with a reference in the new record.
$phase121 = [IO.File]::ReadAllText((Join-Path $root 'development\phase1_2_1-results.json')).Replace("`r",'').TrimEnd()
$previous = $phase121.Substring($phase121.IndexOf('  "mathAndDevelopment":')).TrimEnd('}').TrimEnd()
$existing = [regex]::Match($json,'(?s)  "mathAndDevelopment": .*?(?=,\n  "corrections":)').Value
if (!$existing -or $existing.Replace('scope-rules-2.2.4','scope-rules-2.2.1') -cne $previous -or
    $result.passed -ne 900 + $result.corrections.cases.Count + $result.premerge.cases.Count + $result.ownership.cases.Count) { throw 'The previous 900 checks changed' }
$json = $json.Replace($existing,'  "unchangedChecks": "phase1_2_1-results.json"')
# Preserve every 2.2.2 trace, including the decisions on the 56 corrective cases.
$phase122 = [IO.File]::ReadAllText((Join-Path $root 'development\phase1_2_2-results.json')).Replace("`r",'').TrimEnd()
$reference = $phase122.Substring($phase122.IndexOf('  "unchangedChecks":')).TrimEnd('}').TrimEnd()
$retained = [regex]::Match($json,'(?s)  "unchangedChecks": .*?(?=,\n  "premerge":)').Value
if (!$retained -or $retained.Replace('scope-rules-2.2.4','scope-rules-2.2.2') -cne $reference -or
    $result.passed -ne 956 + $result.premerge.cases.Count + $result.ownership.cases.Count) { throw 'The previous 956 checks changed' }
$json = $json.Replace($retained,'  "unchangedChecks": "phase1_2_2-results.json"')
# Require the full pre-merge record before referencing it in the ownership results.
$phase123 = [IO.File]::ReadAllText((Join-Path $root 'development\phase1_2_3-results.json')).Replace("`r",'').TrimEnd()
$reference223 = $phase123.Substring($phase123.IndexOf('  "unchangedChecks":')).TrimEnd('}').TrimEnd()
$premerge = [regex]::Match($json,'(?s)  "unchangedChecks": .*?(?=,\n  "ownership":)').Value
if (!$premerge -or $premerge.Replace('scope-rules-2.2.4','scope-rules-2.2.3') -cne $reference223 -or
    $result.passed -ne 997 + $result.ownership.cases.Count) { throw 'The previous 997 checks changed' }
$json = $json.Replace($premerge,'  "unchangedChecks": "phase1_2_3-results.json"')
Write-Output "997 previous checks and $($result.ownership.cases.Count) ownership checks passed."
if ($VerifyHistory) {
  function Read-ArchivedDetectorReport($commit, $manifest, $folder) {
    $paths = (Get-Content -LiteralPath (Join-Path $root $manifest) -Encoding UTF8 -Raw | ConvertFrom-Json).gitBlobs.PSObject.Properties.Name
    git -C $root archive --format=zip --output="$folder.zip" $commit -- $paths
    if ($LASTEXITCODE) { throw "The reviewed tree $commit is unavailable" }
    Expand-Archive -LiteralPath "$folder.zip" -DestinationPath $folder
    $argsList[-1] = ([uri](Join-Path $folder 'phase1-tests.html')).AbsoluteUri
    $proc = Start-Process -FilePath $Browser -ArgumentList $argsList -Wait -WindowStyle Hidden -PassThru -RedirectStandardOutput "$folder.html"
    $archived = [regex]::Match([IO.File]::ReadAllText("$folder.html"),'(?s)<script type="application/json" id="report">(.*?)</script>')
    if ($proc.ExitCode -or !$archived.Success) { throw "Archived run failed. Inspect $folder.html" }
    return $archived.Groups[1].Value.Replace("`r",'').TrimEnd()
  }
  $reviewed223 = 'fba329244c17a2a1e7d63f745e9ed588551da2fa'
  git -C $root diff --exit-code --quiet $reviewed223 -- development/phase1_2_3-manifest.json development/phase1_2_3-results.json development/premerge-checks.js PHASE1_2_3_REPORT.md
  if ($LASTEXITCODE) { throw 'The reviewed Phase 1.2.3 record is missing or changed' }
  $original = Read-ArchivedDetectorReport $reviewed223 'development/phase1_2_3-manifest.json' "$profile-phase123"
  $compact = $original.Replace($frozen,'  "mathAndDevelopment": "phase1_2-results.json",' + [char]10)
  $compact = $compact.Replace($previous.Replace('scope-rules-2.2.1','scope-rules-2.2.3'),'  "unchangedChecks": "phase1_2_1-results.json"')
  if ($compact.Replace($reference.Replace('scope-rules-2.2.2','scope-rules-2.2.3'),'  "unchangedChecks": "phase1_2_2-results.json"') -cne $phase123) {
    throw 'The archived Phase 1.2.3 suite did not reproduce'
  }
  Write-Output "Verified $reviewed223 and all 997 original checks."
  $reviewed222 = '5395dbd61f1ccc1ac6391c94a284a4357a31f18e'
  git -C $root diff --exit-code --quiet $reviewed222 -- development/phase1_2_2-manifest.json development/phase1_2_2-results.json development/corrective-checks.js PHASE1_2_2_REPORT.md
  if ($LASTEXITCODE) { throw 'The reviewed Phase 1.2.2 record is missing or changed' }
  $original = Read-ArchivedDetectorReport $reviewed222 'development/phase1_2_2-manifest.json' "$profile-phase122"
  $compact = $original.Replace($frozen,'  "mathAndDevelopment": "phase1_2-results.json",' + [char]10)
  if ($compact.Replace($previous.Replace('scope-rules-2.2.1','scope-rules-2.2.2'),'  "unchangedChecks": "phase1_2_1-results.json"') -cne $phase122) {
    throw 'The archived Phase 1.2.2 suite did not reproduce'
  }
  Write-Output "Verified $reviewed222 and all 956 original checks."
  $patch = '038ed9d766f8c5101970c5de8eacfb09a70812f3'
  git -C $root diff --exit-code --quiet $patch -- development/phase1_2_1-manifest.json development/phase1_2_1-results.json development/patch-checks.js development/semantic-consistency.js FINAL_PATCH_REPORT.md
  if ($LASTEXITCODE) { throw 'The reviewed Phase 1.2.1 record is missing or changed' }
  $original = Read-ArchivedDetectorReport $patch 'development/phase1_2_1-manifest.json' "$profile-phase121"
  if ($original.Replace($frozen,'  "mathAndDevelopment": "phase1_2-results.json",' + [char]10) -cne $phase121) {
    throw 'The archived Phase 1.2.1 suite did not reproduce'
  }
  Write-Output "Verified $patch and all 900 original checks."
  # Use the archived expectations as well as the archived detector. The active
  # boundary suite now tests adverse direction separately from literal truth.
  $base = 'cd7a0995e4508e5a0ef9e59236037b4d5f365f3b'
  git -C $root diff --exit-code --quiet $base -- development/phase1_2-before.json development/phase1_2-manifest.json development/phase1_2-results.json PHASE1_2_REPORT.md
  if ($LASTEXITCODE) { throw 'The reviewed Phase 1.2 record is missing or changed' }
  $snapshot = "$profile-phase12"
  if ((Read-ArchivedDetectorReport $base 'development/phase1_2-manifest.json' $snapshot) -cne $phase12) {
    throw "The archived Phase 1.2 suite did not reproduce. Inspect $snapshot.html"
  }
  Write-Output "Verified $base and all 816 original checks with historical expectations."

  $revision = '6a4d99b6b1a0470b782baa1d924fe64d7a0f9dba'
  if ($revision -cne $before.commit) { throw 'Unexpected starting commit' }
  $saved = @('development/phase1-manifest.json','development/phase1-results.json','development/math.js','development/checks.js',
    'claim-engine.js','evaluation-data.js','evaluate.js','aiwashing-company-core.js','aiwashing-detector-core.js',
    'screening-directory.js','sensitivity.js','scripts/score-rules.ps1','research','releases',
    'aiwashing-company-data.js','aiwashing-cases.json','sp500-screening-data.js','tsx-screening-data.js','csi300-screening-data.js',
    'sp500-screening-data.json','tsx-screening-data.json','csi300-screening-data.json')
  git -C $root diff --exit-code --quiet $revision -- $saved
  if ($LASTEXITCODE) { throw 'The preserved inputs, scoring code or published data differ from Phase 1, or the commit is missing' }
  # Extract only the old four scripts. No switching branches, fetching tags or modifying the checkout.
  $work = "$profile-history"
  git -C $root archive --format=zip --output="$work.zip" $revision detector
  if ($LASTEXITCODE) { throw 'Original commit unavailable. Use a full checkout containing the Phase 1 branch.' }
  Expand-Archive -LiteralPath "$work.zip" -DestinationPath $work
  $page = @'
<!doctype html><meta charset="utf-8">
<script src="detector/config.js"></script><script src="detector/claims.js"></script>
<script src="detector/evidence.js"></script><script src="detector/engine.js"></script>
<pre id="history"></pre><script>
const audit=__INPUT__;
const failed=audit.probes.filter(p=>{
 const result=ClaimEngine.analyze(p.claim,[{...audit.source,text:p.text}],audit.cutoff)
  .map(r=>({facet:r.facet,label:r.label,confidence:r.confidence,rule:r.rule,checks:r.checks.map(x=>x.rule),mechanisms:r.mechanisms.map(x=>x.id)}));
 return JSON.stringify(result)!==JSON.stringify(p.before);
});
document.querySelector('#history').textContent=ClaimEngine.version===audit.version&&!failed.length?'match':'mismatch '+failed.map(x=>x.id);
</script>
'@
  $probes = [IO.File]::ReadAllText((Join-Path $root 'development\phase1_1-before.json')).Replace('<','\u003c')
  $auditPath = Join-Path $work 'audit.html'
  [IO.File]::WriteAllText($auditPath,$page.Replace('__INPUT__',$probes))
  $argsList[-1] = ([uri]$auditPath).AbsoluteUri
  $proc = Start-Process -FilePath $Browser -ArgumentList $argsList -Wait -WindowStyle Hidden -PassThru -RedirectStandardOutput "$work.html"
  if ($proc.ExitCode -or ![IO.File]::ReadAllText("$work.html").Contains('<pre id="history">match</pre>')) {
    throw "Original verdicts changed. Inspect $work.html"
  }
  Write-Output "Verified $revision original traces and preserved inputs."
  # Re-run the same semantic probes against the reviewed Phase 1.1 code.
  $reviewed = '39ec2894e3d75e81ca17d63ad341a5000327c138'
  git -C $root diff --exit-code --quiet $reviewed -- development/phase1_1-before.json development/phase1_1-results.json development/phase1_1-manifest.json development/reliability.js
  if ($LASTEXITCODE) { throw 'Missing reviewed revision or changed Phase 1.1 archive' }
  $work = "$profile-reviewed"
  git -C $root archive --format=zip --output="$work.zip" $reviewed detector
  if ($LASTEXITCODE) { throw 'Reviewed detector unavailable in this checkout' }
  Expand-Archive -LiteralPath "$work.zip" -DestinationPath $work
  Copy-Item -LiteralPath (Join-Path $snapshot 'development\semantic-consistency.js') -Destination $work
  $page = @'
<!doctype html><meta charset="utf-8">
<script src="detector/config.js"></script><script src="detector/claims.js"></script>
<script src="detector/evidence.js"></script><script src="detector/engine.js"></script>
<script src="semantic-consistency.js"></script>
<script id="before" type="application/json"></script>
<script>document.getElementById('before').textContent=JSON.stringify(semanticChecks(),null,2);</script>
'@
  $auditPath = Join-Path $work 'audit.html'
  [IO.File]::WriteAllText($auditPath,$page)
  $argsList[-1] = ([uri]$auditPath).AbsoluteUri
  $proc = Start-Process -FilePath $Browser -ArgumentList $argsList -Wait -WindowStyle Hidden -PassThru -RedirectStandardOutput "$work.html"
  $found = [regex]::Match([IO.File]::ReadAllText("$work.html"),'(?s)<script id="before" type="application/json">(.*?)</script>')
  $expected = [IO.File]::ReadAllText((Join-Path $root 'development\phase1_2-before.json'))
  if ($proc.ExitCode -or !$found.Success -or $found.Groups[1].Value.Replace("`r",'').TrimEnd() -cne $expected.Replace("`r",'').TrimEnd()) {
    throw "Reviewed semantic results differ. Inspect $work.html"
  }
  Write-Output "Verified $reviewed semantic traces and preserved records."
}
if ($Record) {
  [IO.File]::WriteAllText($target,$json + [char]10,(New-Object Text.UTF8Encoding($false)))
} elseif ([IO.File]::ReadAllText($target).Replace("`r",'').TrimEnd() -cne $json) {
  throw "Development results differ from the recorded run. Inspect $dump"
}
Write-Output "$($result.passed) checks passed. $($result.version). $($result.math.input.Count) scored concerns."
