param([Parameter(Mandatory=$true)][string]$Path,[switch]$Preview)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot 'library-rules.ps1')

# Provider adapter. All later processing is independent of transport.
function Read-LocalEvidence($file) {
 $batch=Get-Content -Raw -LiteralPath $file -Encoding UTF8|ConvertFrom-Json
 if($batch.schema -cne 'evidence-1' -or !$batch.rows.Count){throw 'Expected a nonempty evidence-1 envelope'}
 $batch.rows
}
function Get-CanonicalEvidenceUrl([string]$url){
 if($url -notmatch '^https://[a-z0-9.-]+(/|$)' -or $url -match '(?i)[?&](api_?key|token|password|signature|authorization)='){throw 'Invalid or private evidence URL'}
 $uri=[uri]$url
 if(!$uri.IsAbsoluteUri -or $uri.UserInfo -or !$uri.Host){throw 'Expected an HTTPS publisher URL'}
 $params=@($uri.Query.TrimStart('?').Split('&')|Where-Object {$_ -and $_ -notmatch '^(utm_[^=]*|gclid|fbclid|trk)='}|Sort-Object)
 $url=$uri.GetLeftPart([UriPartial]::Path)
 if($params.Count){$url+='?'+($params -join '&')}
 return $url
}
function Get-EvidenceKey($value){return ($value.Normalize().ToLowerInvariant() -replace '\s+',' ').Trim()}
function ConvertTo-Candidates($rows,$library){
 $ids=@{}; $urls=@{}; $excerpts=@{}; $origins=@{}
 foreach($s in $library.sources){$urls[(Get-CanonicalEvidenceUrl $s.url)]=$s.id}
 foreach($r in $rows){
  Assert-ResearchFields $r 'id company provider url publisher title claim excerpt mechanism language translation origin'
  if($r.id -notmatch '^EV-[a-z0-9-]+$' -or $ids.ContainsKey($r.id) -or $r.tier -notin 1,2,3){throw "Invalid or duplicate provider key $($r.id)"}
  $ids.Add($r.id,1)
  Assert-ResearchDate $r.retrieved (Get-Date -Format yyyy-MM-dd) $true
  if($null -ne $r.publication){Assert-ResearchDate $r.publication $r.retrieved}
  if($r.related -and $r.related -notin $library.cases.id){throw "Unresolved relationship $($r.id)"}
  $key=Get-CanonicalEvidenceUrl $r.url
  $text=Get-EvidenceKey $r.excerpt
  $match=$null; $basis=$null
  if($urls.ContainsKey($key)){$match=$urls[$key];$basis='URL'}
  elseif($origins.ContainsKey($r.origin)){$match=$origins[$r.origin];$basis='origin'}
  elseif($excerpts.ContainsKey($text)){$match=$excerpts[$text];$basis='same passage'}
  if(!$urls.ContainsKey($key)){$urls.Add($key,$r.id)}
  if(!$origins.ContainsKey($r.origin)){$origins.Add($r.origin,$r.id)}
  if(!$excerpts.ContainsKey($text)){$excerpts.Add($text,$r.id)}
  # Allowlist the queue schema. Ignore any incoming approval, score or label.
  [pscustomobject][ordered]@{id=$r.id;company=$r.company;provider=$r.provider;title=$r.title;publisher=$r.publisher;url=$r.url;canonical=$key;publication=$r.publication;retrieved=$r.retrieved;language=$r.language;translation=$r.translation;claim=$r.claim;excerpt=$r.excerpt;tier=$r.tier;mechanism=$r.mechanism;origin=$r.origin;related=$r.related;possibleDuplicate=$match;basis=$basis;synthetic=[bool]$r.synthetic;status='needs-review'}
 }
}
$library=Get-Content -Raw -Encoding UTF8 (Join-Path $root 'research/library.json')|ConvertFrom-Json
$rows=@(Read-LocalEvidence $Path)
$queue=@(ConvertTo-Candidates $rows $library)
if($Preview){return $queue}
$dir=Join-Path $root 'research-cache/queue'
[void][IO.Directory]::CreateDirectory($dir)
$file=Join-Path $dir ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash+'.json')
if(!(Test-Path -LiteralPath $file)){
 $payload=ConvertTo-Json -InputObject $queue -Depth 6
 [IO.File]::WriteAllText($file,$payload,(New-Object Text.UTF8Encoding $false))
}
Write-Output "Review queue only: $file"
