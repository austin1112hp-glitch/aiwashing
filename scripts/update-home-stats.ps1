$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$us = Get-Content (Join-Path $root 'sp500-screening-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$cn = Get-Content (Join-Path $root 'csi300-screening-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$ca = Get-Content (Join-Path $root 'tsx-screening-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$cases = Get-Content (Join-Path $root 'aiwashing-cases.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$indices = @($us,$cn,$ca) | Where-Object { $_.companies.Count -gt 0 }
$total = $us.companies.Count + $cn.companies.Count + $ca.companies.Count
$scored=@(foreach($market in $indices){@($market.companies | Where-Object {$_.historical_case_ids.Count -or $null -ne $_.company_review.overall_score}).Count})
$count=($scored | Measure-Object -Sum).Sum
$coverage='<p><strong>'+$count+' of '+$total+' directory entries scored</strong> ('+[math]::Round(100*$count/$total,1)+'%). S&amp;P 500 '+$scored[0]+'/'+$us.companies.Count+', CSI 300 '+$scored[1]+'/'+$cn.companies.Count+' and TSX '+$scored[2]+'/'+$ca.companies.Count+'. Includes linked historical scores. The '+$cases.cases.Count+' training cases are a separate collection.</p>'
$method=Join-Path $root 'methodology.html'
$body=Get-Content -Raw -Encoding UTF8 $method
if(!$body.Contains('<!-- coverage-start -->')){throw 'Missing methodology statistic markers'}
[IO.File]::WriteAllText($method,[regex]::Replace($body,'(?s)<!-- coverage-start -->.*?<!-- coverage-end -->','<!-- coverage-start -->'+$coverage+'<!-- coverage-end -->'))
$stats = @(@($total,'Company directory entries'),@($cases.cases.Count,'Historical case records'),@($indices.Count,'Market universes'))
$cards = foreach ($stat in $stats) { '<div class="stat"><strong data-count="'+$stat[0]+'">'+$stat[0]+'</strong><span>'+$stat[1]+'</span></div>' }
$content = '<!-- research-stats-start --><section class="stats-strip" aria-label="Research collection size">'+($cards -join '')+'</section><p class="stats-note">'+$count+' entries have a numerical assessment including linked history. Saved snapshots  S&amp;P 500 &#183; '+$us.as_of+' / CSI 300 &#183; '+$cn.as_of+' / TSX &#183; '+$ca.as_of+'. TSX is an exchange universe, not an index. Directory coverage is not completed evidence review. <a href="methodology.html">Scope and limitations</a></p><!-- research-stats-end -->'
$path=Join-Path $root 'index.html'
$html=Get-Content $path -Raw -Encoding UTF8
if (-not $html.Contains('<!-- research-stats-start -->')) {throw 'Missing homepage statistic markers'}
$html=[regex]::Replace($html,'(?s)<!-- research-stats-start -->.*?<!-- research-stats-end -->',$content)
[IO.File]::WriteAllText($path,$html,(New-Object Text.UTF8Encoding $false))
Write-Output "Homepage counts rebuilt from saved data: $total companies, $($cases.cases.Count) cases, $($indices.Count) indices."
