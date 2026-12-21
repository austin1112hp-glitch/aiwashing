$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'score-rules.ps1')
. (Join-Path $PSScriptRoot 'extend-coverage.ps1')
$eligibilityAudit=Get-Content -Raw -Encoding UTF8 (Join-Path (Split-Path $PSScriptRoot -Parent) 'tsx-eligibility-audit.json')|ConvertFrom-Json
$targets=@{}
foreach($target in $eligibilityAudit.entries){$targets.Add($target.id,$target)}
$root=Split-Path $PSScriptRoot -Parent
$roster=Get-Content (Join-Path $root 'tsx-roster.json') -Raw -Encoding UTF8|ConvertFrom-Json
$reviews=@{}
foreach($file in Get-ChildItem $root -Filter 'tsx-reviews-*.json'){
 foreach($r in (Get-Content $file.FullName -Raw -Encoding UTF8|ConvertFrom-Json)){
  if($reviews.ContainsKey($r.id) -or $r.id -notin $roster.companies.id){throw "Duplicate/unknown issuer $($r.id)"}
  if(!$r.scope -or !$r.limitations -or !$r.claims.Count -or !$r.sources.Count){throw "Incomplete review $($r.id)"}
  $member=$roster.companies|Where-Object {$_.id -eq $r.id}|Select-Object -First 1
  if(@(Compare-Object @($member.symbols) @($r.symbols)).Count){throw "Ticker mismatch $($r.id)"}
  $ids=@($r.sources.id)
  if(@($ids|Sort-Object -Unique).Count -ne $ids.Count){throw 'Duplicate source IDs'}
  foreach($s in $r.sources){if($s.url -notmatch '^https?://' -or !$s.title -or !$s.review_basis -or !$s.accessed_on){throw 'Incomplete source'}}
  foreach($c in $r.claims){
   if(!$c.claim -or !$c.evidence -or !$c.reasoning -or !$c.limitations){throw 'Incomplete claim'}
   foreach($id in @($c.source_ids)+@($c.evidence_source_ids)){if($id -notin $ids){throw 'Missing source reference'}}
   if($null -ne $c.score -and (!(Test-ClaimScore $c) -or !$c.source_ids.Count -or !$c.evidence_source_ids.Count)){throw 'Unsupported score'}
  }
  $scores=@($r.claims|Where-Object {$null -ne $_.score}|ForEach-Object {$_.score})
  if($scores.Count){if($r.overall_score -ne (Get-ReviewScore $r.claims)){throw 'Aggregate mismatch'}}
  elseif($null -ne $r.overall_score){throw 'Missing evidence cannot produce a score'}
  if($targets.ContainsKey($r.id)){
   $target=$targets[$r.id]
   $linked=@($r.claims|Where-Object {$_.claim -ceq $target.claim})
   if($linked.Count -ne 1 -or $r.symbols -notcontains $target.symbol -or !@($r.sources|Where-Object {$_.id -in $linked[0].source_ids -and $_.title -and $_.url -match '^https?://'}).Count){throw "Review eligibility source for $($r.id)"}
   $r|Add-Member eligibility ([pscustomobject]@{status='eligible';reason=$target.claim;source_ids=$linked[0].source_ids;review_basis=$eligibilityAudit.basis}) -Force
   $targets.Remove($r.id)
  }
  Add-CoveragePass $r
  $reviews[$r.id]=$r
 }
}
$discovery=@{}
$webDiscovery=@{}
if(Test-Path (Join-Path $root 'tsx-web-discovery.json')){
 foreach($item in (Get-Content (Join-Path $root 'tsx-web-discovery.json') -Raw -Encoding UTF8|ConvertFrom-Json).companies){
  if($item.id -notin $roster.companies.id -or $webDiscovery.ContainsKey($item.id)){throw 'Duplicate/unknown web discovery record'}
  foreach($lead in $item.leads){if($lead.url -notmatch '^https?://' -or $lead.article_reviewed -or $lead.entity_verified){throw 'Invalid unverified discovery lead'}}
  $webDiscovery[$item.id]=$item
 }
}
if(Test-Path (Join-Path $root 'tsx-research.json')){foreach($item in (Get-Content (Join-Path $root 'tsx-research.json') -Raw -Encoding UTF8|ConvertFrom-Json).companies){if($item.id -notin $roster.companies.id -or $discovery.ContainsKey($item.id)){throw 'Duplicate/unknown collection record'};$discovery[$item.id]=$item}}
$records=@(foreach($c in $roster.companies){
 $research=$discovery[$c.id]
 if($research -and $webDiscovery.ContainsKey($c.id)){$research|Add-Member -NotePropertyName web_discovery -NotePropertyValue $webDiscovery[$c.id] -Force}
 $c|Add-Member -NotePropertyName historical_case_ids -NotePropertyValue @() -Force
 if($c.symbols -contains 'TRI'){$c.historical_case_ids=@('AW046')}
 $c|Add-Member -NotePropertyName primary_claims -NotePropertyValue @() -Force
 $c|Add-Member -NotePropertyName related_evidence -NotePropertyValue @() -Force
 $c|Add-Member -NotePropertyName company_review -NotePropertyValue $reviews[$c.id] -Force
 $c|Add-Member -NotePropertyName research -NotePropertyValue $research -Force
 $c
})
$pending=@($records|Where-Object {!$_.company_review}|Select-Object id,company,symbols)
$followup=@($records|Where-Object {$_.company_review -and ($_.company_review.review_status -eq 'limited' -or @($_.company_review.claims|Where-Object {$null -eq $_.score -or $_.conditional}).Count)}|Select-Object id,company,symbols)
$coverage=[ordered]@{companies=$records.Count;securities=@($records.symbols).Count;collected=@($records|Where-Object {$_.research.news_status -eq 'collected'}).Count;collection_attempted=@($records|Where-Object {$_.research -and $_.research.news_status -ne 'blocked'}).Count;collection_blocked=@($records|Where-Object {$_.research.news_status -eq 'blocked'}).Count;news_feeds=@($records|Where-Object {$_.research.news_status -eq 'collected'}).Count;with_errors=@($records|Where-Object {$_.research.errors.Count}).Count;reviewed=$reviews.Count;review_pending=$pending.Count;review_scored=@($records|Where-Object {$null -ne $_.company_review.overall_score}).Count;excluded=0;excluded_products=$roster.excluded_products.Count;follow_up=$followup.Count}
$data=[ordered]@{schema='tsx-screening/1';as_of=$roster.as_of;scope=$roster.scope;coverage=$coverage;roster_sources=@($roster.source,$roster.classification_source);companies=$records}
$coverage.web_search_attempted=$webDiscovery.Count
$coverage.web_search_with_leads=@($webDiscovery.Values|Where-Object {$_.status -eq 'leads_found'}).Count
$coverage.web_search_errors=@($webDiscovery.Values|Where-Object {$_.status -eq 'error'}).Count
$progress=[ordered]@{roster_as_of=$roster.as_of;reviewed=$reviews.Count;remaining=$pending.Count;scored=$coverage.review_scored;collection_complete=$coverage.collected;collection_attempted=$coverage.collection_attempted;collection_errors=$coverage.with_errors;collection_blocked=$coverage.collection_blocked;interpretation='Directory inclusion and discovery attempts are not completed evidence reviews. Rate-limited or missing records stay pending; no numerical score or no-AI conclusion is inferred.';remaining_companies=$pending;follow_up_count=$followup.Count;follow_up_companies=$followup}
$utf8=New-Object Text.UTF8Encoding($false)
if($targets.Count){throw 'Unmatched eligibility ID'}
$progress.directory_scored=@($records|Where-Object {$_.historical_case_ids.Count -or $null -ne $_.company_review.overall_score}).Count
$progress.interpretation+=' The scored count covers direct market reviews. Directory coverage also includes scored historical matches.'
$progress.coverage_pass=@($coveragePass.updates | Where-Object {$_.id -like 'TSX*'}|ForEach-Object{[ordered]@{id=$_.id;symbol=$_.symbol;score=$_.item.score;scope=$_.item.claim;limitations=$_.item.limitations}})
$progress.compare_next=@($records|Where-Object {$_.company_review.eligibility.status -eq 'eligible' -and !$_.historical_case_ids.Count -and $null -eq $_.company_review.overall_score}|ForEach-Object{[ordered]@{id=$_.id;company=$_.company;symbols=$_.symbols;reason=$_.company_review.eligibility.reason;needed=$_.company_review.claims[-1].limitations;checked=$_.company_review.reviewed_on;additional_pass=$_.company_review.claims[-1].research_pass_id}})
$progress.eligible=$progress.directory_scored+$progress.compare_next.Count
$progress.pending_eligibility=$records.Count-$progress.eligible
$progress.web_search=[ordered]@{attempted=$coverage.web_search_attempted;with_unverified_leads=$coverage.web_search_with_leads;errors=$coverage.web_search_errors;interpretation='Search candidates do not count as completed reviews. See tsx-web-discovery.json for requests and failures.'}
[IO.File]::WriteAllText((Join-Path $root 'tsx-screening-data.json'),($data|ConvertTo-Json -Depth 25),$utf8)
[IO.File]::WriteAllText((Join-Path $root 'tsx-screening-data.js'),('globalThis.TSXData = '+($data|ConvertTo-Json -Depth 25 -Compress)+';'),$utf8)
[IO.File]::WriteAllText((Join-Path $root 'tsx-review-progress.json'),($progress|ConvertTo-Json -Depth 12),$utf8)
$coverage|ConvertTo-Json
