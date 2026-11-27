param([int]$Limit=300,[switch]$Refresh)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$roster=Get-Content (Join-Path $root 'csi300-roster.json') -Raw -Encoding UTF8|ConvertFrom-Json
$cache=Join-Path $root 'research-cache/csi300'
[void][IO.Directory]::CreateDirectory($cache)
$stock=Get-Content (Join-Path $root 'research-cache/cninfo-stock-list.json') -Raw -Encoding UTF8|ConvertFrom-Json
$worker={
param($company,$org,$date,$cache)
$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
function Fetch($url,$body=$null){
 $pause=Join-Path $cache (([uri]$url).Host+'.pause')
 if(Test-Path $pause){if([datetime]::Parse([IO.File]::ReadAllText($pause)).ToUniversalTime() -gt [datetime]::UtcNow){throw 'Host paused after rate limit; not retried.'}}
 try {
  if($body){return (Invoke-WebRequest -UseBasicParsing $url -Method Post -Body $body -TimeoutSec 25).Content}
  return (Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 25).Content
 }catch{
  $response=$_.Exception.Response
  if($response -and [int]$response.StatusCode -eq 429){
   $seconds=900;$retry=0
   if([int]::TryParse($response.Headers['Retry-After'],[ref]$retry)){$seconds=[Math]::Max($seconds,$retry)}
   [IO.File]::WriteAllText($pause,[datetime]::UtcNow.AddSeconds($seconds).ToString('o'))
  };throw
 }
}
$r=[ordered]@{id=$company.id;company=$company.company;collected_on=$date;provider='CNINFO / Google News';submissions_status='not_requested';annual_filing=$null;filing_ai_search=$null;news_status='not_requested';news=@();errors=@()}
try{
 if(!$org){throw 'No exact stock-code identifier in CNINFO stock directory.'}
 $query=[ordered]@{stock=($company.stock_code+','+$org);column='szse';tabName='fulltext';pageSize='10';pageNum='1';category='category_ndbg_szsh';seDate=('2025-01-01~'+$date);isHLtitle='false'}
 $raw=Fetch 'https://www.cninfo.com.cn/new/hisAnnouncement/query' $query
 [IO.File]::WriteAllText((Join-Path $cache ($company.id+'-filings.json')),$raw,(New-Object Text.UTF8Encoding($false)))
 $data=$raw|ConvertFrom-Json
 $r.submissions_status='collected'
 $r.filing_query=$query
 $valid=@($data.announcements|Where-Object {$_.secCode -eq $company.stock_code -and $_.announcementTitle -match '年度报告' -and $_.announcementTitle -notmatch '摘要|英文|取消|更正公告'})
 $f=$valid|Select-Object -First 1
 if($f){$r.annual_filing=[ordered]@{title=$f.announcementTitle;date=([datetime]'1970-01-01').AddMilliseconds($f.announcementTime).ToString('yyyy-MM-dd');url=('https://static.cninfo.com.cn/'+$f.adjunctUrl);metadata_source='https://www.cninfo.com.cn/new/hisAnnouncement/query';provider='CNINFO announcement metadata';full_text_reviewed=$false}}
}catch{$r.submissions_status='error';$r.errors+=('CNINFO metadata: '+$_.Exception.Message)}
Start-Sleep -Milliseconds 1000
$q='"'+$company.name_zh+'" (人工智能 OR 大模型 OR AI OR 智能化) after:2025-01-01 before:'+([datetime]$date).AddDays(1).ToString('yyyy-MM-dd')
$url='https://news.google.com/rss/search?q='+[uri]::EscapeDataString($q)+'&hl=zh-CN&gl=CN&ceid=CN:zh-Hans'
$r.news_query=$q
try{
 $raw=Fetch $url
 [IO.File]::WriteAllText((Join-Path $cache ($company.id+'-news.xml')),$raw,(New-Object Text.UTF8Encoding($false)))
 [xml]$feed=$raw;$r.news_status='collected'
 $r.news=@($feed.rss.channel.item|Where-Object {try{([datetime]::Parse([string]$_.pubDate)) -lt ([datetime]$date).AddDays(1)}catch{$false}}|Select-Object -First 5|ForEach-Object {[ordered]@{title=[string]$_.title;url=[string]$_.link;publisher=[string]$_.source.InnerText;date=[string]$_.pubDate;discovery_source=$url;article_reviewed=$false}})
}catch{$r.news_status='error';$r.errors+=('News discovery: '+$_.Exception.Message)}
$r.filing_ai_search=[ordered]@{status='not_requested';interpretation='CNINFO query retrieves annual-report metadata, not an AI full-text search. Manual evidence review is separate.'}
[IO.File]::WriteAllText((Join-Path $cache ($company.id+'.json')),($r|ConvertTo-Json -Depth 15),(New-Object Text.UTF8Encoding($false)))
Start-Sleep -Milliseconds 1000
return [pscustomobject]$r
}
$pool=[runspacefactory]::CreateRunspacePool(1,3);$pool.Open()
$pending=New-Object Collections.ArrayList;$records=@()
try{
 foreach($company in ($roster.companies|Select-Object -First $Limit)){
  $path=Join-Path $cache ($company.id+'.json')
  if((Test-Path $path) -and !$Refresh){$saved=Get-Content $path -Raw -Encoding UTF8|ConvertFrom-Json;if($saved.collected_on -eq $roster.as_of){$records+=$saved;continue}}
  $org=($stock.stockList|Where-Object {$_.code -eq $company.stock_code}|Select-Object -First 1).orgId
  $ps=[powershell]::Create();$ps.RunspacePool=$pool
  [void]$ps.AddScript($worker.ToString()).AddArgument($company).AddArgument($org).AddArgument($roster.as_of).AddArgument($cache)
  $handle=$ps.BeginInvoke();[void]$pending.Add([pscustomobject]@{ps=$ps;handle=$handle;id=$company.id})
 }
 while($pending.Count){
  foreach($job in @($pending)){if($job.handle.IsCompleted){$records+=@($job.ps.EndInvoke($job.handle));$job.ps.Dispose();$pending.Remove($job);if($records.Count%25 -eq 0){Write-Output "Collected $($records.Count) / $Limit"}}}
  Start-Sleep -Milliseconds 200
 }
}finally{foreach($job in @($pending)){$job.ps.Stop();$job.ps.Dispose()};$pool.Close();$pool.Dispose()}
$result=[ordered]@{schema='csi300-discovery/1';collected_on=$roster.as_of;scope='Exact-code CNINFO annual-report metadata and Chinese-language news leads. Neither is a verified AI claim or an AI-washing finding.';companies=@($records|Sort-Object id)}
[IO.File]::WriteAllText((Join-Path $root 'csi300-research.json'),($result|ConvertTo-Json -Depth 20),(New-Object Text.UTF8Encoding($false)))
Write-Output "Saved $($records.Count) collection records."
