# Render sırasında node/chrome/ffmpeg çalışma kümesinin toplamını 1 sn aralıkla örnekler; tepe değeri MB yazar.
# Kullanım: pwsh -File measure.ps1 -Out <dosya.txt>   (render bitince Ctrl+C ya da durdurma dosyası: <dosya.txt>.stop)
param([Parameter(Mandatory)][string]$Out)
$peak = 0
while (-not (Test-Path "$Out.stop")) {
  $sum = (Get-Process -Name node, chrome*, ffmpeg -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum
  if ($sum -gt $peak) { $peak = $sum; [math]::Round($peak / 1MB) | Set-Content $Out }
  Start-Sleep -Milliseconds 1000
}
Remove-Item "$Out.stop"
