param([switch]$PageOnly)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'reassess-concerns.ps1')
$profilesPath=Join-Path $root 'aiwashing-company-data.js'
$profiles=Get-Content -Raw -Encoding UTF8 $profilesPath
$marker='globalThis.AICompanyData = '
$offset=$profiles.IndexOf($marker)
if($offset -lt 0){throw 'Missing historical data assignment'}
$offset+=$marker.Length
$history=$profiles.Substring($offset).Trim().TrimEnd(';')|ConvertFrom-Json
$index=@{}
foreach($profile in $history.companies){
 $review=Get-ReviewedFactors $profile.id $profile.ai_claim $profile.chart.documented_outcome (100-20*$profile.screening.extentLevel)
 Set-Mechanisms $review $profile.id
 $profile.screening|Add-Member -NotePropertyName reassessment -NotePropertyValue $review -Force
 $index[$profile.id]=$profile
}
$history|Add-Member reassessmentVersion 2 -Force
$history|Add-Member reassessedOn $factorReview.reviewed_on -Force
if($index.Count -ne 100){throw 'Historical scoring records missing'}
$utf8=New-Object Text.UTF8Encoding($false)
$datasetPath=Join-Path $root 'aiwashing-cases.json'
$htmlPath=Join-Path $root 'aiwashingcases.html'
$dataset=Get-Content -Raw -Encoding UTF8 $datasetPath|ConvertFrom-Json
$training=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'historical-case-training.json')|ConvertFrom-Json
$proposals=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'historical-prevention.json')|ConvertFrom-Json
$notes=@{}
foreach($n in $training.cases){
 if($notes.ContainsKey($n.id)){throw "Duplicate training record $($n.id)"}
 if(!$n.analysis -or $n.records_to_check.Count -lt 3 -or !$n.review_exercise -or !$n.teaching_point){throw "Incomplete training record $($n.id)"}
 $notes[$n.id]=$n
}
if($dataset.cases.Count -ne 100 -or $notes.Count -ne 100){throw 'Expected exactly 100 cases and training records'}
function Encode([string]$s){[System.Net.WebUtility]::HtmlEncode($s)}
$html=Get-Content -Raw -Encoding UTF8 $htmlPath
$html=[regex]::Replace($html,'(?s)<!-- training-start:AW\d{3} -->.*?<!-- training-end:AW\d{3} -->','')
foreach($c in $dataset.cases){
 if(!$notes.ContainsKey($c.id)){throw "Missing training material $($c.id)"}
 $n=$notes[$c.id]
 $detail=[ordered]@{expanded_on=$training.expanded_on;basis=$training.basis;analysis=$n.analysis;records_to_check=$n.records_to_check;review_exercise=$n.review_exercise;teaching_point=$n.teaching_point;source_case_id=$c.id}
 $c|Add-Member -NotePropertyName training -NotePropertyValue $detail -Force
 $start=$html.IndexOf('<details class="case-record" id="'+$c.id+'"')
 if($start -lt 0){throw "HTML case missing $($c.id)"}
 $next=$html.IndexOf('<details class="case-record"',($start+1))
 if($next -lt 0){$next=$html.IndexOf('</main>',$start)}
 if($next -lt 0){throw "Case boundary missing $($c.id)"}
 $block=$html.Substring($start,$next-$start)
 $end=$block.LastIndexOf('</details>')
 if($end -lt 0){throw "Case closing element missing $($c.id)"}
 $items=($n.records_to_check|ForEach-Object {'<li>'+(Encode $_)+'</li>'}) -join ''
 $addition='<!-- training-start:'+$c.id+' --><div class="training-notes" aria-labelledby="'+$c.id+'-training"><h3 id="'+$c.id+'-training">Case analysis and policy training</h3><p>'+(Encode $n.analysis)+'</p><div class="training-grid"><div><h4>Evidence to examine</h4><p class="sources">Suggested investigative records; not additional evidence obtained for this case.</p><ul>'+$items+'</ul></div><div><h4>Review exercise</h4><p>'+(Encode $n.review_exercise)+'</p><details class="discussion-guide"><summary>Discussion guide</summary><p>'+(Encode $n.teaching_point)+'</p></details></div></div><p class="sources">Editorial expansion: '+$training.expanded_on+'. Based on the cited historical record above; its evidence status, response and limitations still apply.</p></div><!-- training-end:'+$c.id+' -->'
 $profile=$index[$c.id]
 if($profile.ai_claim -cne $c.ai_claim -or $profile.chart.documented_outcome -cne $c.chart.documented_outcome){throw "Training evidence changed for $($c.id)"}
 $review=$profile.screening.reassessment
 $heading='Unscored'
 $body='<p>'+(Encode $review.abstention)+'</p>'
 if($null -ne $review.score){
  $heading='Historical scenario score '+$review.score+'/100'
  $body='<p>100 &minus; ('+($review.deductions -join ' + ')+') = '+$review.score+'</p><ol>'
  for($i=0;$i -lt 4;$i++){$body+='<li><strong>'+$factorReview.order[$i]+' ('+$review.deductions[$i]+')</strong> &middot; '+(Encode $review.factor_notes[$i])+'</li>'}
  $body+='</ol>'
 }
 if($review.types.Count){$body+='<p>Mechanisms under review &middot; '+(Encode ($review.types -join ', '))+'</p>'}
 $factorPanel='<details class="case-factors"><summary>'+$heading+' &middot; Review the reasoning</summary><p>Applies only to the cited historical representation. Contested or alleged gaps are conditional on the account above. The evidence status and company response still apply.</p>'+$body+'<p class="sources"><a href="methodology.html#rubric">Version 2</a> &middot; '+$review.scored_on+' &middot; Original v1 score '+$review.original_score+'/100</p></details>'
 $control=$proposals.($c.id)
 if(!$control){throw "Missing prevention control $($c.id)"}
 $proposal='<aside class="case-proposal"><h4>Proposed company safeguard</h4><p>'+(Encode $control)+'</p><p class="sources"><a href="policy.html#prevention">Original policy proposal</a> for the scenario above. Applicability depends on the facts and jurisdiction.</p></aside>'
 $addition=$addition.Replace('<p class="sources">Editorial expansion:', $factorPanel+$proposal+'<p class="sources">Editorial expansion:')
 $html=$html.Insert($start+$end,$addition)
}
[IO.File]::WriteAllText($profilesPath,($profiles.Substring(0,$offset)+($history|ConvertTo-Json -Depth 30 -Compress)+';'),$utf8)
if($PageOnly){
 [IO.File]::WriteAllText($htmlPath,$html,$utf8)
 Write-Output 'Rendered 100 cases and proposed safeguards. Historical profiles refreshed. Original evidence preserved.'
 return
}
$dataset|Add-Member -NotePropertyName training_expanded_on -NotePropertyValue $training.expanded_on -Force
$dataset|Add-Member -NotePropertyName training_basis -NotePropertyValue $training.basis -Force
$csvPath=Join-Path $root 'aiwashing-cases.csv'
$csv=@(Import-Csv -LiteralPath $csvPath -Encoding UTF8)
if($csv.Count -ne 100){throw 'Expected 100 CSV cases'}
foreach($r in $csv){
 if(!$notes.ContainsKey($r.id)){throw "Missing CSV training record $($r.id)"}
 $n=$notes[$r.id]
 foreach($key in @('analysis','review_exercise','teaching_point')){$r|Add-Member -NotePropertyName ('training_'+$key) -NotePropertyValue $n.$key -Force}
 $r|Add-Member -NotePropertyName training_records_to_check -NotePropertyValue ($n.records_to_check -join '; ') -Force
 $r|Add-Member -NotePropertyName training_expanded_on -NotePropertyValue $training.expanded_on -Force
}
[IO.File]::WriteAllText($datasetPath,($dataset|ConvertTo-Json -Depth 20),$utf8)
[IO.File]::WriteAllText($htmlPath,$html,$utf8)
[IO.File]::WriteAllText($csvPath,(($csv|ConvertTo-Csv -NoTypeInformation) -join "`r`n"),$utf8)
Write-Output 'Expanded 100 case-library records, JSON records and CSV rows. Original evidence and chart fields retained.'
