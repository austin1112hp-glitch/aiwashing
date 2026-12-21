. (Join-Path $PSScriptRoot 'classify.ps1')
# Apply the dated pass in memory so earlier reviews and open questions remain recoverable.
$coveragePass=Get-Content -Raw -Encoding UTF8 (Join-Path (Split-Path $PSScriptRoot -Parent) 'coverage-2026-12-20.json')|ConvertFrom-Json
$newPass=Get-Content -Raw -Encoding UTF8 (Join-Path (Split-Path $PSScriptRoot -Parent) 'coverage-platform.json')|ConvertFrom-Json
$coveragePass.updates+=@($newPass.updates)
$passById=@{}
foreach($row in $coveragePass.updates){
 if($passById.ContainsKey($row.id)){throw "Duplicate update $($row.id)"}
 $passById[$row.id]=$row
}
function Add-CoveragePass($review) {
 $row=$passById[$review.id]
 if(!$row){return}
 if($review.symbols -notcontains $row.symbol -or $null -ne $review.overall_score){throw "Coverage pass requires reconciliation for $($review.id)"}
 $item=$row.item
 $claims=@($row.sources|Where-Object {$_.id -in $item.source_ids})
 $comparisons=@($row.sources|Where-Object {$_.id -in $item.evidence_source_ids})
 if(!$claims.Count -or !$comparisons.Count -or !$item.claim -or !$item.reasoning -or !$item.evidence -or !$item.limitations){throw "Missing coverage evidence $($review.id)"}
 if(@($comparisons|Where-Object {$_.url -notin $claims.url}).Count -eq 0){throw "Circular comparison $($review.id)"}
 $ids=@($review.sources.id)+@($row.sources.id)
 if(@($ids|Sort-Object -Unique).Count -ne $ids.Count){throw "Source collision $($review.id)"}
 foreach($s in $row.sources){
  if(!$s.title -or !$s.review_basis -or !$s.accessed_on -or $s.url -notmatch '^https://'){throw "Incomplete source $($review.id)"}
 }
 if(@($item.source_ids+$item.evidence_source_ids|Where-Object {$_ -notin $row.sources.id}).Count){throw "Unknown coverage source $($review.id)"}
 if($null -ne $item.score -and (!(Test-ClaimScore $item) -or $item.factor_notes.Count -ne 4)){throw "Invalid v2 score $($review.id)"}
 if($null -eq $item.score -and $null -ne $item.deductions){throw "Unexpected deduction $($review.id)"}
 $review|Add-Member -NotePropertyName original_overall_score -NotePropertyValue $null -Force
 $review|Add-Member original_overall_reasoning $review.overall_reasoning -Force
 $review|Add-Member original_reviewed_on $review.reviewed_on -Force
 $review|Add-Member original_scope $review.scope -Force
 $review|Add-Member prior_limitations $review.limitations -Force
 $review.sources=@($review.sources)+@($row.sources)
 $review.claims=@($review.claims)+@($item)
 if($null -ne $item.score -and $item.score -lt 100){Set-MarketMechanisms $review}
 $review.searches=@($review.searches)+@($row.sources.url)
 $review.reviewed_on=$coveragePass.reviewed_on
 $review.scope='Additional claim comparison on '+$coveragePass.reviewed_on+'. '+$item.claim+' Earlier review scope follows. '+$review.scope
 $review.overall_score=Get-ReviewScore $review.claims
 $review.overall_reasoning=$item.reasoning
 $review.limitations=$item.limitations+' Earlier review limitations follow. '+$review.prior_limitations
 if($row.id -like 'TSX*' -or $item.research_pass_id -eq 'platform-2.1'){
  $review|Add-Member -NotePropertyName eligibility -NotePropertyValue ([pscustomobject]@{status='eligible';reason=$item.claim;source_ids=@($item.source_ids);review_basis='Specific AI representation identified in the additional public-source comparison.'}) -Force
 }
}
