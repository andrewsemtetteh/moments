$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$dir = $PSScriptRoot
$inv = [System.Globalization.CultureInfo]::InvariantCulture
function Num([double]$v) { $v.ToString('0.##', $inv) }

$CORAL = '#FF4D6D'; $BROWN = '#2B1B16'; $IVORY = '#FFF9F4'; $WHITE = '#FFFFFF'

# The mark (15-unit stroke, round caps), traced over the reference:
# - The right side of the heart runs on, unbroken, into the long sweep to the left.
# - The left side of the heart is one continuous line with the tail: it passes UNDER the
#   sweep and comes out the other side on the same curve (hidden curve:
#   ...C136 190 168 212 C200 234 236 250 280 256 C316 261 340 260 356 258).
# - The short stroke passes under the heart's left side the same way.
# Every break is cut so the clear space between a cap and the line it passes under is
# exactly 9 units (0.6 x stroke). The tail ends in a dot like a full stop.
# Keep the stroke at 15 everywhere (scale the group instead) so those gaps stay equal.
function Mark($color) {
@"
<g fill="none" stroke="$color" stroke-width="15" stroke-linecap="round" stroke-linejoin="round">
  <path d="M194 104 C202 72 222 50 252 50 C290 50 316 80 304 122 C294 160 248 196 200 224 C150 252 90 262 30 260"/>
  <path d="M194 104 C186 72 168 50 140 50 C104 50 78 82 90 124 C100 158 136 190 169 212.7"/>
  <path d="M219.8 240.1 C238.2 247.6 258.1 253 280 256 C316 261 340 260 356 258"/>
  <path d="M30 230 C62.6 228.4 96.6 225.4 134.1 216.8"/>
</g>
<circle cx="384" cy="247" r="10" fill="$color"/>
"@
}

# Wordmark: Nunito ExtraBold (SIL Open Font License), converted to outlines so no SVG needs the font.
$fonts = New-Object System.Drawing.Text.PrivateFontCollection
$fonts.AddFontFile((Join-Path $dir 'source/Nunito-ExtraBold.ttf'))
$family = $fonts.Families[0]
function OutlineOf([string]$text) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $p.AddString($text, $family, [int][System.Drawing.FontStyle]::Regular, 100, (New-Object System.Drawing.PointF(0,0)), [System.Drawing.StringFormat]::GenericTypographic)
  $p
}
$word = OutlineOf 'moments'
$xh = (OutlineOf 'o').GetBounds()   # x-height box, to centre the lowercase on the heart
$b = $word.GetBounds()
$pts = $word.PathPoints; $types = $word.PathTypes
$d = New-Object 'System.Collections.Generic.List[string]'
for ($i = 0; $i -lt $pts.Length; $i++) {
  $k = $types[$i] -band 7
  if ($k -eq 0) { $d.Add(('M{0} {1}' -f (Num $pts[$i].X), (Num $pts[$i].Y))) }
  elseif ($k -eq 1) { $d.Add(('L{0} {1}' -f (Num $pts[$i].X), (Num $pts[$i].Y))) }
  elseif ($k -eq 3) {
    $d.Add(('C{0} {1} {2} {3} {4} {5}' -f (Num $pts[$i].X), (Num $pts[$i].Y), (Num $pts[$i+1].X), (Num $pts[$i+1].Y), (Num $pts[$i+2].X), (Num $pts[$i+2].Y)))
    $i += 2
  } else { throw 'Unexpected font path type.' }
  if (($types[$i] -band 128) -ne 0) { $d.Add('Z') }
}
$wordPath = $d -join ' '
$scale = 730 / $b.Width
$wx = 452 - $b.X * $scale
$wy = 172 - ($xh.Y + $xh.Height / 2) * $scale
$wordTransform = 'translate({0} {1}) scale({2})' -f (Num $wx), (Num $wy), $scale.ToString('0.####', $inv)
function Word($color) { '<path fill="' + $color + '" transform="' + $wordTransform + '" d="' + $wordPath + '"/>' }

