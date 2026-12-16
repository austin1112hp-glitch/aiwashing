$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$utf8=New-Object Text.UTF8Encoding($false)
function Read-Json($name){Get-Content -LiteralPath (Join-Path $root $name) -Raw -Encoding UTF8|ConvertFrom-Json}
function Save-Json($name,$value){[IO.File]::WriteAllText((Join-Path $root $name),($value|ConvertTo-Json -Depth 45),$utf8)}
$batch=Read-Json 'scoring-expansion-dec9.json'
$queue=Read-Json 'scoring-expansion-progress.json'
$log=Read-Json 'scoring-expansion-research-log.json'
$directory=@{}
foreach($market in @('sp500','csi300')){foreach($c in (Read-Json ($market+'-screening-data.json')).companies){$directory[$c.id]=$c}}
$updates=@{}
foreach($u in $batch.updates){$updates[$u.id]=$u.record}
foreach($item in $queue.companies){
 $c=$directory[$item.id]
 $leads=@($c.research.news|ForEach-Object {[pscustomobject]@{title=$_.title;url=$_.url;date=$_.date;publisher=$_.publisher;article_reviewed=$false}})
 $item|Add-Member -Force NoteProperty collected_news_leads $leads
 $item|Add-Member -Force NoteProperty existing_source_count @($c.company_review.sources).Count
}
$queue|Add-Member -Force NoteProperty remaining_unscored 673
$queue|Add-Member -Force NoteProperty finalized_on '2026-12-10'
$queue.audit_basis='Metadata inventory of prior claims, questions and news leads, not full-text verification of all discovery articles. Fifty targeted companies received additional searches. Discovery entries remain unverified here; separately cited sources carry explicit review bases. The 637 awaiting-deeper-pass entries did not receive a new external review in this batch.'
foreach($item in $log.selected){
 $r=$updates[$item.id]
 $pass=@($r.research_passes|Where-Object {$_.id -eq $batch.pass_id})[0]
 $item|Add-Member -Force NoteProperty status $pass.status
 $item|Add-Member -Force NoteProperty decision $pass.decision
 $item|Add-Member -Force NoteProperty reviewed_sources @($r.sources|Where-Object {$_.id -like 'DX*'})
 $item|Add-Member -Force NoteProperty inaccessible_sources @($pass.inaccessible_sources)
 $item|Add-Member -Force NoteProperty remaining_questions @($pass.remaining_questions)
}
$log.status='batch_complete_directory_research_incomplete'
$log|Add-Member -Force NoteProperty finalized_on '2026-12-10'
$log|Add-Member -Force NoteProperty interpretation 'December 9 source access dates are retained. This log records saved queries and source attempts; supplemental searches not durably recorded are excluded from query totals. No new source research is implied by the December 10 finalization date.'
Save-Json 'scoring-expansion-progress.json' $queue
Save-Json 'scoring-expansion-research-log.json' $log
Write-Output "Finalized $($log.selected.Count) research passes and $($queue.companies.Count) baseline queue entries; 673 remain unscored."
