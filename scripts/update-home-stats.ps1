$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$us = Get-Content (Join-Path $root 'sp500-screening-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$cn = Get-Content (Join-Path $root 'csi300-screening-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$ca = Get-Content (Join-Path $root 'tsx-screening-data.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$version=(Get-Content (Join-Path $root 'research/library.json') -Raw -Encoding UTF8|ConvertFrom-Json).meta.version
$cases=Get-Content (Join-Path $root "releases/$version/cases.json") -Raw -Encoding UTF8|ConvertFrom-Json
$cutoff=$cases.meta.cutoff
$indices = @($us,$cn,$ca) | Where-Object { $_.companies.Count -gt 0 }
$total = $us.companies.Count + $cn.companies.Count + $ca.companies.Count
$scored=@(foreach($market in $indices){@($market.companies | Where-Object {$_.historical_case_ids.Count -or $null -ne $_.company_review.overall_score}).Count})
$count=($scored | Measure-Object -Sum).Sum
$history=@(foreach($m in $indices){$m.companies|Where-Object {$_.historical_case_ids.Count}}).Count
$percent=[math]::Round(100*$count/$total,1)
$coverage='<p><strong>'+$count+' of '+$total+' directory entries scored</strong> ('+[math]::Round(100*$count/$total,1)+'%). S&amp;P 500 '+$scored[0]+'/'+$us.companies.Count+', CSI 300 '+$scored[1]+'/'+$cn.companies.Count+' and TSX '+$scored[2]+'/'+$ca.companies.Count+'. Includes '+$history+' entries with links to earlier cases. The company analysis retains its original evidence dates. <a href="aiwashingcases.html">Library v'+$version+'</a> covers separate incidents.</p>'
$method=Join-Path $root 'methodology.html'
$body=Get-Content -Raw -Encoding UTF8 $method
$citation='<p>AI Claim Review. <cite>Case library</cite>, v'+$version+'. Evidence through '+$cutoff+'. Released '+$cases.meta.release+'. <a href="releases/'+$version+'/cases.json">Dataset</a>. Add the case ID, source link and access date for a particular incident.</p>'
$body=[regex]::Replace($body,'(?s)<!-- citation-start -->.*?<!-- citation-end -->','<!-- citation-start -->'+$citation+'<!-- citation-end -->')
if(!$body.Contains('<!-- coverage-start -->')){throw 'Missing methodology statistic markers'}
[IO.File]::WriteAllText($method,[regex]::Replace($body,'(?s)<!-- coverage-start -->.*?<!-- coverage-end -->','<!-- coverage-start -->'+$coverage+'<!-- coverage-end -->'))
$stats = @(@($total,'Company directory entries'),@($count,'Numerically assessed'),@($cases.counts.current,'Contemporary cases'),@($cases.counts.historical,'Historical cases'))
$cards = foreach ($stat in $stats) { '<div class="stat"><strong>'+$stat[0].ToString("N0",[Globalization.CultureInfo]::InvariantCulture)+'</strong><span>'+$stat[1]+'</span></div>' }
$content = '<!-- research-stats-start --><section class="stats-strip" aria-label="Research collection size">'+($cards -join '')+'</section><details class="stats-note"><summary>'+$percent+'% assessed across '+$indices.Count+' markets &nbsp; &#183; &nbsp; '+$cases.counts.unresolved+' unresolved cases &nbsp; &#183; &nbsp; Library v'+$version+' through '+$cutoff+'</summary><p>'+$count+' entries have a numerical assessment. '+$history+' entries link to earlier cases. Coverage is not a measure of how common AI washing is. Case counts refer to incidents and exclude unresolved allegations from both dated collections.</p><p>Roster dates &nbsp; S&amp;P 500 &#183; '+$us.as_of+' / CSI 300 &#183; '+$cn.as_of+' / TSX &#183; '+$ca.as_of+'. <a href="methodology.html#about">Scope and limitations</a></p></details><!-- research-stats-end -->'
$path=Join-Path $root 'index.html'
$html=Get-Content $path -Raw -Encoding UTF8
if (-not $html.Contains('<!-- research-stats-start -->')) {throw 'Missing homepage statistic markers'}
$html=[regex]::Replace($html,'(?s)<!-- research-stats-start -->.*?<!-- research-stats-end -->',$content)
[IO.File]::WriteAllText($path,$html,(New-Object Text.UTF8Encoding $false))
Write-Output "Homepage counts rebuilt from saved data: $total companies, $($cases.cases.Count) cases, $($indices.Count) indices."
