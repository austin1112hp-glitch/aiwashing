$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$pages = @('index.html','aiwashingdetector.html','aiwashinginfo.html','aiwashingcases.html','methodology.html','policy.html','aiwashingreview.html','claims.html','findings.html','validation.html','practice.html')
$labels = @('Home','Companies','Learn','Cases','Method','Policy','Advanced review','Check a claim','Findings','Validation','Practice')
foreach ($page in $pages) {
 $path = Join-Path $root $page
 $html = Get-Content -LiteralPath $path -Raw -Encoding UTF8
 $nav = foreach ($i in 1,7,2,3,8,5,4) { $current = if ($pages[$i] -eq $page -or ($page -eq 'validation.html' -and $i -eq 8) -or ($page -eq 'practice.html' -and $i -eq 2) -or ($page -eq 'aiwashingreview.html' -and $i -eq 7)) {' aria-current="page"'} else {''}; '<a href="'+$pages[$i]+'"'+$current+'>'+$labels[$i]+'</a>' }
 $header = '<header class="app-header"><div class="shell"><a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">ai/</span><span>AI Claim Review<small>Evidence &amp; accountability</small></span></a><nav class="app-nav" aria-label="Main navigation">'+($nav -join '')+'</nav></div></header>'
 if($page -eq 'index.html'){$header=$header.Replace('class="brand"','class="brand" aria-current="page"')}
 $html = [regex]::Replace($html,'(?s)<header\b[^>]*>.*?</header>',$header)
 $footer = '<footer class="app-footer"><div class="shell footer-row"><div><strong>AI Claim Review</strong><p>An academic research tool. Scores summarize reviewed evidence, not legal liability or the probability of fraud. Logos identify companies and do not imply endorsement or wrongdoing.</p></div><div class="footer-links"><a href="validation.html">Validation</a><a href="practice.html">Practice</a><a href="aiwashingreview.html">Advanced review</a><a href="assets/logos/README.md">Logo credits</a></div></div></footer>'
 $html = [regex]::Replace($html,'(?s)<footer\b[^>]*>.*?</footer>',$footer)
 if (-not $html.Contains('research-design.css')) {$html=$html.Replace('</head>','<link rel="stylesheet" href="research-design.css"><script defer src="company-logos.js"></script><script defer src="site-interactions.js"></script></head>')}
 $html = $html.Replace('<script defer src="company-logos.js"></script>','')
 $html = $html.Replace('</head>','<script defer src="company-logos.js"></script></head>')
 if ($page -eq 'aiwashingdetector.html') {
  $html=$html.Replace('<script defer src="company-logos.js"></script>','')
  if (-not $html.Contains('research-visuals.js')) {$html=$html.Replace('<script defer src="aiwashing-company.js">','<script defer src="research-visuals.js"></script><script defer src="aiwashing-company.js">')}
  $html=$html.Replace('<script defer src="aiwashing-company.js">','<script defer src="company-logos.js"></script><script defer src="aiwashing-company.js">')
  $html=$html.Replace('<h1>Screen a company</h1>','<p class="eyebrow">Company intelligence / saved research</p><h1>Explore the evidence.</h1>')
  $html=[regex]::Replace($html,'<div class="empty-icon" aria-hidden="true">.*?</div>','')
  $html=$html.Replace('<h2>Your assessment starts here</h2>','<div class="empty-icon" aria-hidden="true">&#8981;</div><h2>Your assessment starts here</h2>')
 }
 $html=$html.Replace('<script defer src="company-marks.js"></script>','')
 $html=$html.Replace('<script defer src="company-logos.js">','<script defer src="company-marks.js"></script><script defer src="company-logos.js">')
 # Run the shared enhancement only after its identity helper has loaded.
 $html=$html.Replace('<script defer src="site-interactions.js"></script>','')
 $html=$html.Replace('</head>','<script defer src="site-interactions.js"></script></head>')
 if ($page -eq 'aiwashingcases.html' -and -not $html.Contains('class="page-intro"')) {
  $html=$html.Replace('<main id="main" class="wrap">','<main id="main" class="wrap"><div class="page-intro"><p class="eyebrow">Historical evidence / policy training</p><h1>Claims meet evidence.</h1><p>100 historical cases. Examine the claim, the evidence, the limits of the conclusion and the questions a reviewer should ask next.</p></div>')
  $html=$html.Replace('</main>','<p class="meta">100 selected historical cases, 2009&#8211;2026. Training analysis expanded November 24, 2026. Original source and review dates remain attached to each record. Content works offline; external sources require internet access.</p></main>')
 }
 if ($page -eq 'aiwashingreview.html' -and -not $html.Contains('class="page-intro"')) {
  $html=$html.Replace('<main id="main" class="wrap">','<main id="main" class="wrap"><div class="page-intro"><p class="eyebrow">A workspace for human judgment</p><h1>Advanced evidence review</h1><p>Work backward from a company promise to the evidence needed to substantiate it. Document contradictions and preserve the company response.</p></div>')
  $html=$html.Replace('</main>','<p class="meta">Rules v1.0.0 &#183; Built October 31, 2026 &#183; Case snapshot October 24, 2026. Exported reports are editable research records, not tamper-proof audit logs.</p></main>')
 }
 [IO.File]::WriteAllText($path,$html,(New-Object Text.UTF8Encoding $false))
}
