param([string[]]$Batches)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'score-rules.ps1')
$root=Split-Path -Parent $PSScriptRoot
$updates=@{}
foreach($batch in $Batches){foreach($r in (Get-Content -Raw -Encoding UTF8 (Join-Path $root $batch)|ConvertFrom-Json)){
 if(!$r.id){throw "Invalid batch record in $batch; expected a plain JSON array"}
 if($updates.ContainsKey($r.id)){throw "Duplicate update $($r.id)"}
 $ids=@($r.sources.id)
 if(@($ids|Sort-Object -Unique).Count -ne $ids.Count){throw "Duplicate source IDs $($r.id)"}
 foreach($s in $r.sources){if(!$s.title -or !$s.accessed_on -or $s.url -notmatch '^https?://' -or ($r.id -like 'CSI*' -and !$s.review_basis)){throw "Incomplete source metadata $($r.id): $($s.id)"}}
 if(!$r.scope -or !$r.limitations -or !$r.overall_reasoning){throw "Missing scope $($r.id)"}
 foreach($c in $r.claims){
  foreach($id in @($c.source_ids)+@($c.evidence_source_ids)){if($id -notin $ids){throw "Missing source $($r.id): $id"}}
  if($null -ne $c.score -and (!(Test-ClaimScore $c) -or !$c.evidence -or !$c.reasoning -or !$c.limitations)){throw "Invalid assessment $($r.id)"}
 }
 $scores=@($r.claims|Where-Object {$null -ne $_.score}|ForEach-Object {$_.score})
 if($scores.Count -and $r.overall_score -ne (Get-ReviewScore $r.claims)){throw "Aggregate mismatch $($r.id)"}
 if(!$scores.Count -and $null -ne $r.overall_score){throw "Unsupported score $($r.id)"}
 if(!$r.eligibility.reason -or !$r.research_protocol){throw "Missing eligibility/protocol $($r.id)"}
 $p=$r.research_protocol
 if($p.status -eq 'complete' -and ($p.queries.Count -lt 2 -or !$p.opened_source_ids.Count -or !$p.alternative_strategy -or $r.eligibility.status -eq 'pending')){throw "Incomplete claimed protocol $($r.id)"}
 $updates[$r.id]=$r
}}
$files=@(Get-ChildItem $root -Filter 'research-*-reviews.json')+@(Get-ChildItem $root -Filter 'csi300-reviews-*.json')+@(Get-ChildItem $root -Filter 'followup-*-updates.json')
$staged=@{};$matched=@{}
foreach($file in $files){
 $rows=@(Get-Content -Raw -Encoding UTF8 $file.FullName|ConvertFrom-Json|ForEach-Object {$_});$dirty=$false
 for($i=0;$i -lt $rows.Count;$i++){
  $old=$rows[$i];if(!$old.id){throw "Invalid canonical record in $($file.Name)"};if(!$updates.ContainsKey($old.id)){continue};$new=$updates[$old.id]
  if($file.Name -notlike 'followup-*'){$matched[$old.id]=$true}
  if(($old|ConvertTo-Json -Depth 50 -Compress) -ceq ($new|ConvertTo-Json -Depth 50 -Compress)){continue}
  if($old.reviewed_on -gt $new.reviewed_on){throw "Newer canonical review $($old.id)"}
  if($null -ne $old.overall_score){throw "Established score requires manual reconciliation: $($old.id)"}
  foreach($s in $old.sources){if($s.id -notin $new.sources.id){throw "Removed source $($old.id): $($s.id)"}}
  foreach($c in $old.claims){if($c.claim -notin $new.claims.claim){throw "Removed claim $($old.id)"}}
  $rows[$i]=$new;$dirty=$true
 }
 if($dirty){$staged[$file.FullName]=ConvertTo-Json -InputObject $rows -Depth 50}
}
if($matched.Count -ne $updates.Count){throw 'Unmatched canonical records'}
$backup=Join-Path $root ('research-backups/'+[guid]::NewGuid().ToString())
if($staged.Count){New-Item -ItemType Directory -Path $backup -Force|Out-Null}
foreach($path in $staged.Keys){Copy-Item -LiteralPath $path -Destination (Join-Path $backup (Split-Path -Leaf $path))}
foreach($path in $staged.Keys){[IO.File]::WriteAllText($path,$staged[$path],(New-Object Text.UTF8Encoding($false)))}
Write-Output "Integrated $($updates.Count) reviews into $($staged.Count) files."
