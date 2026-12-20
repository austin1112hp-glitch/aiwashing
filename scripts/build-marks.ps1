$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$cache=Join-Path $env:TEMP 'ai-claim-marks'
$root=Split-Path -Parent $PSScriptRoot
$map=[ordered]@{}
$checked=foreach($g in (Import-Csv (Join-Path $cache results.csv)|Group-Object hash|Where-Object Count -eq 1)){
 $j=$g.Group[0]
 if($j.id -in 'SP0000320193','SP0000789019','CSI000333'){continue}
 $path=Join-Path $cache ($j.id+'.png')
 if((Get-FileHash -LiteralPath $path).Hash -ne $j.hash){throw 'Stale image hash'}
 $image=[Drawing.Bitmap]::FromFile($path)
 try{
  $light=0;$dark=0;$transparent=0
  for($x=0;$x -lt $image.Width;$x+=2){for($y=0;$y -lt $image.Height;$y+=2){
   $p=$image.GetPixel($x,$y)
   if($p.A -lt 64){$transparent++}elseif($p.GetBrightness() -lt .88){$dark++}else{$light++}
  }}
  if($dark -lt 5 -and ($transparent -lt 10 -or $light -lt 10)){continue}
  $map[$j.id]=if($dark -lt 10 -and $transparent -gt 10){'!'+$j.symbol}else{$j.symbol}
  $j
 }finally{$image.Dispose()}
}
$checked|Select-Object market,id,symbol,hash|Export-Csv (Join-Path $root 'assets/logos/checked.csv') -NoTypeInformation -Encoding UTF8
[IO.File]::WriteAllText((Join-Path $root 'company-marks.js'),"globalThis.CompanyMarks="+($map|ConvertTo-Json -Compress)+";")
$checked|Group-Object market|Select-Object Name,Count
