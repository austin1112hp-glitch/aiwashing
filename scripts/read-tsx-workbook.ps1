param([string]$Path='research-cache/tsx-issuers.xlsx')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path $Path))
function ReadXml($name){$reader=New-Object IO.StreamReader($zip.GetEntry($name).Open());try{return [xml]$reader.ReadToEnd()}finally{$reader.Dispose()}}
try{
 $shared=ReadXml 'xl/sharedStrings.xml'
 $strings=@($shared.sst.si|ForEach-Object {$_.InnerText})
 $sheet=ReadXml 'xl/worksheets/sheet1.xml'
 $rows=@(foreach($row in $sheet.worksheet.sheetData.row){
  $record=[ordered]@{row=[int]$row.r}
  foreach($cell in $row.c){$col=$cell.r -replace '\d','';$value=[string]$cell.v;if($cell.t -eq 's'){$value=$strings[[int]$value]};$record[$col]=$value}
  [pscustomobject]$record
 })
 $rows|ConvertTo-Json -Depth 5|Set-Content 'research-cache/tsx-workbook-rows.json' -Encoding UTF8
 $rows|Select-Object -First 12|ConvertTo-Json -Depth 5
}finally{$zip.Dispose()}
