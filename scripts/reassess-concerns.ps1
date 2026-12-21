. (Join-Path $PSScriptRoot 'classify.ps1')
# Join only an exact claim/evidence pair to its reviewed factor decisions.
. (Join-Path $PSScriptRoot 'score-rules.ps1')
$factorReview=Get-Content -Raw -Encoding UTF8 (Join-Path (Split-Path $PSScriptRoot -Parent) 'concern-reassessments.json')|ConvertFrom-Json
function Get-ReviewedFactors($id,$claim,$evidence,$old) {
 $decision=$factorReview.records.$id
 if(!$decision -or $decision.claim -cne $claim -or $decision.evidence -cne $evidence -or $decision.original_score -ne $old){throw "Review changed or missing for $id. Reconcile the factor evidence first."}
 $result=[pscustomobject]@{
  rubric_version=2;scored_on=$factorReview.reviewed_on;score=$decision.score;original_score=$old
  deductions=$decision.deductions;factor_notes=$decision.factor_notes;factor_basis=($decision.factor_notes -join ' ');abstention=$decision.abstention
 }
 if($null -eq $result.score){
  if(!$result.abstention -or $null -ne $result.deductions){throw "Unexplained abstention $id"}
 }elseif($result.factor_notes.Count -ne 4 -or @($result.factor_notes|Where-Object {![string]::IsNullOrWhiteSpace($_)}).Count -ne 4 -or !(Test-ClaimScore $result)){throw "Invalid factor assessment $id"}
 return $result
}
function Update-ConcernReview($review) {
 $key=$review.id
 $decision=$factorReview.records.$key
 if(!$decision){return}
 $matchesForId=@($review.claims|Where-Object {$_.claim -ceq $decision.claim})
 if($matchesForId.Count -ne 1){throw "Ambiguous or changed source for $key"}
 $item=$matchesForId[0]
 $factors=Get-ReviewedFactors $key $item.claim $item.evidence $item.score
 $review|Add-Member original_overall_score $review.overall_score -Force
 $review|Add-Member original_overall_reasoning $review.overall_reasoning -Force
 $item|Add-Member original_reasoning $item.reasoning -Force
 foreach($field in $factors.psobject.Properties){$item|Add-Member -NotePropertyName $field.Name -NotePropertyValue $field.Value -Force}
 if($item.limitations -match '^80 addresses'){
  $item|Add-Member original_limitations $item.limitations -Force
  $item.limitations=$item.limitations.Replace('80 addresses','This assessment addresses')
 }
 Set-MarketMechanisms $review
 $item.reasoning=$factors.factor_basis
 $review.overall_score=Get-ReviewScore $review.claims
 $review.overall_reasoning=$factors.factor_basis
}
