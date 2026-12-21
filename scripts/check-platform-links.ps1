# Check new evidence citations and policy links without sending user-submitted text.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Net.Http
$root=Split-Path -Parent $PSScriptRoot
$reviews=Get-Content -Raw -Encoding utf8 (Join-Path $root 'coverage-platform.json')|ConvertFrom-Json
$pilot=((Get-Content -Raw -Encoding utf8 (Join-Path $root 'evaluation-data.js')).Replace('globalThis.EvaluationData = ','').Trim().TrimEnd(';')|ConvertFrom-Json)
$policy=Get-Content -Raw -Encoding utf8 (Join-Path $root 'policy.html')
$links=@($reviews.updates.sources.url)+@($pilot.records.url)+@($pilot.records.evidence.url)+@([regex]::Matches($policy,'href="(https://[^"]+)"')|ForEach-Object{[Net.WebUtility]::HtmlDecode($_.Groups[1].Value)})
$http=New-Object Net.Http.HttpClient
$http.Timeout=[TimeSpan]::FromSeconds(12)
$http.DefaultRequestHeaders.UserAgent.ParseAdd('AIClaimReview-CitationCheck/1.0')
$links=@($links|Where-Object{$_ -like 'https://*'}|Sort-Object -Unique)
$result=for($i=0;$i -lt $links.Count;$i+=4){
 $jobs=foreach($url in $links[$i..([math]::Min($i+3,$links.Count-1))]){
 [pscustomobject]@{url=$url;task=$http.GetAsync($url,[Net.Http.HttpCompletionOption]::ResponseHeadersRead)}
 }
 foreach($job in $jobs){
 try{$r=$job.task.GetAwaiter().GetResult();$status=[int]$r.StatusCode;$r.Dispose()}catch{$status=0}
 [pscustomobject]@{url=$job.url;status=$status;checked=(Get-Date -Format 'yyyy-MM-dd')}
 }
}
$http.Dispose()
$result|Export-Csv -Encoding UTF8 -NoTypeInformation (Join-Path $root 'platform-link-check.csv')
$result|Group-Object status|Select-Object Count,Name
