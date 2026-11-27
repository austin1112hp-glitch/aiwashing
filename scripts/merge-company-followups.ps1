$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$updates=@{}
foreach($file in Get-ChildItem -LiteralPath $root -Filter 'followup-*-updates.json'){
 foreach($r in (Get-Content -Raw -Encoding UTF8 $file.FullName|ConvertFrom-Json)){
  if($updates.ContainsKey($r.id)){throw "Duplicate follow-up: $($r.id)"}
  if($r.follow_up.status -ne 'addressed' -or !$r.follow_up.checks.Count -or !$r.follow_up.source_ids.Count){throw "Incomplete follow-up: $($r.id)"}
  $updates[$r.id]=$r
 }
}
$files=@(Get-ChildItem -LiteralPath $root -Filter 'research-*-reviews.json')
$known=@($files|ForEach-Object {Get-Content -Raw -Encoding UTF8 $_.FullName|ConvertFrom-Json|ForEach-Object {$_.id}})
foreach($id in $updates.Keys){if($id -notin $known){throw "Unknown review: $id"}}
$changed=0
foreach($file in $files){
 $rows=@(Get-Content -Raw -Encoding UTF8 $file.FullName|ConvertFrom-Json|ForEach-Object {$_})
 $dirty=$false
 for($i=0;$i -lt $rows.Count;$i++){
  $id=$rows[$i].id
  if($updates.ContainsKey($id)){
   $old=$rows[$i]|ConvertTo-Json -Depth 24 -Compress
   $new=$updates[$id]|ConvertTo-Json -Depth 24 -Compress
   if($old -cne $new){$rows[$i]=$updates[$id];$dirty=$true;$changed++}
  }
 }
 if($dirty){[IO.File]::WriteAllText($file.FullName,($rows|ConvertTo-Json -Depth 24),(New-Object Text.UTF8Encoding($false)))}
}
Write-Output "Merged $changed changed reviews from $($updates.Count) saved follow-ups."
& (Join-Path $PSScriptRoot 'validate-company-reviews.ps1')
