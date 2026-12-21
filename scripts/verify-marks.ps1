$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Net.Http
$root=Split-Path -Parent $PSScriptRoot
$cache=Join-Path $env:TEMP 'ai-claim-recheck-20261220'
New-Item -ItemType Directory -Force -Path $cache | Out-Null
$http=New-Object Net.Http.HttpClient
$http.Timeout=[TimeSpan]::FromSeconds(12)
$jobs=@(foreach($market in 'tsx','sp500','csi300'){
 foreach($c in (Get-Content -Raw -Encoding UTF8 (Join-Path $root "$market-roster.json")|ConvertFrom-Json).companies){
  $sym=$c.symbols[0]
  if($market -eq 'tsx'){$sym=$sym.Replace('.','-')+'.TO'}
  if($market -eq 'sp500'){$sym=$sym.Replace('.','-')}
  if($sym -notmatch '^[A-Za-z0-9.-]+$' -or $c.id -notmatch '^[\w-]+$'){continue}
  [pscustomobject]@{id=$c.id;symbol=$sym;name=$c.company;market=$market;path=(Join-Path $cache ($c.id+'.png'));url="https://images.financialmodelingprep.com/symbol/$sym.png";task=$null}
 }
})
$result=@(for($i=0;$i -lt $jobs.Count;$i+=6){
 $batch=$jobs[$i..([math]::Min($i+5,$jobs.Count-1))]
 foreach($j in $batch){if(!(Test-Path -LiteralPath $j.path)){$j.task=$http.GetByteArrayAsync($j.url)}}
 foreach($j in $batch){
  try{
   if($j.task){$bytes=$j.task.GetAwaiter().GetResult();if($bytes.Length -lt 150 -or $bytes.Length -gt 200000 -or $bytes[0] -ne 137){continue};[IO.File]::WriteAllBytes($j.path,$bytes)}
   $img=[Drawing.Bitmap]::FromFile($j.path)
   try{
    if([math]::Min($img.Width,$img.Height) -lt 24){continue}
    $colors=@{}
    for($x=0;$x -lt $img.Width;$x+=3){for($y=0;$y -lt $img.Height;$y+=3){$pixel=$img.GetPixel($x,$y);if($pixel.A -gt 40){$colors[$pixel.ToArgb()]=$true}}}
    if($colors.Count -lt 3){continue}
    [pscustomobject]@{id=$j.id;name=$j.name;market=$j.market;symbol=$j.symbol;hash=(Get-FileHash -LiteralPath $j.path).Hash;size=$img.Width}
   }finally{$img.Dispose()}
  }catch{if($_.Exception.Message -match '429'){throw}}
 }
 Start-Sleep -Milliseconds 180
})
$http.Dispose()
$result | Export-Csv (Join-Path $cache 'results.csv') -NoTypeInformation -Encoding UTF8
$result|Group-Object market|Select-Object Name,Count
$result|Group-Object hash|Sort-Object Count -Descending|Select-Object -First 5 Count,Name
$existing=Import-Csv (Join-Path $root 'assets/logos/checked.csv')
$verified=@($result|Group-Object hash|Where-Object Count -eq 1|ForEach-Object {$_.Group[0]}|Where-Object {$_.id -notin 'SP0000320193','SP0000789019','CSI000333'})
$verified|Select-Object market,id,symbol,hash|Export-Csv (Join-Path $root 'assets/logos/load-check.csv') -NoTypeInformation -Encoding UTF8
$verified|Where-Object {$_.id -notin $existing.id -and $_.hash -notin $existing.hash}|Select-Object market,id,symbol,name|Format-Table
