$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$brandDir = $PSScriptRoot
$inv = [System.Globalization.CultureInfo]::InvariantCulture
function Num([double]$v) { $v.ToString('0.###', $inv) }
# Outline lettering so every SVG is independent of installed fonts.
$font = New-Object System.Drawing.FontFamily('Segoe UI')
$lettering = New-Object System.Drawing.Drawing2D.GraphicsPath
$lettering.AddString('moments', $font, [int][System.Drawing.FontStyle]::Bold, 104, (New-Object System.Drawing.PointF(0,0)), [System.Drawing.StringFormat]::GenericTypographic)
$bounds = $lettering.GetBounds()
$points = $lettering.PathPoints
$types = $lettering.PathTypes
$parts = New-Object 'System.Collections.Generic.List[string]'
for ($i=0; $i -lt $points.Length; $i++) {
  $kind = $types[$i] -band 7
  if ($kind -eq 0) {
    $parts.Add(('M{0} {1}' -f (Num $points[$i].X),(Num $points[$i].Y)))
  } elseif ($kind -eq 1) {
    $parts.Add(('L{0} {1}' -f (Num $points[$i].X),(Num $points[$i].Y)))
  } elseif ($kind -eq 3) {
    $parts.Add(('C{0} {1} {2} {3} {4} {5}' -f (Num $points[$i].X),(Num $points[$i].Y),(Num $points[$i+1].X),(Num $points[$i+1].Y),(Num $points[$i+2].X),(Num $points[$i+2].Y)))
    $i += 2
  } else { throw 'Unexpected font path type.' }
  if (($types[$i] -band 128) -ne 0) { $parts.Add('Z') }
}
$wordPath = $parts -join ' '
$scale = 345 / $bounds.Width
$wordX = 148 - $bounds.X * $scale
$wordY = 88 - ($bounds.Y + $bounds.Height / 2) * $scale
$transform = 'translate({0} {1}) scale({2})' -f (Num $wordX),(Num $wordY),(Num $scale)
$mark = @'
<g fill="none" stroke="#FF4D6D" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10 75 C24 79 38 74 51 66 C66 56 79 47 78 36 C77 28 71 23 65 24 C59 24 54 29 51 37 C48 29 42 23 35 24 C27 24 22 30 23 38 C24 47 34 56 43 63"/>
  <path d="M13 68 C20 69 28 68 34 65"/>
  <path d="M57 72 C69 77 80 79 90 76"/>
</g>
<circle cx="98" cy="73" r="2.4" fill="#FF4D6D"/>
'@
function SaveSvg($name, $width, $height, $content, $title) {
  $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="{0}" height="{1}" viewBox="0 0 {0} {1}" role="img" aria-labelledby="title"><title id="title">{2}</title>{3}</svg>' -f $width,$height,$title,$content
  [System.IO.File]::WriteAllText((Join-Path $brandDir $name), $svg, (New-Object System.Text.UTF8Encoding($false)))
}
SaveSvg 'mark-transparent.svg' 128 128 ('<g transform="translate(7 6) scale(1.12)">'+$mark+'</g>') 'Moments heart-flow mark'
SaveSvg 'lockup-light.svg' 520 176 ('<g transform="translate(12 30) scale(1.12)">'+$mark+'</g><path fill="#2B1B16" transform="'+$transform+'" d="'+$wordPath+'"/>') 'Moments heart-flow logo for light backgrounds'
SaveSvg 'lockup-dark.svg' 520 176 ('<g transform="translate(12 30) scale(1.12)">'+$mark+'</g><path fill="#FFF9F4" transform="'+$transform+'" d="'+$wordPath+'"/>') 'Moments heart-flow logo for dark backgrounds'
$lettering.Dispose()
$font.Dispose()
