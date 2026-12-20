function Test-ReviewPoints($n,$max) {
 return (($n -is [int] -or $n -is [long] -or $n -is [double]) -and $n -ge 0 -and $n -le $max -and [Math]::Floor([double]$n) -eq $n)
}
function Test-ClaimScore($c) {
 if(!(Test-ReviewPoints $c.score 100)){return $false}
 if($null -ne $c.incident_id -and ($c.incident_id -isnot [string] -or !$c.incident_id.Trim() -or $c.independence_basis -isnot [string] -or !$c.independence_basis.Trim())){return $false}
 if($null -eq $c.deductions){return ($c.rubric_version -ne 2 -and $c.score % 20 -eq 0)}
 if($c.deductions.Count -ne 4 -or !$c.factor_basis){return $false}
 $n=100
 for($i=0;$i -lt 4;$i++){
  if(!(Test-ReviewPoints $c.deductions[$i] @(50,20,15,15)[$i])){return $false}
  $n-=$c.deductions[$i]
 }
 return ($n -eq $c.score -and ($n -eq 100 -or $c.deductions[0] -gt 0))
}
function Get-ReviewScore($claims) {
 $groups=New-Object 'System.Collections.Generic.Dictionary[string,int]'
 foreach($claim in $claims){
  if($null -eq $claim.score){continue}
  $key=([string]$claim.incident_id).Trim()
  if(!$key){$key='unseparated'}
  if(!$groups.ContainsKey($key) -or $claim.score -lt $groups[$key]){$groups[$key]=$claim.score}
 }
 $ordered=@($groups.Values|Sort-Object)
 if(!$ordered.Count){return $null}
 $extra=0
 for($i=1;$i -lt $ordered.Count;$i++){$extra+=[Math]::Ceiling((100-$ordered[$i])/4)}
 return [Math]::Max(0.0,($ordered[0]-[Math]::Min(20.0,[double]$extra)))
}
