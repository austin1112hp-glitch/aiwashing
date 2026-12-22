$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot 'library-rules.ps1')
& (Join-Path $PSScriptRoot 'publish-library.ps1') -Check
function Read-TestFile($file){Get-Content -Raw -Encoding UTF8 (Join-Path $root $file)}
$source=Read-TestFile 'research/library.json'
$audit=(Read-TestFile 'research/audit.json')|ConvertFrom-Json
$pilot=((Read-TestFile 'evaluation-data.js') -replace '^[^{]+','').Trim().TrimEnd(';')|ConvertFrom-Json
$data=$source|ConvertFrom-Json
$folder="releases/$($data.meta.version)"
$published=(Read-TestFile "$folder/cases.json")|ConvertFrom-Json
$export=Import-Csv -Encoding UTF8 (Join-Path $root "$folder/cases.csv")
$sources=Import-Csv -Encoding UTF8 (Join-Path $root "$folder/sources.csv")
if($published.counts.records -ne $export.Count -or $published.counts.sources -ne $sources.Count){throw 'Count mismatch'}
foreach($case in $published.cases){
 $row=$export|Where-Object id -eq $case.id
 if(!$row -or $row.date_review -ne $case.dates.review -or $row.claim -cne $case.claim -or $row.proposal -cne $case.proposal -or $row.version -ne $data.meta.version -or $row.collection -ne $case.collection){throw "CSV mismatch $($case.id)"}
 if((($row.sources|ConvertFrom-Json) -join ',') -ne ($case.sources -join ',')){throw 'Flat source reference mismatch'}
}
$controls=(Read-TestFile 'research/comparisons.json')|ConvertFrom-Json
$linked=(Read-TestFile ("releases/"+$controls.edition+"/cases.json"))|ConvertFrom-Json
foreach($item in $controls.records){
 $row=$linked.cases|Where-Object id -eq $item.incident
 if(!$row -or $item.source -notin $row.sources -or $item.role -ne 'exposed'){throw 'Comparison leakage or bad source'}
}
foreach($s in $published.sources){
 $row=$sources|Where-Object id -eq $s.id
 if($row.url -cne $s.url -or $row.title -cne $s.title){throw "Source export $($s.id)"}
}
foreach($page in 'aiwashingcases','findings','policy','aiwashingdetector','aiwashingreview'){
 if(!(Read-TestFile "$page.html").Contains("$folder/library.js")){throw "Release pin on $page"}
}
$homePage=Read-TestFile 'index.html'
foreach($key in 'historical','current','unresolved'){
 $value=@($data.cases|Where-Object collection -eq $key).Count
 if($published.counts.$key -ne $value -or !$homePage.Contains($value.ToString())){throw "Count error $key"}
}
$old=(Read-TestFile 'aiwashing-cases.json')|ConvertFrom-Json
foreach($row in $old.cases){
 $entry=$audit|Where-Object id -eq $row.id
 if(!$entry -or $entry.links.Count -ne $row.sources.Count){throw "Missing old source $($row.id)"}
}
$bad=@(
 {$d.cases[0].id=''},
 {$d.cases[1].incident=$d.cases[0].incident},
 {$d.cases[0].dates.claim='2024-02-30'},
 {$d.cases[0].dates.latest='2026-12-22'},
 {$d.cases[0].dates.review=$null},
 {$d.cases[0].dates.human=$d.meta.cutoff},
 {$d.cases[0].sources=@('S999999')},
 {$d.sources[0].review='needs-review'},
 {$d.cases[0].approval='draft'},
 {$d.cases[0]|Add-Member synthetic $true},
 {$d.cases[0].role='evaluation'},
 {$d.cases[0].collection='current'},
 {$d.cases[0].status='pending'},
 {$d.cases[0].companies[0]='Wrong'},
 {($d.cases|Where-Object id -eq 'AW108').pilot=$null},
 {$d.sources[1].url=$d.sources[0].url}
)
foreach($mutation in $bad){
 $d=$source|ConvertFrom-Json
 & $mutation
 $rejected=$false
 try{[void](Confirm-Library $d $audit $pilot)}catch{$rejected=$true}
 if(!$rejected){throw "Should reject $mutation"}
}
$q=@(& (Join-Path $PSScriptRoot 'import-evidence.ps1') -Path (Join-Path $root 'tests/evidence-fixture.json') -Preview)
if($q.Count -ne 5 -or $q[1].basis -ne 'URL' -or $q[2].basis -ne 'same passage' -or $q[3].basis -ne 'origin' -or $q[4].possibleDuplicate -ne 'S001'){throw 'Provider deduplication'}
foreach($item in $q){if(!$item.synthetic -or $item.approval -or $item.score -or $item.status -ne 'needs-review'){throw 'Unsafe provider output'}}
if((Get-FileHash -LiteralPath (Join-Path $root 'releases/library-1.0.zip')).Hash -ne 'F869CFF6A573B0F2D9ECC4F7FA60DCB977DB185D9230E3461BB8CD1BE23B055B'){throw 'Frozen archive changed'}
Write-Output "Passed export parity, previous snapshot, audit, provider fixture and $($bad.Count) rejection tests."
