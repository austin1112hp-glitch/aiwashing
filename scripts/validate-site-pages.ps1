$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$pages=@('index.html','aiwashingdetector.html','aiwashinginfo.html','aiwashingcases.html','methodology.html','aiwashingreview.html')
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
$screen=Get-Content (Join-Path $root 'aiwashingdetector.html') -Raw
foreach($dependency in @('research-visuals.js','company-logos.js','screening-directory.js')){if($screen.IndexOf($dependency) -gt $screen.IndexOf('aiwashing-company.js')){$errors.Add("Screening dependency order: $dependency")}}
$library=Get-Content (Join-Path $root 'aiwashingcases.html') -Raw
if(([regex]::Matches($library,'class="case-record"')).Count -ne 100){$errors.Add('Expected 100 historical case records')}
if(([regex]::Matches($library,'<!-- training-start:')).Count -ne 100){$errors.Add('Expected 100 retained training notes')}
foreach($file in Get-ChildItem (Join-Path $root 'assets/logos') -Filter '*.svg'){
 $svg=Get-Content $file.FullName -Raw
 if($svg -match '<script|onload=|onclick=|<foreignObject'){$errors.Add("Unsafe SVG: $($file.Name)")}
}
if($errors.Count){$errors | Write-Output;throw "$($errors.Count) site check failures"}
Write-Output "Passed: 6 main pages, $checked local links/assets, unique IDs, navigation, script dependencies, 100 cases and 100 training notes."
