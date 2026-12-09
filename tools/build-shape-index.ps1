# Builds data/shape/*.json: a lookup from a Phoenix street address to its SHAPE PHX address page.
#
# SHAPE PHX (the city's Salesforce permit portal) won't answer requests from other websites, and its
# guest search is switched off, so the app can't look an address up there directly. Its public
# sitemap does list every address page, e.g.
#   https://shapephx.phoenix.gov/s/address/a4i8y000000VHVoAAO/298-w-georgia-ave-active
# This script turns those into small files the app can fetch from its own site.
#
# Output: one file per first two letters of the street name (direction dropped), e.g. data/shape/ge.json:
#   {"w-georgia-ave":{"298":"VHVoAAO", ...}, ...}
# Values drop the common "a4i8y000000" ID prefix; any other ID is stored whole with a leading "!".
#
# Runs on Windows PowerShell 5.1 and PowerShell 7 (GitHub Actions). Usage: ./tools/build-shape-index.ps1

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'data/shape'
$site = 'https://shapephx.phoenix.gov'
$prefix = 'a4i8y000000'

function Get-Text($url) {
  for ($try = 1; $try -le 4; $try++) {
    try { return (Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 180).Content }
    catch { if ($try -eq 4) { throw }; Start-Sleep -Seconds (5 * $try) }
  }
}

$index = Get-Text "$site/s/sitemap.xml"
$maps = [regex]::Matches($index, '<loc>([^<]*sitemap-musw__address__c-\d+\.xml)</loc>') | ForEach-Object { $_.Groups[1].Value }
if (-not $maps) { throw 'No address sitemaps listed in SHAPE PHX sitemap.xml' }
Write-Host "Address sitemaps: $($maps.Count)"

$re = [regex]'/s/address/(a4i[A-Za-z0-9]{15})/([a-z0-9-]+?)-(active|inactive)</loc>'
$addr = [regex]'^(\d+[a-z]?)-(.+)$'
$dirs = @{ 'n' = 1; 's' = 1; 'e' = 1; 'w' = 1 }
# shard -> street -> number -> [id, active]
$shards = @{}
$total = 0
foreach ($m in $maps) {
  $xml = Get-Text $m
  foreach ($x in $re.Matches($xml)) {
    $id = $x.Groups[1].Value; $slug = $x.Groups[2].Value; $active = $x.Groups[3].Value -eq 'active'
    $a = $addr.Match($slug); if (-not $a.Success) { continue }
    $num = $a.Groups[1].Value; $street = $a.Groups[2].Value
    $parts = $street.Split('-'); $name = if ($parts.Count -gt 1 -and $dirs.ContainsKey($parts[0])) { $parts[1] } else { $parts[0] }
    $key = ($name + '__').Substring(0, 2)
    if (-not $shards.ContainsKey($key)) { $shards[$key] = @{} }
    $s = $shards[$key]
    if (-not $s.ContainsKey($street)) { $s[$street] = @{} }
    $prev = $s[$street][$num]
    # Prefer an active address record over an inactive one for the same address.
    if ($null -eq $prev -or ($active -and -not $prev[1])) { $s[$street][$num] = @($id, $active) }
    $total++
  }
  Write-Host "  $m -> $total so far"
}
if ($total -lt 100000) { throw "Only $total addresses found; refusing to overwrite the index" }

if (Test-Path $out) { Remove-Item (Join-Path $out '*.json') -Force } else { New-Item -ItemType Directory -Force $out | Out-Null }
$utf8 = New-Object System.Text.UTF8Encoding($false)
$kept = 0
foreach ($key in ($shards.Keys | Sort-Object)) {
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.Append('{')
  $firstStreet = $true
  foreach ($street in ($shards[$key].Keys | Sort-Object)) {
    if (-not $firstStreet) { [void]$sb.Append(',') }; $firstStreet = $false
    [void]$sb.Append('"').Append($street).Append('":{')
    $firstNum = $true
    foreach ($num in ($shards[$key][$street].Keys | Sort-Object)) {
      $id = $shards[$key][$street][$num][0]
      $v = if ($id.StartsWith($prefix)) { $id.Substring($prefix.Length) } else { '!' + $id }
      if (-not $firstNum) { [void]$sb.Append(',') }; $firstNum = $false
      [void]$sb.Append('"').Append($num).Append('":"').Append($v).Append('"')
      $kept++
    }
    [void]$sb.Append('}')
  }
  [void]$sb.Append('}')
  [IO.File]::WriteAllText((Join-Path $out "$key.json"), $sb.ToString(), $utf8)
}
$meta = '{"built":"' + (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd') + '","addresses":' + $kept + ',"shards":' + $shards.Count + '}'
[IO.File]::WriteAllText((Join-Path $out 'meta.json'), $meta, $utf8)
Write-Host "Wrote $kept addresses in $($shards.Count) files to $out"
