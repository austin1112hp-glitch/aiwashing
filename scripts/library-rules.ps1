# Structural checks only. They cannot verify facts or confer approval.
function Assert-ResearchDate($value,$ceiling,$full=$false) {
 if ($value -isnot [string] -or $value -notmatch '^\d{4}(-\d\d(-\d\d)?)?$' -or ($full -and $value.Length -ne 10)) {throw "Date format: $value"}
 $complete = $value + '-01-01'.Substring($value.Length - 4)
 [void][Datetime]::ParseExact($complete,'yyyy-MM-dd',[Globalization.CultureInfo]::InvariantCulture)
 if ($complete -gt $ceiling) {throw "After cutoff: $value"}
}
function Assert-ResearchFields($item,$keys){
 foreach($key in $keys.Split(' ')){
  if([string]::IsNullOrWhiteSpace($item.$key)){throw "Missing $key on $($item.id)"}
 }
}
function Confirm-Library($data,$audit,$pilot) {
 $m=$data.meta
 Assert-ResearchFields $m 'version method directory rubric detector validation included excluded changes limitations'
 if($m.version -notmatch '^\d+\.\d+$' -or $pilot.version -ne $m.validation){throw 'Release identity mismatch'}
 Assert-ResearchDate $m.release (Get-Date -Format 'yyyy-MM-dd') $true
 Assert-ResearchDate $m.cutoff $m.release $true
 Assert-ResearchDate $m.periodStart $m.cutoff $true
 $refs=@{}; $urls=@{}; $rows=@{}; $incidents=@{}; $used=@{}
 foreach($s in $data.sources){
  Assert-ResearchFields $s 'title publisher section support limit lang origin'
  if($s.id -cnotmatch '^S[0-9]{3,}$' -or $refs.ContainsKey($s.id) -or $s.url -notmatch '^https://[a-z0-9.-]+/' -or $urls.ContainsKey($s.url)){throw "Invalid or duplicate source $($s.id)"}
  if($s.synthetic -or $s.review -cne 'editorial-review' -or $s.tier -notin 1,2,3){throw "Source gate $($s.id)"}
  Assert-ResearchDate $s.accessed $m.cutoff $true
  if($null -ne $s.publication){Assert-ResearchDate $s.publication $s.accessed}
  $refs.Add($s.id,$s); $urls.Add($s.url,1)
 }
 foreach($c in $data.cases){
  Assert-ResearchFields $c 'incident product industry jurisdiction authority headline claim operation discrepancy evidence response outcome impact proposal lesson limits'
  if($c.id -cnotmatch '^AW\d{3,}$' -or $rows.ContainsKey($c.id) -or $incidents.ContainsKey($c.incident)){throw "Duplicate or missing incident $($c.id)"}
  if($c.approval -cne 'editorial-review' -or $c.synthetic -or $c.role -cne 'exposed'){throw "Unapproved or reserved $($c.id)"}
  if(!$c.companies.Count -or $c.companies.Count -ne $c.entities.Count -or ($c.companies -join '|') -ne ($c.entities.label -join '|')){throw "Entity relationship $($c.id)"}
  if($c.confidence -notin 'High','Moderate','Limited' -or $c.severity -notin 'Limited scope','Material','High stakes' -or $c.strength -notin 'Direct','Reported'){throw "Assessment fields $($c.id)"}
  if(!$c.mechanism.Count -or ($c.story -and $c.story.Count -ne 4)){throw "Mechanism or figure $($c.id)"}
  foreach($k in $c.mechanism){if($k -notin 'automation','human','performance','validation','availability','provenance','returns','safety','use','expertise','disclosure'){throw "Unknown mechanism $k"}}
  $d=$c.dates
  foreach($key in 'added','review'){Assert-ResearchDate $d.$key $m.cutoff $true}
  Assert-ResearchDate $d.latest $d.review
  foreach($key in 'claim','available','documented','investigation','action','resolution','human'){
   if(!$d.psobject.Properties[$key]){throw "Missing date slot $key"}
   if($null -ne $d.$key){
    Assert-ResearchDate $d.$key $d.review ($key -eq 'human')
    if($key -ne 'human' -and $d.$key -gt $d.latest -and !$d.$key.StartsWith($d.latest)){throw "Event after latest $($c.id)"}
   }
  }
  if($d.human -and !$c.humanReviewRef){throw 'Unsigned verification'}
  if($c.status -notin 'pending','court','finding','consent','civil','commitments','self','correction','documented','reversed'){throw "Status $($c.id)"}
  if(($c.status -eq 'pending' -and ($d.resolution -or $c.confidence -eq 'High')) -or (!$d.resolution -and $c.status -in 'court','consent','civil','commitments','self')){throw "Outcome conflict $($c.id)"}
  $expected=if($c.status -eq 'pending'){'unresolved'}elseif($d.latest -lt $m.periodStart){'historical'}else{'current'}
  if($c.collection -cne $expected){throw "Collection $($c.id)"}
  if(!$c.sources.Count -or $c.sources.Count -ne @($c.sources|Sort-Object -Unique).Count){throw "Source list $($c.id)"}
  foreach($id in $c.sources){
   $s=$refs[$id]
   if(!$s -or $s.accessed -gt $d.review -or $c.id -notin ($s.origin -split '\+')){throw "Unverified relationship $($c.id) $id"}
   $used[$id]=1
  }
  $overlap=@($pilot.records|Where-Object {$_.company -in $c.companies})
  if(($overlap.Count -or $c.pilot) -and ($overlap.Count -ne 1 -or $c.pilot -ne $overlap[0].id)){throw "Unmarked pilot overlap $($c.id)"}
  $rows.Add($c.id,$c); $incidents.Add($c.incident,1)
 }
 if($used.Count -ne $refs.Count -or !$rows.Count){throw 'Unused evidence or empty release'}
 $previous=@{}
 foreach($entry in $audit){
  if(!$entry.reason -or !$entry.links.Count -or $entry.decision -notin 'archived','excluded','rewritten','retained','merged'){throw "Audit $($entry.id)"}
  if(($entry.decision -in 'rewritten','retained') -ne $rows.ContainsKey($entry.id)){throw "Broken audit $($entry.id)"}
  $previous.Add($entry.id,1)
 }
 foreach($n in 1..100){if(!$previous.ContainsKey(('AW{0:000}' -f $n))){throw 'Incomplete legacy inventory'}}
 foreach($c in $data.cases){if($c.legacy -ne $previous.ContainsKey($c.id)){throw "Legacy relationship $($c.id)"}}
 $count=[ordered]@{records=$rows.Count;incidents=$incidents.Count;sources=$refs.Count}
 foreach($group in 'current','historical','unresolved'){$count[$group]=@($data.cases|Where-Object collection -eq $group).Count}
 $entities=$data.cases|ForEach-Object {$_.entities}
 $count.participants=@($entities.label|Sort-Object -Unique).Count
 $count.businesses=@($entities|Where-Object kind -eq business|Sort-Object label -Unique).Count
 return $count
}
