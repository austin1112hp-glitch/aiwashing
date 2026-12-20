$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'score-rules.ps1')
$root=Split-Path -Parent $PSScriptRoot
$roster=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'sp500-roster.json')|ConvertFrom-Json
$reviews=@(Get-ChildItem -LiteralPath $root -Filter 'research-*-reviews.json'|ForEach-Object {Get-Content -Raw -Encoding UTF8 $_.FullName|ConvertFrom-Json|ForEach-Object {$_}})
$seen=@{}
$issues=@()
foreach($r in $reviews){
 if($seen.ContainsKey($r.id)){$issues+="Duplicate $($r.id)"};$seen[$r.id]=$true
 if($r.id -notin $roster.companies.id){$issues+="Outside roster $($r.id)"}
 if(!$r.scope -or !$r.limitations -or !$r.overall_reasoning -or !$r.searches.Count){$issues+="Missing audit information $($r.id)"}
 $sourceIds=@($r.sources|ForEach-Object {$_.id})
 if($r.follow_up){
  if($r.follow_up.status -ne 'addressed' -or !$r.follow_up.reviewed_on -or !$r.follow_up.original_questions -or !$r.follow_up.checks.Count){$issues+="Incomplete follow-up $($r.id)"}
  if($r.follow_up.disposition -notin @('external_evidence_needed','monitoring_contested_record','resolved_in_scope')){$issues+="Invalid follow-up disposition $($r.id)"}
  foreach($id in $r.follow_up.source_ids){if($id -notin $sourceIds){$issues+="Missing follow-up source $($r.id) $id"}}
 }
 foreach($s in $r.sources){
  if($s.url -notmatch '^https?://'){$issues+="Unsafe source $($r.id)"}
  if(!$s.title -or !$s.accessed_on){$issues+="Missing source metadata $($r.id)"}
 }
 foreach($c in $r.claims){
  if(!$c.claim -or !$c.reasoning -or !$c.limitations){$issues+="Missing claim reasoning $($r.id)"}
  foreach($id in @($c.source_ids)+@($c.evidence_source_ids)){if($id -notin $sourceIds){$issues+="Missing source reference $($r.id) $id"}}
  if($null -ne $c.score -and (!(Test-ClaimScore $c) -or !$c.source_ids.Count -or !$c.evidence_source_ids.Count)){$issues+="Invalid scored claim $($r.id)"}
 }
 $scores=@($r.claims|Where-Object {$null -ne $_.score}|ForEach-Object {$_.score})
 if($scores.Count){if($r.overall_score -ne (Get-ReviewScore $r.claims)){$issues+="Wrong aggregate $($r.id)"}}
 elseif($null -ne $r.overall_score){$issues+="Unsupported aggregate $($r.id)"}
 if($r.review_status -eq 'excluded' -and (!$r.exclusion_note -or $null -ne $r.overall_score)){$issues+="Invalid exclusion $($r.id)"}
}
if($issues.Count){$issues|ForEach-Object {Write-Output $_};throw "$($issues.Count) validation issues"}
$remaining=@($roster.companies|Where-Object {!$seen.ContainsKey($_.id)}|Select-Object id,company,symbols,sector)
$followUp=@($reviews|Where-Object {$_.review_status -eq 'limited' -or @($_.claims|Where-Object {$null -eq $_.score -or $_.conditional}).Count -gt 0}|ForEach-Object {
 [ordered]@{id=$_.id;company=$_.company;symbols=$_.symbols;review_status=$_.review_status;overall_score=$_.overall_score;questions=$_.limitations;follow_up=$_.follow_up}
})
$progress=[ordered]@{roster_as_of=$roster.retrieved_on;reviewed=$reviews.Count;remaining=$remaining.Count;scored=@($reviews|Where-Object {$null -ne $_.overall_score}).Count;excluded=@($reviews|Where-Object {$_.review_status -eq 'excluded'}).Count;interpretation='Reviewed counts saved, scoped screens, not completed company-wide audits. Remaining counts companies without an initial record. Follow-up includes limited, unresolved and conditional reviews; other scores also retain scope limits.';follow_up_count=$followUp.Count;remaining_companies=$remaining;follow_up_companies=$followUp}
$addressed=@($reviews|Where-Object {$_.follow_up.status -eq 'addressed'})
$pending=@($followUp|Where-Object {$_.follow_up.status -ne 'addressed'})
$progress.follow_up_addressed_count=$addressed.Count
$progress.follow_up_pending_count=$pending.Count
$progress.follow_up_pending_companies=$pending
$progress.follow_up_addressed_companies=@($addressed|Select-Object id,company,symbols,follow_up)
$progress.interpretation+=' Addressed follow-ups have a saved additional research pass; they can still need external evidence. Pending counts records awaiting that pass. Neither label certifies company-wide accuracy.'
[IO.File]::WriteAllText((Join-Path $root 'company-review-progress.json'),($progress|ConvertTo-Json -Depth 12),(New-Object Text.UTF8Encoding($false)))
Write-Output "Validated $($reviews.Count) scoped screens; $($remaining.Count) lack an initial record; $($followUp.Count) require follow-up."
Write-Output "$($addressed.Count) follow-ups addressed; $($pending.Count) await a follow-up research pass."
