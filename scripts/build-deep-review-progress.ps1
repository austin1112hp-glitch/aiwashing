param([string]$AsOf='2026-12-13')
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$eligibility=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'company-eligibility.json')|ConvertFrom-Json
$map=@{};foreach($e in $eligibility.companies){$map[$e.id]=$e}
$rows=@(foreach($name in @('sp500','csi300')){
 $data=Get-Content -Raw -Encoding UTF8 (Join-Path $root ($name+'-screening-data.json'))|ConvertFrom-Json
 foreach($c in $data.companies){
  $r=$c.company_review;$e=$map[$c.id];$scored=$null -ne $r.overall_score -or @($c.historical_case_ids).Count -gt 0
  [pscustomobject]@{id=$c.id;company=$c.company;market=$name;scored=$scored;review_score=$r.overall_score;historical_case_ids=$c.historical_case_ids;eligibility=$e.status;protocol_status=$e.protocol_status;active=(!$scored -and $e.status -ne 'not_applicable');next_action=$(if($e.status -eq 'not_applicable'){'Monitor for new meaningful AI claims; excluded from active assessment queue.'}elseif($e.protocol_status -eq 'complete'){'Protocol completed; retain unresolved evidence requirements.'}else{'Complete the defined research protocol.'});remaining_questions=$r.limitations}
 }
})
$metrics=@(foreach($name in @('sp500','csi300','combined')){
 $set=@($rows|Where-Object {$name -eq 'combined' -or $_.market -eq $name});$n=$set.Count
 $scored=@($set|Where-Object {$_.scored}).Count;$eligible=@($set|Where-Object {$_.scored -or $_.eligibility -eq 'eligible'}).Count
 $pending=@($set|Where-Object {$_.eligibility -eq 'pending' -and !$_.scored}).Count;$done=@($set|Where-Object {$_.protocol_status -eq 'complete'}).Count
 [pscustomobject]@{market=$name;companies=$n;scored_before=$(if($name -eq 'sp500'){117}elseif($name -eq 'csi300'){10}else{127});scored_after=$scored;overall_coverage=[math]::Round(100*$scored/$n,2);eligible=$eligible;eligible_coverage=$(if($eligible){[math]::Round(100*$scored/$eligible,2)}else{$null});not_applicable=@($set|Where-Object {$_.eligibility -eq 'not_applicable' -and !$_.scored}).Count;pending_eligibility=$pending;eligibility_review_coverage=[math]::Round(100*($n-$pending)/$n,2);protocol_complete=$done;protocol_completion_coverage=[math]::Round(100*$done/$n,2);new_protocol_started=@($set|Where-Object {$_.protocol_status -ne 'not_started'}).Count;remaining_active=@($set|Where-Object {$_.active}).Count}
})
$out=[ordered]@{schema='deep-review-progress/1';updated_on=$AsOf;complete=$false;interpretation='review_score uses current claim factors before linked history. Market records retain previous scores. Use the company export for the current calculation. Scores apply only to sufficiently substantiated claims. Legacy eligibility is a source-record audit, not a fresh external investigation. Completed protocols may retain unresolved evidence gaps. Active queue excludes N/A. Historical-linked scores are retained in display coverage.';metrics=$metrics;companies=$rows}
[IO.File]::WriteAllText((Join-Path $root 'deep-review-progress.json'),($out|ConvertTo-Json -Depth 30),(New-Object Text.UTF8Encoding($false)))
$metrics|Format-Table market,scored_before,scored_after,overall_coverage,eligible_coverage,protocol_complete,remaining_active
