param([switch]$Check)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot 'library-rules.ps1')
function Read-Record($file){Get-Content -LiteralPath (Join-Path $root $file) -Encoding UTF8 -Raw}
$data=(Read-Record 'research/library.json') | ConvertFrom-Json
$audit=(Read-Record 'research/audit.json') | ConvertFrom-Json
$pilot=((Read-Record 'evaluation-data.js') -replace '^[^{]+','').Trim().TrimEnd(';')|ConvertFrom-Json
$counts=Confirm-Library $data $audit $pilot
$dir=Join-Path $root ('releases/'+$data.meta.version)
$trail=@($audit|ForEach-Object { [ordered]@{id=$_.id;name=$_.previousName;decision=$_.decision;reason=$_.reason} })
$package=[ordered]@{meta=$data.meta;counts=$counts;cases=$data.cases;sources=$data.sources;audit=$trail}
$json=($package|ConvertTo-Json -Depth 12 -Compress).Replace('<','\u003c')
function Export-Flat($items){
 $records=foreach($item in $items){
  $row=[ordered]@{version=$data.meta.version}
  foreach($prop in $item.psobject.Properties){
   $v=$prop.Value
   if($prop.Name -eq 'dates'){foreach($p in $v.psobject.Properties){$row['date_'+$p.Name]=$p.Value}}
   elseif($v -is [array]){$row[$prop.Name]=ConvertTo-Json -InputObject $v -Depth 6 -Compress}
   else{$row[$prop.Name]=$v}
  }
  [pscustomobject]$row
 }
 ($records|ConvertTo-Csv -NoTypeInformation) -join [char]10
}
$files=[ordered]@{'cases.json'=$json;'cases.csv'=(Export-Flat $data.cases);'sources.csv'=(Export-Flat $data.sources);'library.js'=('globalThis.CaseRelease = '+$json+';');'audit.json'=((Read-Record 'research/audit.json').Replace([string][char]13,'').TrimEnd())}
if($Check -and !(Test-Path -LiteralPath $dir)){throw "Missing release $dir"}
if(Test-Path -LiteralPath $dir){
 foreach($file in $files.Keys){
  $path=Join-Path $dir $file
  if(!(Test-Path -LiteralPath $path) -or (Get-Content -Raw -Encoding UTF8 -LiteralPath $path).Replace([string][char]13,'').TrimEnd() -cne $files[$file]){throw "Immutable release mismatch in $file. Inspect the diff and increment the release version for changes."}
 }
}else{
 [void][IO.Directory]::CreateDirectory($dir)
 foreach($file in $files.Keys){[IO.File]::WriteAllText((Join-Path $dir $file),$files[$file]+[char]10,(New-Object Text.UTF8Encoding $false))}
}
Write-Output ("Local snapshot {0}: {1}" -f $data.meta.version,($counts|ConvertTo-Json -Compress))
