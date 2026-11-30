$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$directory=Get-Content (Join-Path $root 'research-cache/tsx-directory.json') -Raw -Encoding UTF8|ConvertFrom-Json
$rows=@((Get-Content (Join-Path $root 'research-cache/tsx-workbook-rows.json') -Raw -Encoding UTF8|ConvertFrom-Json)|Where-Object {$_.B -eq 'TSX'})
$names=@{};$tickers=@{};foreach($r in $rows){$names[$r.C]=$r;$tickers[$r.D]=$r}
$excluded=@();$companies=@()
foreach($c in $directory.results){
 $r=$names[$c.name];$basis='Exact issuer name in October workbook'
 if(!$r){$r=$tickers[$c.symbol];$basis='Exact root ticker in October workbook'}
 if(!$r){$r=$tickers[($c.symbol -replace '\.(UN|U|F|A|B)$','')];$basis='Share-class/unit suffix removed to match October root ticker'}
 $reason=$null
 if($r.G -in @('ETP','Closed-End Funds','CDR')){$reason='TMX issuer classification: '+$r.G}
 elseif($c.name -match '\bETF\b|\bETFTM\b|\bCDR\b'){$reason='Explicit ETF/CDR product name in current directory'}
 elseif(!$r -and $c.name -match '\bFund$'){$reason='New unmatched investment fund explicitly named as a Fund in current directory'}
 if($reason){$excluded+= [ordered]@{company=$c.name;symbol=$c.symbol;reason=$reason};continue}
 $companies+=[pscustomobject][ordered]@{id=('TSX'+$(if($r.A){$r.A}else{'-'+$c.symbol}));kind='tsx';company=$c.name;symbols=@($c.instruments.symbol);aliases=@($c.symbol,('TSX:'+ $c.symbol),($c.symbol+'.TO'));sector=$(if($r.G){$r.G}else{'Not classified'});industry=$(if($r.H){$r.H}elseif($r.G){$r.G}else{'Not classified'});headquarters=$(if($r.J){$r.J}else{'Not established'});classification_basis=$(if($r){$basis}else{'New or unmatched issuer; retained pending classification review'});exchange='Toronto Stock Exchange'}
}
$duplicates=@($companies|Group-Object id|Where-Object {$_.Count -gt 1})
foreach($group in $duplicates){foreach($member in $group.Group){$member.id+='-'+$member.aliases[0];$member.classification_basis+='; issuer ID disambiguated by current directory root symbol; distinct directory entities retained'}}
if(@($companies.id|Sort-Object -Unique).Count -ne $companies.Count){throw 'Duplicate issuer identifiers'}
$date=[datetimeoffset]::FromUnixTimeSeconds($directory.last_updated).ToString('yyyy-MM-dd')
$roster=[ordered]@{schema='tsx-roster/1';as_of=$date;retrieved_on='2026-11-28';source=[ordered]@{title='TMX currently listed TSX issuer directory';url='https://www.tsx.com/json/company-directory/search/tsx/*'};classification_source=[ordered]@{title='TMX TSX issuer list, October 2026';url='https://www.tsx.com/en/resource/571';as_of='2026-10-31'};source_sha256=(Get-FileHash (Join-Path $root 'research-cache/tsx-directory.json')).Hash;directory_entries=$directory.results.Count;scope='TSX issuer entries excluding TMX-classified ETPs, closed-end funds and CDRs, and explicit ETF/CDR names or new unmatched names ending in Fund. TSX Venture is outside scope. Operating trusts, REITs and investment companies remain included unless TMX classifies them as a fund product. Multiple instruments are grouped as supplied by TMX. Classification metadata is a dated cross-check; new unmatched issuers are retained.';companies=$companies;excluded_products=$excluded}
$utf8=New-Object Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $root 'tsx-roster.json'),($roster|ConvertTo-Json -Depth 12),$utf8)
[ordered]@{companies=$companies.Count;excluded=$excluded.Count;unclassified=@($companies|Where-Object {$_.sector -eq 'Not classified'}).Count;date=$date}|ConvertTo-Json
$companies|Where-Object {$_.sector -eq 'Not classified'}|Select-Object id,company,symbols|ConvertTo-Json -Depth 5
