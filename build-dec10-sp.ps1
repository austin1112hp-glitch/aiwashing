param([string]$Notes='dec10-sp-notes01.json',[string]$Output='dec10-sp-batch01.json')
$all=@{}
foreach($f in Get-ChildItem 'research-*-reviews.json'){ foreach($r in (Get-Content -LiteralPath $f.FullName -Raw -Encoding UTF8 | ConvertFrom-Json)){ $all[$r.id]=$r } }
$out=@()
foreach($n in (Get-Content -LiteralPath $Notes -Raw -Encoding UTF8 | ConvertFrom-Json)) {
 $r=$all[$n.id]; if(-not $r){throw "Missing record $($n.id)"}
 $newSources=@(); $j=0
 foreach($s in $n.sources){$j++; $newSources+= [pscustomobject]@{id="D10S$j";title=$s.title;url=$s.url;source_type=$s.source_type;published_on=$s.published_on;accessed_on='2026-12-10';review_basis='Opened page; accessible relevant text reviewed. See claim-specific limitations.'}}
 $ids=@($newSources|ForEach-Object{$_.id})
 $r.sources=@($r.sources)+$newSources
 $r.searches=@($r.searches)+@($n.queries)
 $r.reviewed_on='2026-12-10'
 $r|Add-Member -Force NoteProperty eligibility ([pscustomobject]@{status='eligible';reviewed_on='2026-12-10';reason='A company-specific public AI use or capability statement was located; relevance does not establish a score.';source_ids=$ids})
 $r|Add-Member -Force NoteProperty research_protocol ([pscustomobject]@{version='deep-review-2026-12';status=$(if($n.incomplete){'incomplete'}else{'complete'});reviewed_on='2026-12-10';queries=@($n.queries);opened_source_ids=$ids;alternative_strategy='Followed broad claim/deployment and independent-review searches with a product-specific implementation, test, or response query.';remaining_questions=@($r.limitations)})
 $r|Add-Member -Force NoteProperty deep_review_notes $n.summary
 if($null -ne $n.score){
  $r.claims=@($r.claims)+[pscustomobject]@{claim=$n.claim;source_ids=$ids;evidence=$n.summary;evidence_source_ids=$ids;score=$n.score;types=@();evidence_status='Scoped deployment review; not an independent benchmark of claimed benefits';conditional=$false;reasoning=$n.reason;confidence='limited';limitations='Deployment-only assessment. Previously unresolved benefit, accuracy or assurance claims remain unresolved. No company-wide clearance.';company_response='Company or executive position is represented in the cited implementation account; no separate response was sought for this non-adverse assessment.'}
 }
 $scores=@($r.claims|Where-Object{$null -ne $_.score}|ForEach-Object{$_.score})
 $r.overall_score=if($scores.Count){($scores|Measure-Object -Minimum).Minimum}else{$null}
 $r.review_status='limited'
 $r.overall_reasoning=if($scores.Count){'Minimum of scored claims only. The new narrowly scoped deployment assessment does not resolve retained unscored claims or establish company-wide absence of AI washing.'}else{'The December 10 follow-up adds relevant evidence, but the reviewed claim remains insufficiently substantiated for a numerical assessment.'}
 $out+=$r
}
$out|ConvertTo-Json -Depth 100|Set-Content -LiteralPath $Output -Encoding UTF8
