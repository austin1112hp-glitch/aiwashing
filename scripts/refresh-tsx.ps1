param([int]$Limit=0,[switch]$Refresh)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$roster=Get-Content (Join-Path $root 'tsx-roster.json') -Raw -Encoding UTF8|ConvertFrom-Json
$cache=Join-Path $root 'research-cache/tsx'
[void][IO.Directory]::CreateDirectory($cache)
$worker={
param($company,$cache,$date)
$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$queries=@(
 ('"'+$company.company+'" ("artificial intelligence" OR "machine learning" OR "generative AI") after:2024-01-01 before:2026-11-29'),
 ('"'+$company.company+'" (AI OR "artificial intelligence") (misleading OR lawsuit OR regulator OR accuracy OR benchmark) after:2024-01-01 before:2026-11-29')
)
$record=[ordered]@{id=$company.id;company=$company.company;collected_on=$date;provider='Google News RSS';submissions_status='not_requested';annual_filing=$null;filing_ai_search=[ordered]@{status='not_requested';interpretation='SEDAR+ filing text has not been collected. News leads are not verified claims or evidence of wrongdoing.'};news_status='collected';news=@();queries=@();errors=@()}
for($i=0;$i -lt $queries.Count;$i++){
 $query=$queries[$i];$url='https://news.google.com/rss/search?q='+[uri]::EscapeDataString($query)+'&hl=en-CA&gl=CA&ceid=CA:en'
 $pass=[ordered]@{query=$query;url=$url;status='not_requested';returned=0}
 try{
  if(Test-Path (Join-Path $cache 'host-paused')){throw 'Provider rate-limited; collection paused rather than bypassed.'}
  $response=Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 20
  [IO.File]::WriteAllText((Join-Path $cache ($company.id+'-'+$i+'.xml')),$response.Content,(New-Object Text.UTF8Encoding($false)))
  [xml]$feed=$response.Content
  $items=@($feed.rss.channel.item|Where-Object {try{[datetime]::Parse([string]$_.pubDate) -lt [datetime]'2026-11-29'}catch{$false}}|Select-Object -First 5)
  $pass.status='collected';$pass.returned=$items.Count
  foreach($n in $items){$record.news+=[pscustomobject][ordered]@{title=[string]$n.title;url=[string]$n.link;publisher=[string]$n.source.InnerText;publisher_url=[string]$n.source.url;date=[string]$n.pubDate;discovery_source=$url;article_reviewed=$false;query_kind=$(if($i -eq 0){'AI activity'}else{'Claim challenge / substantiation'})}}
 }catch{
  $pass.status='error';$record.news_status='partial';$record.errors+=$_.Exception.Message
  if($_.Exception.Message -like 'Provider rate-limited*'){$pass.status='blocked'}
  if($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 429){[IO.File]::WriteAllText((Join-Path $cache 'host-paused'),[datetime]::UtcNow.ToString('o'))}
 }
 $record.queries+=$pass
 Start-Sleep -Milliseconds 700
}
if(@($record.queries|Where-Object {$_.status -eq 'collected'}).Count -eq 0){$record.news_status='error'}
if(@($record.queries|Where-Object {$_.status -eq 'blocked'}).Count -eq $queries.Count){$record.news_status='blocked'}
$record.protocol_version=2
$record.news=@($record.news|Sort-Object -Property url -Unique)
[IO.File]::WriteAllText((Join-Path $cache ($company.id+'.json')),($record|ConvertTo-Json -Depth 12),(New-Object Text.UTF8Encoding($false)))
return [pscustomobject]$record
}
$pool=[runspacefactory]::CreateRunspacePool(1,3);$pool.Open()
$pending=New-Object Collections.ArrayList
$companies=@($roster.companies);if($Limit -gt 0){$companies=@($companies|Select-Object -First $Limit)}
$done=0
try{
 foreach($company in $companies){
  $path=Join-Path $cache ($company.id+'.json')
  if((Test-Path $path) -and !$Refresh){$done++;continue}
  $ps=[powershell]::Create();$ps.RunspacePool=$pool
  [void]$ps.AddScript($worker.ToString()).AddArgument($company).AddArgument($cache).AddArgument('2026-11-28')
  [void]$pending.Add([pscustomobject]@{ps=$ps;handle=$ps.BeginInvoke()})
 }
 while($pending.Count){
  foreach($job in @($pending)){if($job.handle.IsCompleted){[void]$job.ps.EndInvoke($job.handle);$job.ps.Dispose();$pending.Remove($job);$done++;if($done%25 -eq 0){Write-Output "Collected $done / $($companies.Count)"}}}
  Start-Sleep -Milliseconds 200
 }
}finally{foreach($job in @($pending)){$job.ps.Stop();$job.ps.Dispose()};$pool.Close();$pool.Dispose()}
$saved=@(foreach($company in $roster.companies){$p=Join-Path $cache ($company.id+'.json');if(Test-Path $p){Get-Content $p -Raw -Encoding UTF8|ConvertFrom-Json}})
$data=[ordered]@{schema='tsx-discovery/1';collected_on='2026-11-28';scope='Two company-name discovery queries per issuer. Headlines are unverified leads, not completed evidence reviews, claim truth tests or misconduct findings.';companies=$saved}
[IO.File]::WriteAllText((Join-Path $root 'tsx-research.json'),($data|ConvertTo-Json -Depth 15),(New-Object Text.UTF8Encoding($false)))
Write-Output "Saved $($saved.Count) records."
