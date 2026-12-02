# CC-009 proto-ref yeniden render (PowerShell 7). Yeni medya üretmez; ücretli servis çağırmaz.
#   pwsh -File productions/cost-culture/cc-rolex-waitlist-001/proto-ref/render.ps1
#   pwsh -File ...render.ps1 -Props D:\...\my-assets.json      # assets.json yerine başka görsel seti
#   pwsh -File ...render.ps1 -Stills 0,40,130,240             # yalnız PNG kareler (qc/stills)
param(
  [string]$Props = "",
  [string]$Stills = "",
  [switch]$MasterOnly
)
$ErrorActionPreference = 'Stop'
$repo  = (Resolve-Path "$PSScriptRoot\..\..\..\..").Path
$media = 'D:\creator-studio\productions\cost-culture\cc-rolex-waitlist-001\proto-ref'
$rem   = Join-Path $repo 'remotion'
$entry = 'src/productions/cc-rolex-waitlist-001/proto-ref/index.ts'
$comp  = 'CC009RefOpen'

# Geçici public dizini: yazı tipleri + bu prototipin assets/ ve audio/ klasörleri (repoya medya kopyalanmaz).
$pub = Join-Path ([IO.Path]::GetTempPath()) ("cc-proto-ref-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Force $pub | Out-Null
Copy-Item -Recurse (Join-Path $rem 'public\fonts') (Join-Path $pub 'fonts')
Copy-Item -Recurse (Join-Path $media 'assets') (Join-Path $pub 'assets')
Copy-Item -Recurse (Join-Path $media 'audio') (Join-Path $pub 'audio')
$propArgs = @()
if ($Props) { $propArgs = @("--props=$((Resolve-Path $Props).Path)") }

Push-Location $rem
try {
  if ($Stills) {
    New-Item -ItemType Directory -Force (Join-Path $media 'qc\stills') | Out-Null
    foreach ($fr in ($Stills -split "," | ForEach-Object { [int]$_ })) {
      npx remotion still $entry $comp (Join-Path $media ("qc\stills\f{0:d3}.png" -f $fr)) --frame=$fr --public-dir=$pub @propArgs --log=error
      if ($LASTEXITCODE -ne 0) { throw "still $fr başarısız" }
    }
    return
  }
  $raw = Join-Path $media 'render\CC009-ref-open.raw.mp4'
  if (-not $MasterOnly) {
    npx remotion render $entry $comp $raw --codec=h264 --crf=18 --public-dir=$pub @propArgs --log=error
    if ($LASTEXITCODE -ne 0) { throw 'render başarısız' }
  }
} finally {
  Pop-Location
  Remove-Item -Recurse -Force $pub
}

# Master: tv range bt709 yuv420p CRF 16 + iki geçişli loudnorm (−14 LUFS / −1,5 dBTP) + AAC 48 kHz + faststart.
$raw = Join-Path $media 'render\CC009-ref-open.raw.mp4'
$out = Join-Path $media 'render\CC009-ref-open.mp4'
$m = (ffmpeg -hide_banner -nostats -i $raw -af 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json' -f null - 2>&1 | Out-String)
$a0 = $m.LastIndexOf('{'); $j = ($m.Substring($a0, $m.LastIndexOf('}') - $a0 + 1) | ConvertFrom-Json)
$ln = "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$($j.input_i):measured_TP=$($j.input_tp):measured_LRA=$($j.input_lra):measured_thresh=$($j.input_thresh):offset=$($j.target_offset):linear=true"
ffmpeg -hide_banner -loglevel error -y -i $raw `
  -vf 'scale=in_range=full:out_range=tv,format=yuv420p' -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -c:v libx264 -profile:v high -crf 16 -preset slow -af $ln -ar 48000 -c:a aac -b:a 256k -movflags +faststart $out
if ($LASTEXITCODE -ne 0) { throw 'master başarısız' }
Remove-Item $raw
Write-Host "tamam: $out"
