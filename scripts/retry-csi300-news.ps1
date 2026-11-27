$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue'
$root=Split-Path -Parent $PSScriptRoot
$path=Join-Path $root 'csi300-research.json'
$data=Get-Content $path -Raw -Encoding UTF8|ConvertFrom-Json
$utf8=New-Object Text.UTF8Encoding($false)
$updated=0
foreach($r in $data.companies){
 if($r.news_status -eq 'collected'){continue}
 $url='https://news.google.com/rss/search?q='+[uri]::EscapeDataString($r.news_query)+'&hl=zh-CN&gl=CN&ceid=CN:zh-Hans'
 try{
  [xml]$feed=(Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 20).Content
  $r.news=@($feed.rss.channel.item|Where-Object {try{[datetime]::Parse([string]$_.pubDate) -lt ([datetime]$data.collected_on).AddDays(1)}catch{$false}}|Select-Object -First 5|ForEach-Object {[pscustomobject]@{title=[string]$_.title;url=[string]$_.link;publisher=[string]$_.source.InnerText;date=[string]$_.pubDate;discovery_source=$url;article_reviewed=$false}})
  $r.news_status='collected'
  $r.errors=@($r.errors|Where-Object {$_ -notlike 'News discovery:*'})
  $r|Add-Member -NotePropertyName news_retried_on -NotePropertyValue '2026-11-26' -Force
  [IO.File]::WriteAllText((Join-Path $root ('research-cache/csi300/'+$r.id+'.json')),($r|ConvertTo-Json -Depth 15),$utf8)
  $updated++
  [IO.File]::WriteAllText($path,($data|ConvertTo-Json -Depth 20),$utf8)
  if($updated%10 -eq 0){Write-Output "Recovered $updated feeds"}
 }catch{
  Write-Output ($r.id+': '+$_.Exception.Message)
  if($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 429){Write-Output 'Rate limited; stopped this retry pass without changing unresolved records.';break}
 }
 Start-Sleep -Seconds 2
}
Write-Output "Recovered $updated previously unavailable feeds; successful collection records preserved."
