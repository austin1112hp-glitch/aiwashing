$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$pages = @('index.html','aiwashingdetector.html','aiwashinginfo.html','aiwashingcases.html','methodology.html','policy.html','aiwashingreview.html','claims.html','findings.html','validation.html','practice.html')
$labels = @('Home','Companies','Learn','Cases','Method','Policy','Advanced review','Check a claim','Findings','Validation','Practice')
foreach ($page in $pages) {
 $path = Join-Path $root $page
 $html = Get-Content -LiteralPath $path -Raw -Encoding UTF8
 $nav = foreach ($i in 1,7,2,3,8,5,4) { $current = if ($pages[$i] -eq $page -or ($page -eq 'validation.html' -and $i -eq 8) -or ($page -eq 'practice.html' -and $i -eq 2) -or ($page -eq 'aiwashingreview.html' -and $i -eq 7)) {' aria-current="page"'} else {''}; '<a href="'+$pages[$i]+'"'+$current+'>'+$labels[$i]+'</a>' }
 $header = '<header class="app-header"><div class="shell"><a class="brand" href="index.html"><svg width="33" height="36" viewBox="0 0 33 36" aria-hidden="true"><path d="M3 2h25v31H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 9h15M8 14h12M8 19h7" stroke="currentColor" stroke-width="2"/><path d="M11 24l6 4L31 12" fill="none" stroke="#08756c" stroke-width="4"/></svg><span>AI Claim Review</span></a><nav class="app-nav" aria-label="Main navigation">'+($nav -join '')+'</nav></div></header>'
 if($page -eq 'index.html'){$header=$header.Replace('class="brand"','class="brand" aria-current="page"')}
 $html = [regex]::Replace($html,'(?s)<header\b[^>]*>.*?</header>',$header)
 $footer = '<footer class="app-footer"><div class="shell footer-row"><div><strong>AI Claim Review</strong><p>Scores describe reviewed evidence. They cannot establish liability. Logos identify the companies discussed.</p></div><div class="footer-links"><a href="validation.html">Validation</a><a href="practice.html">Practice</a><a href="aiwashingreview.html">Advanced review</a><a href="assets/logos/README.md">Logo credits</a></div></div></footer>'
 $html = [regex]::Replace($html,'(?s)<footer\b[^>]*>.*?</footer>',$footer)
 if (-not $html.Contains('research-design.css')) {$html=$html.Replace('</head>','<link rel="stylesheet" href="research-design.css"><script defer src="company-logos.js"></script><script defer src="site-interactions.js"></script></head>')}
 $html=$html.Replace('<link rel="stylesheet" href="editorial.css">','').Replace('<script defer src="stories.js"></script>','')
 if($page -in 'methodology.html','findings.html' -and !$html.Contains('src="research-visuals.js"')){$html=$html.Replace('</title>','</title><script defer src="research-visuals.js"></script>')}
 if ($page -eq 'aiwashingcases.html') {
  # Keep the library standalone without a second download of the full research collection.
  $profiles=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'aiwashing-company-data.js')
  $marker='globalThis.AICompanyData = '
  $offset=$profiles.IndexOf($marker)
  if($offset -lt 0){throw 'Missing historical data assignment'}
  $history=$profiles.Substring($offset+$marker.Length).Trim().TrimEnd(';') | ConvertFrom-Json
  $topics=[ordered]@{}
  $features=[ordered]@{}
  foreach($case in $history.companies){
   $topics[$case.id]=@($case.screening.reassessment.types)
   if($case.id -in 'AW004','AW011','AW026'){
    $features[$case.id]=[ordered]@{claim=$case.ai_claim;outcome=$case.chart.documented_outcome;limits=$case.limitations;source=$case.sources[0].url}
   }
  }
  if($features.Count -ne 3 -or $topics.Count -ne ([regex]::Matches($html,'class="case-record"')).Count){throw 'Case index out of sync'}
  $data=([ordered]@{topics=$topics;features=$features}|ConvertTo-Json -Depth 5 -Compress).Replace('<','\u003c')
  $html=[regex]::Replace($html,'<script type="application/json" id="case-index">.*?</script>','')
  $html=$html.Replace('<script defer src="aiwashing-company-data.js"></script>','')
  if(!$html.Contains('src="screening-directory.js"')){$html=$html.Replace('</head>','<script defer src="screening-directory.js"></script></head>')}
  $html=$html.Replace('</head>','<script type="application/json" id="case-index">'+$data+'</script></head>')
 }
 $html = $html.Replace('<script defer src="company-logos.js"></script>','')
 $html = $html.Replace('</head>','<script defer src="company-logos.js"></script></head>')
 if ($page -eq 'aiwashingdetector.html') {
  $html=$html.Replace('<script defer src="company-logos.js"></script>','')
  if (-not $html.Contains('research-visuals.js')) {$html=$html.Replace('<script defer src="aiwashing-company.js">','<script defer src="research-visuals.js"></script><script defer src="aiwashing-company.js">')}
  $html=$html.Replace('<script defer src="aiwashing-company.js">','<script defer src="company-logos.js"></script><script defer src="aiwashing-company.js">')
  $html=$html.Replace('<h1>Screen a company</h1>','<h1>Company explorer</h1>')
  $html=[regex]::Replace($html,'<div class="empty-icon" aria-hidden="true">.*?</div>','')
  $html=$html.Replace('<h2>Your assessment starts here</h2>','<div class="empty-icon" aria-hidden="true">&#8981;</div><h2>Your assessment starts here</h2>')
 }
 $html=$html.Replace('<script defer src="company-marks.js"></script>','')
 $html=$html.Replace('<script defer src="company-logos.js">','<script defer src="company-marks.js"></script><script defer src="company-logos.js">')
 # Run the shared enhancement only after its identity helper has loaded.
 $html=$html.Replace('<script defer src="site-interactions.js"></script>','')
 $html=$html.Replace('</head>','<script defer src="site-interactions.js"></script></head>')
 if ($page -eq 'aiwashingcases.html' -and -not $html.Contains('class="page-intro"')) {
  $html=$html.Replace('<main id="main" class="wrap">','<main id="main" class="wrap"><div class="page-intro"><h1>Historical case library</h1><p>Browse 100 selected records, from disputed accounts to regulatory findings.</p></div>')
  $html=$html.Replace('</main>','<p class="meta">100 selected historical cases, 2009&#8211;2026. Training analysis expanded November 24, 2026. Original source and review dates remain attached to each record. Content works offline; external sources require internet access.</p></main>')
 }
 if ($page -eq 'aiwashingreview.html' -and -not $html.Contains('class="page-intro"')) {
  $html=$html.Replace('<main id="main" class="wrap">','<main id="main" class="wrap"><div class="page-intro"><h1>Advanced evidence review</h1><p>Build an evidence record for a specific claim, including the company&#8217;s response.</p></div>')
  $html=$html.Replace('</main>','<p class="meta">Rules v1.0.0 &#183; Built October 31, 2026 &#183; Case snapshot October 24, 2026. Exported reports are editable research records, not tamper-proof audit logs.</p></main>')
 }
 $html=$html.Replace('</head>','<link rel="stylesheet" href="editorial.css"></head>')
 if($page -in 'index.html','aiwashinginfo.html','aiwashingcases.html','methodology.html','policy.html'){
  $html=$html.Replace('</head>','<script defer src="stories.js"></script></head>')
 }
 [IO.File]::WriteAllText($path,$html,(New-Object Text.UTF8Encoding $false))
}