function Save($name, $w, $h, $viewBox, $title, $body) {
  $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="{0}" height="{1}" viewBox="{2}" role="img" aria-labelledby="t"><title id="t">{3}</title>{4}</svg>' -f $w, $h, $viewBox, $title, $body
  [System.IO.File]::WriteAllText((Join-Path $dir $name), $svg, (New-Object System.Text.UTF8Encoding($false)))
}

# Lockups: mark + wordmark, transparent.
$lockBox = '0 16 1220 280'
Save 'lockup-light.svg' 1220 280 $lockBox 'Moments logo for light backgrounds' ((Mark $CORAL) + (Word $BROWN))
Save 'lockup-dark.svg' 1220 280 $lockBox 'Moments logo for dark backgrounds' ((Mark $CORAL) + (Word $IVORY))
Save 'lockup-mono-white.svg' 1220 280 $lockBox 'Moments logo, all white' ((Mark $WHITE) + (Word $WHITE))

# Mark alone, centred in a square.
$markBox = '-15 -55 450 450'
Save 'mark.svg' 450 450 $markBox 'Moments mark' (Mark $CORAL)
Save 'mark-white.svg' 450 450 $markBox 'Moments mark, white' (Mark $WHITE)

# Bold mark, for small sizes (app icons, notifications, tab bars, favicons; anything under ~64 px).
# Same drawing at twice the stroke (30), without the short left stroke, which is the first
# detail to vanish when small. The crossing gaps are re-cut for the heavier line: 14 units
# of clear space at both breaks. The dot moves out so it still clears the tail's end.
# Bounds about x 15-415, y 35-275 (centre 215, 155).
function MarkBold($color) {
@"
<g fill="none" stroke="$color" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
  <path d="M194 104 C202 72 222 50 252 50 C290 50 316 80 304 122 C294 160 248 196 200 224 C150 252 90 262 30 260"/>
  <path d="M194 104 C186 72 168 50 140 50 C104 50 78 82 90 124 C98.2 151.7 123.6 178.1 150 198.8"/>
  <path d="M244.2 248.5 C255.5 251.8 267.4 254.3 280 256 C316 261 340 260 356 258"/>
</g>
<circle cx="398" cy="244" r="17" fill="$color"/>
"@
}
$boldBox = '0 -60 430 430'
Save 'mark-bold.svg' 430 430 $boldBox 'Moments mark, bold for small sizes' (MarkBold $CORAL)
Save 'mark-bold-white.svg' 430 430 $boldBox 'Moments mark, bold for small sizes, white' (MarkBold $WHITE)

# App icons: full-bleed squares (the stores round the corners), bold mark at ~68% width.
$iconMark = '<g transform="translate(512 520) scale(1.75) translate(-215 -155)">'
Save 'icon-coral.svg' 1024 1024 '0 0 1024 1024' 'Moments app icon, coral' ('<rect width="1024" height="1024" fill="' + $CORAL + '"/>' + $iconMark + (MarkBold $WHITE) + '</g>')
Save 'icon-ivory.svg' 1024 1024 '0 0 1024 1024' 'Moments app icon, ivory' ('<rect width="1024" height="1024" fill="' + $IVORY + '"/>' + $iconMark + (MarkBold $CORAL) + '</g>')
# Android adaptive icon foreground: transparent, mark kept inside the 66% safe circle
# (the launcher crops the outer third). Pair it with a coral background colour.
Save 'icon-android-foreground.svg' 1024 1024 '0 0 1024 1024' 'Moments Android adaptive icon foreground' ('<g transform="translate(512 520) scale(1.3) translate(-215 -155)">' + (MarkBold $WHITE) + '</g>')

$word.Dispose(); $fonts.Dispose()
Write-Output 'SVGs written.'
