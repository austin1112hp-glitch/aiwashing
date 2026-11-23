param([string]$AsOf='2026-11-22')
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$roster=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'sp500-roster.json')|ConvertFrom-Json
$research=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'sp500-research.json')|ConvertFrom-Json
if($roster.retrieved_on -ne $AsOf -or $research.collected_on -ne $AsOf){throw 'Roster and research snapshot dates must match AsOf. Refresh and reconcile the roster before advancing the snapshot date.'}
$reviewed=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'sp500-reviewed-sources.json')|ConvertFrom-Json
function Is-AINews([string]$Title) {
  return $Title -match '(?i)\bAI\b|artificial intelligence|machine learning|generative|agentic|autonomous|automation|ChatGPT'
}
$map=@{AAPL='AW026';MSFT='AW088';GOOGL='AW053';GOOG='AW053';IBM='AW054';META='AW091';TSLA='AW043'}
$records=@($roster.companies|ForEach-Object {
  $c=$_
  $r=@($research.companies|Where-Object {$_.id -eq $c.id})|Select-Object -First 1
  if($null -ne $r) {
    $rawCount=@($r.news).Count
    $r.news=@($r.news | Where-Object { Is-AINews $_.title } | Sort-Object { try {[datetime]::Parse($_.date)} catch {[datetime]::MinValue} } -Descending)
    $r | Add-Member -NotePropertyName raw_news_count -NotePropertyValue $rawCount -Force
    $r | Add-Member -NotePropertyName news_title_filter -NotePropertyValue 'Only titles explicitly mentioning AI, machine learning, generative/agentic technology, autonomy, automation or ChatGPT are displayed. Article content and company identity still require review.' -Force
  }
  $caseIds=@($c.symbols|ForEach-Object {if($map.ContainsKey($_)){$map[$_]}}|Sort-Object -Unique)
  [ordered]@{
    id=$c.id;kind='sp500';company=$c.company;symbols=@($c.symbols);sector=$c.sector;industry=$c.industry;headquarters=$c.headquarters;cik=$c.cik
    historical_case_ids=$caseIds;research=$r
    primary_claims=@($reviewed.company_claims|Where-Object {$c.symbols -contains $_.symbol})
    related_evidence=@($reviewed.related_evidence|Where-Object {$c.symbols -contains $_.symbol})
  }
})
$coverage=[ordered]@{
  companies=$records.Count;securities=$roster.security_count
  collected=@($records|Where-Object {$null -ne $_.research}).Count
  sec_metadata=@($records|Where-Object {$_.research.submissions_status -eq 'collected'}).Count
  sec_search=@($records|Where-Object {$_.research.filing_ai_search.status -eq 'collected'}).Count
  news_feeds=@($records|Where-Object {$_.research.news_status -eq 'collected'}).Count
  primary_claims=@($records|Where-Object {$_.primary_claims.Count -gt 0}).Count
  historical_links=@($records|Where-Object {$_.historical_case_ids.Count -gt 0}).Count
  with_errors=@($records|Where-Object {$_.research.errors.Count -gt 0}).Count
}
$data=[ordered]@{
  schema='sp500-screening/1';as_of=$AsOf;holdings_as_of=$roster.holdings_as_of;coverage=$coverage
  roster_sources=@(
    [ordered]@{title='Public S&P 500 constituent roster';url='https://en.wikipedia.org/wiki/List_of_S%26P_500_companies'},
    [ordered]@{title='iShares IVV holdings, November 20, 2026';url='https://www.ishares.com/us/products/239726/ishares-core-s-p-500-etf/latest-holdings.csv'},
    [ordered]@{title='S&P DJI: Okta addition effective November 4';url='https://press.spglobal.com/2026-10-30-Okta-Set-to-Join-S-P-500-Others-to-Join-S-P-MidCap-400-and-S-P-SmallCap-600'}
  )
  companies=$records
}
$json=$data|ConvertTo-Json -Depth 22
[System.IO.File]::WriteAllText((Join-Path $root 'sp500-screening-data.json'),$json,(New-Object System.Text.UTF8Encoding($false)))
$compact=$data|ConvertTo-Json -Depth 22 -Compress
[System.IO.File]::WriteAllText((Join-Path $root 'sp500-screening-data.js'),('globalThis.SP500Data = '+$compact+';'),(New-Object System.Text.UTF8Encoding($false)))
$coverage|ConvertTo-Json

