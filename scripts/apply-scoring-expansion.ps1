param([string]$Batch='scoring-expansion-dec9.json')
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$batchData=Get-Content -Raw -Encoding UTF8 (Join-Path $root $Batch)|ConvertFrom-Json
$updates=@{}
foreach($u in $batchData.updates){
 if($updates.ContainsKey($u.id)){throw "Duplicate update $($u.id)"}
 if($u.file -notmatch '^(research-[a-z-]+-reviews|csi300-reviews-[1-4])\.json$'){throw "Unexpected source file $($u.file)"}
 if($u.id -ne $u.record.id -or $u.record.reviewed_on -ne $batchData.reviewed_on){throw 'Invalid update identity/date'}
 $updates[$u.id]=$u
}
# Preflight every file before writing. Preserve other records and fail on newer research.
$staged=@{}
$matched=@{}
$files=@(Get-ChildItem -LiteralPath $root -Filter 'research-*-reviews.json')+@(Get-ChildItem -LiteralPath $root -Filter 'csi300-reviews-*.json')+@(Get-ChildItem -LiteralPath $root -Filter 'followup-*-updates.json')
foreach($file in $files){
 $rows=@(Get-Content -Raw -Encoding UTF8 $file.FullName|ConvertFrom-Json|ForEach-Object {$_})
 $dirty=$false
 for($i=0;$i -lt $rows.Count;$i++){
  $old=$rows[$i]
  if(!$updates.ContainsKey($old.id)){continue}
  $u=$updates[$old.id]
  if($file.Name -notlike 'followup-*' -and $file.Name -ne $u.file){throw "Canonical file mismatch $($old.id)"}
  if($old.reviewed_on -gt $batchData.reviewed_on){throw "Newer review exists: $($old.id). Reconcile manually instead of replaying this batch."}
  if($file.Name -eq $u.file){$matched[$old.id]=$true}
  $oldJson=$old|ConvertTo-Json -Depth 40 -Compress
  $newJson=$u.record|ConvertTo-Json -Depth 40 -Compress
  if($oldJson -ceq $newJson){continue}
  if(@($old.research_passes|Where-Object {$_.id -eq $batchData.pass_id}).Count){throw "Batch already present with subsequent edits: $($old.id). Refusing to overwrite."}
  if($null -ne $old.overall_score){throw "Refusing to overwrite an established score: $($old.id)"}
  $rows[$i]=$u.record;$dirty=$true
 }
 if($dirty){$staged[$file.FullName]=ConvertTo-Json -InputObject $rows -Depth 40}
}
if($matched.Count -ne $updates.Count){throw 'Not all batch records matched canonical reviews'}
$utf8=New-Object Text.UTF8Encoding($false)
foreach($path in $staged.Keys){[IO.File]::WriteAllText($path,$staged[$path],$utf8)}
Write-Output "Applied $($updates.Count) records; wrote $($staged.Count) files, including matching follow-up snapshots."
