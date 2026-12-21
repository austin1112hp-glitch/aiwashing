$audit=Get-Content -Raw -Encoding UTF8 (Join-Path (Split-Path $PSScriptRoot -Parent) 'mechanism-audit.json')|ConvertFrom-Json
function Set-Mechanisms($item,$key) {
 $decision=$audit.records.$key
 if(!$decision -or $decision[2] -ne $item.score -or !$decision[1] -or ($null -ne $item.score -and !$decision[0].Count)){throw "Unreviewed classification $key"}
 $item|Add-Member -NotePropertyName types -NotePropertyValue @($decision[0]) -Force
 $item|Add-Member classification_basis $decision[1] -Force
 $item|Add-Member classification_version $audit.version -Force
 $item|Add-Member classified_on $audit.date -Force
}
function Set-MarketMechanisms($review){
 foreach($item in $review.claims){
  if($null -ne $item.score -and $item.score -lt 100){
   $item|Add-Member -NotePropertyName original_types -NotePropertyValue @($item.types) -Force
   Set-Mechanisms $item $review.id
  }
 }
}
