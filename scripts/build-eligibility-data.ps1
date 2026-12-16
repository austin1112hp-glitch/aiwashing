param([string]$AsOf='2026-12-13')
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$reviews=@(Get-ChildItem -LiteralPath $root -Filter 'research-*-reviews.json')+@(Get-ChildItem -LiteralPath $root -Filter 'csi300-reviews-*.json')
$entries=@(foreach($file in $reviews){foreach($r in (Get-Content -Raw -Encoding UTF8 $file.FullName|ConvertFrom-Json)){
 $status='pending';$reason='Existing research has not established whether a meaningful issuer AI claim is present.';$ids=@();$basis='Existing-record eligibility audit; no new external search implied.'
 if($r.eligibility){$status=$r.eligibility.status;$reason=$r.eligibility.reason;$ids=@($r.eligibility.source_ids);$basis='Company-specific eligibility research; consult protocol and sources.'}
 elseif($r.ai_relevance -eq 'identified'){$status='eligible';$reason='The saved source review identifies an attributable AI claim. Eligibility records the existence of the claim, not its accuracy. Reviewed scope: '+$r.scope;$ids=@($r.claims.source_ids|Sort-Object -Unique)}
 elseif($r.review_status -eq 'excluded' -and $r.exclusion_note -and $r.searches.Count -ge 2){$status='not_applicable';$reason=$r.exclusion_note;$ids=@($r.sources.id)}
 $refs=@($r.sources|Where-Object {$_.id -in $ids -and $_.url -match '^https?://' -and $_.title}|Select-Object id,title,url,published_on,accessed_on)
 if($status -notin @('eligible','not_applicable','pending')){throw "Invalid eligibility $($r.id)"}
 if($status -ne 'pending' -and (!$reason -or !$refs.Count)){throw "Unsourced eligibility $($r.id)"}
 if($status -eq 'not_applicable' -and $null -ne $r.overall_score){throw "N/A cannot override a score $($r.id)"}
 $p=$r.research_protocol
 $complete=$p -and $p.version -eq 'deep-review-2026-12' -and $p.status -eq 'complete'
 if($complete -and ($p.queries.Count -lt 2 -or !$p.opened_source_ids.Count -or !$p.alternative_strategy -or $status -eq 'pending')){throw "Incomplete claimed protocol $($r.id)"}
 if($p){foreach($id in $p.opened_source_ids){if($id -notin $r.sources.id){throw "Missing protocol source $($r.id) $id"}}}
 [pscustomobject][ordered]@{id=$r.id;company=$r.company;market=$(if($r.id -like 'CSI*'){'csi300'}else{'sp500'});status=$status;reviewed_on=$(if($r.eligibility){$r.eligibility.reviewed_on}else{'2026-12-10'});reason=$reason;source_ids=$ids;source_refs=$refs;review_basis=$basis;protocol_status=$(if($complete){'complete'}elseif($p){'incomplete'}else{'not_started'});protocol_version='deep-review-2026-12';protocol_basis='Completion requires two targeted queries, relevant source passages read, corroboration sought and a recorded alternative strategy. Older saved screens do not automatically certify this protocol.'}
}})
if($entries.Count -ne 800 -or @($entries.id|Sort-Object -Unique).Count -ne 800){throw 'Eligibility inventory must cover 800 distinct index entries'}
$data=[ordered]@{schema='company-eligibility/1';as_of=$AsOf;companies=$entries}
[IO.File]::WriteAllText((Join-Path $root 'company-eligibility.json'),($data|ConvertTo-Json -Depth 15),(New-Object Text.UTF8Encoding($false)))
$entries|Group-Object status|ForEach-Object {Write-Output "$($_.Name): $($_.Count)"}
