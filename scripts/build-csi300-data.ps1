$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'reassess-concerns.ps1')
. (Join-Path $PSScriptRoot 'extend-coverage.ps1')
$root=Split-Path -Parent $PSScriptRoot
$eligibility=@{}
if(Test-Path (Join-Path $root 'company-eligibility.json')){foreach($e in ((Get-Content -Raw -Encoding UTF8 (Join-Path $root 'company-eligibility.json')|ConvertFrom-Json).companies)){$eligibility[$e.id]=$e}}
$roster=Get-Content (Join-Path $root 'csi300-roster.json') -Raw -Encoding UTF8|ConvertFrom-Json
if($roster.companies.Count -ne 300 -or @($roster.companies.id|Sort-Object -Unique).Count -ne 300){throw 'CSI roster must contain 300 distinct companies.'}
$reviews=@{}
foreach($file in Get-ChildItem -LiteralPath $root -Filter 'csi300-reviews-*.json'){
 foreach($r in (Get-Content $file.FullName -Raw -Encoding UTF8|ConvertFrom-Json)){
  if($reviews.ContainsKey($r.id) -or $r.id -notin $roster.companies.id){throw "Duplicate/unknown review $($r.id)"}
  $member=$roster.companies|Where-Object {$_.id -eq $r.id}|Select-Object -First 1
  if(@($r.symbols).Count -ne 1 -or $r.symbols[0] -ne $member.symbols[0]){throw "Review ticker does not match issuer $($r.id)"}
  if(!$r.scope -or !$r.limitations -or !$r.overall_reasoning -or !$r.searches.Count -or !$r.claims.Count){throw "Incomplete review $($r.id)"}
  $ids=@($r.sources.id)
  if(@($ids|Sort-Object -Unique).Count -ne $ids.Count){throw "Duplicate source IDs $($r.id)"}
  foreach($s in $r.sources){if($s.url -notmatch '^https?://' -or !$s.title -or !$s.accessed_on -or !$s.review_basis){throw "Incomplete source $($r.id)"}}
  foreach($c in $r.claims){
   if(!$c.claim -or !$c.evidence -or !$c.reasoning -or !$c.limitations){throw "Incomplete claim $($r.id)"}
   foreach($id in @($c.source_ids)+@($c.evidence_source_ids)){if($id -notin $ids){throw "Missing source reference $($r.id) $id"}}
   if($null -ne $c.score -and (!(Test-ClaimScore $c) -or !$c.source_ids.Count -or !$c.evidence_source_ids.Count)){throw "Invalid score $($r.id)"}
  }
  $scores=@($r.claims|Where-Object {$null -ne $_.score}|ForEach-Object {$_.score})
  if($scores.Count){if($r.overall_score -ne (Get-ReviewScore $r.claims)){throw "Wrong aggregate $($r.id)"}}
  elseif($null -ne $r.overall_score){throw "Unsupported score $($r.id)"}
  if($r.review_status -eq 'excluded' -and (!$r.exclusion_note -or $null -ne $r.overall_score)){throw "Invalid exclusion $($r.id)"}
  Update-ConcernReview $r
  Add-CoveragePass $r
  $reviews[$r.id]=$r
 }
}
$research=@{}
if(Test-Path (Join-Path $root 'csi300-research.json')){foreach($r in ((Get-Content (Join-Path $root 'csi300-research.json') -Raw -Encoding UTF8|ConvertFrom-Json).companies)){
 if($research.ContainsKey($r.id) -or $r.id -notin $roster.companies.id){throw "Duplicate/unknown collection record $($r.id)"}
 $research[$r.id]=$r
}}
$records=@(foreach($c in $roster.companies){
 $r=$reviews[$c.id]
 [pscustomobject][ordered]@{id=$c.id;kind='csi300';company=$c.company;name_zh=$c.name_zh;aliases=@($c.name_zh,($c.name_zh -replace '\s',''),$c.stock_code,($c.symbols[0] -replace '\.SS$','.SH'));symbols=@($c.symbols);exchange=$c.exchange;sector=$(if($r.sector){$r.sector}else{$c.sector});industry=$(if($r.industry){$r.industry}else{$c.industry});headquarters=$c.headquarters;historical_case_ids=@();primary_claims=@();related_evidence=@();company_review=$r;research=$research[$c.id]}
})
$pending=@($records|Where-Object {!$_.company_review}|Select-Object id,company,name_zh,symbols)
foreach($record in $records){$record|Add-Member -NotePropertyName eligibility -NotePropertyValue $eligibility[$record.id] -Force}
if(@($pending|Where-Object {!$_.id -or !$_.company -or !$_.name_zh -or !$_.symbols.Count}).Count){throw 'Incomplete pending-company identity.'}
$followup=@($records|Where-Object {$_.company_review -and ($_.company_review.review_status -eq 'limited' -or @($_.company_review.claims|Where-Object {$null -eq $_.score -or $_.conditional}).Count)}|ForEach-Object {[ordered]@{id=$_.id;company=$_.company;name_zh=$_.name_zh;symbols=$_.symbols;questions=$_.company_review.limitations}})
$coverage=[ordered]@{companies=300;securities=300;collected=$research.Count;filing_metadata=@($records|Where-Object {$_.research.submissions_status -eq 'collected'}).Count;annual_filings=@($records|Where-Object {$_.research.annual_filing}).Count;news_feeds=@($records|Where-Object {$_.research.news_status -eq 'collected'}).Count;with_errors=@($records|Where-Object {$_.research.errors.Count}).Count;reviewed=$reviews.Count;review_pending=$pending.Count;review_scored=@($records|Where-Object {$null -ne $_.company_review.overall_score}).Count;excluded=@($records|Where-Object {$_.company_review.review_status -eq 'excluded'}).Count;follow_up=$followup.Count}
$data=[ordered]@{schema='csi300-screening/1';as_of=$roster.as_of;coverage=$coverage;roster_sources=@($roster.source);companies=$records}
$progress=[ordered]@{roster_as_of=$roster.as_of;reviewed=$reviews.Count;remaining=$pending.Count;scored=$coverage.review_scored;interpretation='Saved scoped public-source screens, not exhaustive audits. Search-returned evidence is labeled. Missing independent validation stays unscored. Follow-up remains open where underlying records or testing are needed.';remaining_companies=$pending;follow_up_count=$followup.Count;follow_up_companies=$followup}
$utf8=New-Object Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $root 'csi300-screening-data.json'),($data|ConvertTo-Json -Depth 25),$utf8)
[IO.File]::WriteAllText((Join-Path $root 'csi300-screening-data.js'),('globalThis.CSI300Data = '+($data|ConvertTo-Json -Depth 25 -Compress)+';'),$utf8)
[IO.File]::WriteAllText((Join-Path $root 'csi300-review-progress.json'),($progress|ConvertTo-Json -Depth 15),$utf8)
$coverage|ConvertTo-Json
