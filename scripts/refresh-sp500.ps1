param(
  [ValidateSet('Probe','Collect')][string]$Mode='Collect',
  [string]$AsOf='2026-11-22',
  [int]$Limit=500,
  [switch]$Refresh,
  [string]$UserAgent='AIClaimReview/2.0 personal policy research'
)
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$root=Split-Path -Parent $PSScriptRoot
$cache=Join-Path $root 'research-cache'
[void][System.IO.Directory]::CreateDirectory($cache)
function Fetch([string]$Url) {
  $r=Invoke-WebRequest -UseBasicParsing -Uri $Url -Headers @{'User-Agent'=$UserAgent} -TimeoutSec 20
  return $r.Content
}
if($Mode -eq 'Probe') {
  $urls=@{
    sec_search='https://efts.sec.gov/LATEST/search-index?q=%22artificial%20intelligence%22&ciks=0000320193&forms=10-K&dateRange=custom&startdt=2025-01-01&enddt=2026-11-22'
    news='https://news.google.com/rss/search?q=%22Accenture%22%20%22artificial%20intelligence%22&hl=en-US&gl=US&ceid=US:en'
  }
  foreach($key in $urls.Keys) {
    try { $content=Fetch $urls[$key];[System.IO.File]::WriteAllText((Join-Path $cache ($key+'-probe.txt')),$content);Write-Output "$key OK $($content.Length) chars" }
    catch {Write-Output "$key FAILED $($_.Exception.Message)"}
  }
  exit
}
# Public discovery only: a keyword match or a news headline is not a misconduct finding.
$roster=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'sp500-roster.json') | ConvertFrom-Json
$records=@()
$items=@($roster.companies | Select-Object -First $Limit)
$cutoff=[datetime]::Parse($AsOf).AddDays(1)
$worker={
param($c,$AsOf,$cache,$UserAgent)
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
function Fetch([string]$Url) {
  $hostName=([uri]$Url).Host
  $pauseFile=Join-Path $cache ('pause-'+$hostName+'.txt')
  if(Test-Path -LiteralPath $pauseFile) {
    $until=[datetime]::Parse([System.IO.File]::ReadAllText($pauseFile)).ToUniversalTime()
    if($until -gt [datetime]::UtcNow){throw ('Host rate limit respected; requests paused until '+$until.ToString('o'))}
  }
  try {return (Invoke-WebRequest -UseBasicParsing -Uri $Url -Headers @{'User-Agent'=$UserAgent} -TimeoutSec 20).Content}
  catch {
    $response=$_.Exception.Response
    if($response -and [int]$response.StatusCode -eq 429) {
      $seconds=900
      $retry=$response.Headers['Retry-After']
      $retrySeconds=0
      if([int]::TryParse($retry,[ref]$retrySeconds)){$seconds=[math]::Max($seconds,$retrySeconds)}
      [System.IO.File]::WriteAllText($pauseFile,([datetime]::UtcNow.AddSeconds($seconds).ToString('o')))
    }
    throw
  }
}
$path=Join-Path $cache ($c.id+'.json')
$cutoff=[datetime]::Parse($AsOf).AddDays(1)
  $record=[ordered]@{id=$c.id;company=$c.company;collected_on=$AsOf;submissions_status='not_requested';annual_filing=$null;filing_ai_search=$null;news_status='not_requested';news=@();errors=@()}
  $subUrl='https://data.sec.gov/submissions/CIK'+$c.cik+'.json'
  try {
    $sub=(Fetch $subUrl)|ConvertFrom-Json
    $record.submissions_status='collected'
    $recent=$sub.filings.recent
    for($i=0;$i -lt $recent.form.Count;$i++){
      if($recent.form[$i] -in @('10-K','20-F','40-F') -and $recent.filingDate[$i] -le $AsOf) {
        $acc=$recent.accessionNumber[$i]
        $url='https://www.sec.gov/Archives/edgar/data/'+([long]$c.cik)+'/'+$acc.Replace('-','')+'/'+$recent.primaryDocument[$i]
        $record.annual_filing=[ordered]@{title=$recent.form[$i]+' annual filing';date=$recent.filingDate[$i];accession=$acc;url=$url;metadata_source=$subUrl;full_text_reviewed=$false}
        break
      }
    }
  } catch {$record.submissions_status='error';$record.errors+=('SEC submissions: '+$_.Exception.Message)}
  Start-Sleep -Milliseconds 350
  $searchUrl='https://efts.sec.gov/LATEST/search-index?q=%22artificial%20intelligence%22&ciks='+$c.cik+'&forms=10-K,20-F,40-F&dateRange=custom&startdt=2025-01-01&enddt='+$AsOf
  try {
    $search=(Fetch $searchUrl)|ConvertFrom-Json
    $hits=@($search.hits.hits | Select-Object -First 3)
    $record.filing_ai_search=[ordered]@{status='collected';query='"artificial intelligence"';source=$searchUrl;matched_filings=$search.hits.total.value;results=@($hits | ForEach-Object { [ordered]@{date=$_.'_source'.file_date;document=$_.'_id';description=$_.'_source'.file_description;form=$_.'_source'.form} });interpretation='Search-index match only. Not a verified capability claim or AI-washing finding.'}
  }catch {$record.filing_ai_search=[ordered]@{status='error';source=$searchUrl};$record.errors+=('SEC search: '+$_.Exception.Message)}
  Start-Sleep -Milliseconds 350
  $query='"'+$c.company+'" ("artificial intelligence" OR "AI") (claims OR automation OR accuracy OR misleading)'
  $newsUrl='https://news.google.com/rss/search?q='+[uri]::EscapeDataString($query)+'&hl=en-US&gl=US&ceid=US:en'
  try {
    [xml]$feed=Fetch $newsUrl
    $record.news_status='collected'
    $record.news=@($feed.rss.channel.item | Where-Object {
      try {([datetime]::Parse([string]$_.pubDate)).ToUniversalTime() -lt $cutoff} catch {$false}
    } | Select-Object -First 3 | ForEach-Object {
      [ordered]@{title=[string]$_.title;url=[string]$_.link;publisher=[string]$_.source.InnerText;date=[string]$_.pubDate;discovery_source=$newsUrl;article_reviewed=$false}
    })
  }catch {$record.news_status='error';$record.errors+=('News discovery: '+$_.Exception.Message)}
  [System.IO.File]::WriteAllText($path,($record|ConvertTo-Json -Depth 12))

return [pscustomobject]$record
}
$pool=[runspacefactory]::CreateRunspacePool(1,3)
$pool.Open()
$pending=New-Object System.Collections.ArrayList
try {
  foreach($c in $items) {
    $path=Join-Path $cache ($c.id+'.json')
    if((Test-Path -LiteralPath $path) -and -not $Refresh) {
      $saved=Get-Content -Raw -Encoding UTF8 $path | ConvertFrom-Json
      if($saved.collected_on -eq $AsOf){$records+=$saved;continue}
    }
    $ps=[powershell]::Create()
    $ps.RunspacePool=$pool
    [void]$ps.AddScript($worker.ToString()).AddArgument($c).AddArgument($AsOf).AddArgument($cache).AddArgument($UserAgent)
    $handle=$ps.BeginInvoke()
    [void]$pending.Add([pscustomobject]@{ps=$ps;handle=$handle;id=$c.id})
  }
  while($pending.Count -gt 0) {
    foreach($job in @($pending)) {
      if($job.handle.IsCompleted) {
        try {$records+=@($job.ps.EndInvoke($job.handle))}
        catch {Write-Output ("Worker failed "+$job.id+": "+$_.Exception.Message)}
        $job.ps.Dispose();$pending.Remove($job)
        if($records.Count % 25 -eq 0){Write-Output ("Collected "+$records.Count+" / "+$items.Count)}
      }
    }
    Start-Sleep -Milliseconds 200
  }
} finally {
  foreach($job in @($pending)){$job.ps.Stop();$job.ps.Dispose()}
  $pool.Close();$pool.Dispose()
}
$output=[ordered]@{schema='sp500-discovery/1';collected_on=$AsOf;scope='SEC filing metadata, SEC full-text search matches and news discovery. No automatic misconduct conclusions.';companies=$records}
[System.IO.File]::WriteAllText((Join-Path $root 'sp500-research.json'),($output|ConvertTo-Json -Depth 15))
Write-Output ("Complete: "+$records.Count+" companies. Results in sp500-research.json")

