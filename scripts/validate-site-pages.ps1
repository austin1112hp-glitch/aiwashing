$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$pages=@('index.html','aiwashingdetector.html','aiwashinginfo.html','aiwashingcases.html','methodology.html','policy.html','aiwashingreview.html','claims.html','findings.html','validation.html','practice.html')
$errors=New-Object 'System.Collections.Generic.List[string]'
$checked=0
foreach($page in $pages){
 $html=Get-Content (Join-Path $root $page) -Raw -Encoding UTF8
 $header=[regex]::Match($html,'(?s)<header.*?</header>').Value
 if(([regex]::Matches($header,'aria-current="page"')).Count -ne 1){$errors.Add("$page must have one active navigation item")}
 if(-not $html.Contains('research-design.css')){$errors.Add("$page missing design system")}
 if(-not $html.Contains('class="skip"')){$errors.Add("$page missing skip link")}
 $ids=@{}
 foreach($match in [regex]::Matches($html,'\bid="([^"]+)"')){ $id=$match.Groups[1].Value; if($ids.ContainsKey($id)){$errors.Add("$page duplicate id: $id")};$ids[$id]=$true }
 foreach($match in [regex]::Matches($html,'(?:href|src)="([^"]+)"')){
  $url=[Net.WebUtility]::HtmlDecode($match.Groups[1].Value)
  if($url -match '^(https?:|data:|mailto:|javascript:)' -or $url.StartsWith('#')){continue}
  $local=($url -split '[?#]')[0]
  if($local -and -not (Test-Path -LiteralPath (Join-Path $root $local))){$errors.Add("$page missing target: $url")}
  $checked++
 }
}
. (Join-Path $PSScriptRoot 'score-rules.ps1')
$pass=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'coverage-2026-12-20.json')|ConvertFrom-Json
$decisions=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'concern-reassessments.json')|ConvertFrom-Json
$pass.updates+=@((Get-Content -Raw -Encoding UTF8 (Join-Path $root 'coverage-platform.json')|ConvertFrom-Json).updates)
$expected=@{}
foreach($row in $pass.updates){$expected.Add($row.id,$row.item)}
foreach($key in $decisions.records.psobject.Properties.Name){
 if($key -notlike 'AW*'){$expected.Add($key,$decisions.records.$key)}
}
$rosters=@{}
$scored=0
foreach($market in 'sp500','csi300','tsx'){
 $marketData=Get-Content -Raw -Encoding UTF8 (Join-Path $root "$market-screening-data.json")|ConvertFrom-Json
 foreach($company in $marketData.companies){
  foreach($item in $company.company_review.claims){
   if($null -ne $item.score -and $item.score -lt 100 -and $item.rubric_version -ne 2){$errors.Add("Legacy concern $($company.id)")}
   if($item.rubric_version -ne 2){continue}
   $decision=$expected[$company.id]
   if(!$decision -or $decision.claim -cne $item.claim -or $decision.evidence -cne $item.evidence -or $decision.score -ne $item.score -or ($decision.deductions -join ',') -ne ($item.deductions -join ',') -or ($decision.factor_notes -join ' ') -cne ($item.factor_notes -join ' ')){$errors.Add("Unexpected review $($company.id)")}
   if($null -ne $item.score -and (!(Test-ClaimScore $item) -or $item.factor_notes.Count -ne 4 -or @($item.factor_notes|Where-Object {![string]::IsNullOrWhiteSpace($_)}).Count -ne 4)){$errors.Add("Incomplete factors $($company.id)")}
   $expected.Remove($company.id)
  }
  $symbol=$company.symbols[0]
  if($market -eq 'tsx'){$symbol=$symbol.Replace('.','-')+'.TO'}
  if($market -eq 'sp500'){$symbol=$symbol.Replace('.','-')}
  $rosters[$company.id]=$symbol
  if($company.historical_case_ids.Count -or $null -ne $company.company_review.overall_score){$scored++}
 }
}
$markers=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'company-marks.js')
$logos=($markers -replace '^globalThis\.CompanyMarks=','' -replace ';\s*$','')|ConvertFrom-Json
if($expected.Count){$errors.Add("Missing reviews: $($expected.Keys -join ', ')")}
$source=Import-Csv (Join-Path $root 'assets/logos/checked.csv')
foreach($mark in $source){
 if($rosters[$mark.id] -ne $mark.symbol -or ([string]$logos.($mark.id)).TrimStart('!') -ne $mark.symbol -or $mark.hash -notmatch '^[A-F0-9]{64}$'){$errors.Add("Logo symbol or provenance mismatch for $($mark.id)")}
}
if(@($source.hash|Sort-Object -Unique).Count -ne $source.Count -or @($logos.psobject.Properties).Count -ne $source.Count){$errors.Add('Duplicate or unlisted mark')}
$method=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'methodology.html')
$homePage=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'index.html')
if(!$method.Contains("$scored of $($rosters.Count) directory entries scored") -or !$homePage.Contains("$scored entries have a numerical assessment")){$errors.Add('Refresh counts with update-home-stats.ps1')}
$screen=Get-Content (Join-Path $root 'aiwashingdetector.html') -Raw
foreach($dependency in @('research-visuals.js','company-logos.js','screening-directory.js')){if($screen.IndexOf($dependency) -gt $screen.IndexOf('aiwashing-company.js')){$errors.Add("Screening dependency order: $dependency")}}
& (Join-Path $PSScriptRoot 'publish-library.ps1') -Check
$library=Get-Content (Join-Path $root 'library-v1.html') -Raw
if(([regex]::Matches($library,'class="case-record"')).Count -ne 100){$errors.Add('Expected 100 historical case records')}
if(([regex]::Matches($library,'class="case-factors"')).Count -ne 100){$errors.Add('Expected 100 factor decisions')}
if(([regex]::Matches($library,'class="case-proposal"')).Count -ne 100){$errors.Add('Expected 100 case prevention proposals')}
if(([regex]::Matches($library,'<!-- training-start:')).Count -ne 100){$errors.Add('Expected 100 retained training notes')}
foreach($file in Get-ChildItem (Join-Path $root 'assets/logos') -Filter '*.svg'){
 $svg=Get-Content $file.FullName -Raw
 if($svg -match '<script|onload=|onclick=|<foreignObject'){$errors.Add("Unsafe SVG: $($file.Name)")}
}
if($errors.Count){$errors | Write-Output;throw "$($errors.Count) site check failures"}
Write-Output "Passed $($pages.Count) main pages, $checked local links and assets, unique IDs, navigation, script dependencies, 100 archived cases, notes and proposals. $($source.Count) remote logo mappings. $scored scores."
