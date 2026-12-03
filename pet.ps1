# Desktop pet: a frameless, transparent, always-on-top window that draws the
# DeepSeek whale on top of the Windows desktop.
#
# Started by the mascot plugin with -StatePath pointing at the JSON state file.
# The window reads visible/size/snap/x/y/mood from that file at start, writes
# the position back after a drag, and follows the mood the host writes while it
# runs. Clicks make it hop and talk, double-click spins it, hover lifts it.

param([Parameter(Mandatory = $true)][string]$StatePath)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Windows.Forms

$WHALE = @'
M26.5174 3.39471C26.235 3.2567 26.1137 3.52006 25.9487 3.65346C25.8923 3.69659 25.8446 3.75294 25.7969 3.80469C25.3846 4.24516 24.9027 4.53439 24.2737 4.49989C23.3536 4.44814 22.5682 4.73737 21.8735 5.44119C21.7258 4.57349 21.2353 4.0554 20.4889 3.72304C20.0985 3.55054 19.7034 3.37746 19.4297 3.00197C19.2388 2.73459 19.1865 2.43673 19.091 2.14289C19.0301 1.96579 18.9697 1.78466 18.7656 1.75418C18.5442 1.71968 18.4574 1.90541 18.3705 2.06067C18.0232 2.69549 17.8887 3.39471 17.9019 4.10313C17.9324 5.6965 18.6051 6.96556 19.9421 7.86834C20.0939 7.97184 20.133 8.07535 20.0852 8.22658C19.9938 8.53766 19.8857 8.83955 19.7903 9.15063C19.7293 9.34901 19.6384 9.39271 19.4257 9.30588C18.692 8.9994 18.0583 8.54571 17.4982 7.99772C16.5477 7.07827 15.6881 6.06336 14.6162 5.26869C14.3644 5.08296 14.1125 4.91045 13.8521 4.746C12.7584 3.68394 13.9952 2.81164 14.2816 2.70814C14.5812 2.60003 14.3857 2.22857 13.4179 2.23317C12.4502 2.2372 11.5646 2.56151 10.4359 2.99335C10.2708 3.05832 10.0972 3.10547 9.91951 3.14457C8.8954 2.95022 7.83162 2.90709 6.72069 3.03245C4.62877 3.26533 2.95777 4.25436 1.72954 5.94261C0.254043 7.97184 -0.0932678 10.2777 0.33167 12.6824C0.778458 15.2171 2.07225 17.3153 4.06008 18.9558C6.12152 20.6567 8.49577 21.4905 11.2047 21.3306C12.8498 21.2358 14.6812 21.0155 16.7473 19.2669C17.2682 19.5262 17.8151 19.6297 18.7219 19.7074C19.4205 19.7723 20.0933 19.6729 20.6143 19.5648C21.4302 19.3923 21.3739 18.6367 21.0789 18.4981C18.6874 17.3843 19.2124 17.8374 18.7351 17.4706C19.9501 16.033 21.8063 13.4776 22.379 9.99821C22.4353 9.61409 22.5072 9.073 22.4986 8.76192C22.494 8.57216 22.5377 8.49856 22.7545 8.47671C23.3536 8.40771 23.935 8.24383 24.4692 7.94999C26.0188 7.10357 26.6439 5.71318 26.7911 4.04678C26.8129 3.79204 26.7865 3.52869 26.5174 3.39471ZM13.0143 18.3946C10.6964 16.5724 9.5722 15.9726 9.10816 15.9985C8.67402 16.0244 8.75222 16.5212 8.84768 16.8449C8.94773 17.1646 9.07768 17.3849 9.25996 17.6655C9.38589 17.8512 9.47272 18.1272 9.13404 18.3348C8.38766 18.7965 7.08985 18.1796 7.0289 18.1491C5.51833 17.2595 4.25559 16.0853 3.36546 14.4793C2.50581 12.9337 2.0067 11.2753 1.92447 9.50542C1.90262 9.07818 2.02855 8.92695 2.45406 8.84932C3.01413 8.74582 3.59144 8.72397 4.15093 8.80619C6.51656 9.15178 8.53027 10.2092 10.2185 11.8848C11.1822 12.8388 11.9114 13.979 12.6623 15.0929C13.461 16.2757 14.3201 17.4027 15.4144 18.3268C15.8008 18.6505 16.109 18.8966 16.404 19.0783C15.5144 19.1778 14.0297 19.1991 13.0143 18.3958V18.3946ZM14.1252 11.2489C14.1252 11.0591 14.277 10.9079 14.4679 10.9079C14.511 10.9079 14.5501 10.9165 14.5852 10.9292C14.6329 10.9464 14.6766 10.9723 14.7111 11.0114C14.7721 11.0718 14.8066 11.158 14.8066 11.2489C14.8066 11.4386 14.6548 11.5899 14.4639 11.5899C14.273 11.5899 14.1252 11.4386 14.1252 11.2489ZM17.5759 13.0188C17.3545 13.1096 17.1331 13.1873 16.9203 13.1959C16.5903 13.2131 16.2303 13.0791 16.0348 12.9153C15.7312 12.6605 15.5139 12.5179 15.423 12.0734C15.3839 11.8837 15.4057 11.5899 15.4402 11.4214C15.5185 11.0585 15.4316 10.8257 15.1757 10.614C14.9676 10.4415 14.7025 10.3938 14.4115 10.3938C14.3029 10.3938 14.2034 10.3461 14.1292 10.3076C14.0079 10.2472 13.9078 10.096 14.0033 9.91023C14.0338 9.84985 14.1815 9.70322 14.216 9.67734C14.6111 9.45251 15.0665 9.52612 15.488 9.6946C15.8784 9.85445 16.174 10.1477 16.5989 10.5623C17.033 11.0631 17.1112 11.2011 17.3585 11.5772C17.554 11.871 17.7317 12.1729 17.8536 12.5185C17.9272 12.7341 17.8317 12.9107 17.5759 13.0188Z
'@.Trim()

$PHRASES = @(
  'Ну что, работаем?',
  'Я тут, рядом.',
  'Ещё один ход?',
  'Токены капают…',
  'Проверь diff перед коммитом.',
  'Не сплю, наблюдаю.',
  'Погладил — приятно.',
  'Я кит, я умею ждать.',
  'Можно я подпрыгну ещё раз?',
  'Отдохни пару минут.'
)

function Read-State {
  Get-Content -LiteralPath $StatePath -Raw -Encoding UTF8 | ConvertFrom-Json
}

function Write-Position($x, $y) {
  $state = Read-State
  $state.x = [math]::Round($x)
  $state.y = [math]::Round($y)
  $json = $state | ConvertTo-Json -Depth 4
  [IO.File]::WriteAllText($StatePath, $json + "`n", (New-Object Text.UTF8Encoding($false)))
}

$state = Read-State

$SKIN_COLORS = @{
  white = @('#FFFFFF', '#000000')
  blue = @('#4D6BFE', '#12235F')
  black = @('#141414', '#6C86FF')
}

function Skin-Colors([string]$name) {
  if ($name -and $SKIN_COLORS.ContainsKey($name)) { return $SKIN_COLORS[$name] }
  return $SKIN_COLORS['white']
}

function Brush([string]$hex) {
  $converter = New-Object System.Windows.Media.BrushConverter
  return [System.Windows.Media.Brush]$converter.ConvertFromString($hex)
}

$skinName = [string]$state.skin
$skinColors = Skin-Colors $skinName
$scalePct = if ($state.size) { [double]$state.size } else { 100 }
$base = 180.0
$size = [math]::Round($base * $scalePct / 100)

$geo = [System.Windows.Media.Geometry]::Parse($WHALE)
$bounds = $geo.Bounds
$pad = 8.0
$art = [math]::Max(16.0, $size - 2 * $pad)
$scale = $art / [math]::Max($bounds.Width, $bounds.Height)
$offsetX = ($size - $bounds.Width * $scale) / 2 - $bounds.X * $scale
$offsetY = ($size - $bounds.Height * $scale) / 2 - $bounds.Y * $scale

$canvas = New-Object System.Windows.Controls.Canvas
$canvas.Width = $size
$canvas.Height = $size
$canvas.Background = [System.Windows.Media.Brushes]::Transparent

$path = New-Object System.Windows.Shapes.Path
$path.Data = $geo
$path.Fill = Brush $skinColors[0]
$path.Stroke = Brush $skinColors[1]
$path.StrokeThickness = 0.55
$path.StrokeLineJoin = 'Round'

$group = New-Object System.Windows.Media.TransformGroup
$group.Children.Add((New-Object System.Windows.Media.ScaleTransform($scale, $scale)))
$group.Children.Add((New-Object System.Windows.Media.TranslateTransform($offsetX, $offsetY)))
$rotate = New-Object System.Windows.Media.RotateTransform
$rotate.CenterX = $size / 2
$rotate.CenterY = $size / 2
$group.Children.Add($rotate)
$path.RenderTransform = $group

$bounce = New-Object System.Windows.Media.TranslateTransform(0, 0)
$hover = New-Object System.Windows.Media.ScaleTransform(1, 1)
$hover.CenterX = $size / 2
$hover.CenterY = $size / 2
$canvasTransform = New-Object System.Windows.Media.TransformGroup
$canvasTransform.Children.Add($bounce)
$canvasTransform.Children.Add($hover)
$canvas.RenderTransform = $canvasTransform
[void]$canvas.Children.Add($path)

function Hop([double]$height = 16) {
  $a = New-Object System.Windows.Media.Animation.DoubleAnimation
  $a.From = 0
  $a.To = -$height
  $a.AutoReverse = $true
  $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromSeconds(0.22))
  $bounce.BeginAnimation([System.Windows.Media.TranslateTransform]::YProperty, $a)
}

function Spin {
  $a = New-Object System.Windows.Media.Animation.DoubleAnimation
  $a.From = 0
  $a.To = 360
  $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromSeconds(0.6))
  $rotate.BeginAnimation([System.Windows.Media.RotateTransform]::AngleProperty, $a)
}

# Mood animation: busy rocks steadily, worried sways slowly, done hops once.
function Set-Mood([string]$mood) {
  $rotate.BeginAnimation([System.Windows.Media.RotateTransform]::AngleProperty, $null)
  $bounce.BeginAnimation([System.Windows.Media.TranslateTransform]::YProperty, $null)
  $rotate.Angle = 0
  $bounce.Y = 0
  if ($mood -eq 'busy' -or $mood -eq 'worried') {
    $a = New-Object System.Windows.Media.Animation.DoubleAnimation
    if ($mood -eq 'busy') {
      $a.From = -5
      $a.To = 5
      $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromSeconds(1.1))
    } else {
      $a.From = -2
      $a.To = 2
      $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromSeconds(2.2))
    }
    $a.AutoReverse = $true
    $a.RepeatBehavior = [System.Windows.Media.Animation.RepeatBehavior]::Forever
    $rotate.BeginAnimation([System.Windows.Media.RotateTransform]::AngleProperty, $a)
  } elseif ($mood -eq 'done') {
    $a = New-Object System.Windows.Media.Animation.DoubleAnimation
    $a.From = 0
    $a.To = -6
    $a.AutoReverse = $true
    $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromSeconds(0.26))
    $bounce.BeginAnimation([System.Windows.Media.TranslateTransform]::YProperty, $a)
  }
}

$window = New-Object System.Windows.Window
$window.WindowStyle = 'None'
$window.AllowsTransparency = $true
$window.Background = [System.Windows.Media.Brushes]::Transparent
$window.Topmost = $true
$window.ShowInTaskbar = $false
$window.ShowActivated = $false
$window.ResizeMode = 'NoResize'
$window.Width = $size
$window.Height = $size
$window.Content = $canvas
$window.Cursor = [System.Windows.Input.Cursors]::Hand

$work = [System.Windows.SystemParameters]::WorkArea
$startX = if ($null -ne $state.x) { [double]$state.x } else { $work.Right - $size - 24 }
$startY = if ($null -ne $state.y) { [double]$state.y } else { $work.Bottom - $size - 24 }
$window.WindowStartupLocation = 'Manual'
$window.Left = [math]::Max($work.Left, [math]::Min($startX, $work.Right - $size))
$window.Top = [math]::Max($work.Top, [math]::Min($startY, $work.Bottom - $size))

# --- Speech bubble ----------------------------------------------------------

$bubble = New-Object System.Windows.Window
$bubble.WindowStyle = 'None'
$bubble.AllowsTransparency = $true
$bubble.Background = [System.Windows.Media.Brushes]::Transparent
$bubble.Topmost = $true
$bubble.ShowInTaskbar = $false
$bubble.ShowActivated = $false
$bubble.ResizeMode = 'NoResize'
$bubble.SizeToContent = 'WidthAndHeight'

$bubbleBorder = New-Object System.Windows.Controls.Border
$bubbleBorder.Background = [System.Windows.Media.SolidColorBrush]::new([System.Windows.Media.Color]::FromArgb(238, 34, 34, 38))
$bubbleBorder.CornerRadius = [System.Windows.CornerRadius]::new(10)
$bubbleBorder.BorderBrush = [System.Windows.Media.SolidColorBrush]::new([System.Windows.Media.Color]::FromArgb(90, 255, 255, 255))
$bubbleBorder.BorderThickness = [System.Windows.Thickness]::new(1)
$bubbleBorder.Padding = [System.Windows.Thickness]::new(11, 7, 11, 7)

$bubbleText = New-Object System.Windows.Controls.TextBlock
$bubbleText.Foreground = [System.Windows.Media.Brushes]::White
$bubbleText.FontSize = 12.5
$bubbleText.TextWrapping = 'Wrap'
$bubbleText.MaxWidth = 210
$bubbleBorder.Child = $bubbleText
$bubble.Content = $bubbleBorder

$bubbleTimer = New-Object System.Windows.Threading.DispatcherTimer
$bubbleTimer.Interval = [TimeSpan]::FromSeconds(3.0)
$bubbleTimer.Add_Tick({
  $bubbleTimer.Stop()
  $bubble.Hide()
})

function Show-Text([string]$text) {
  $bubbleText.Text = $text
  $bubble.Show()
  $bubble.UpdateLayout()
  $bubble.Left = $window.Left + ($size - $bubble.ActualWidth) / 2
  $bubble.Top = $window.Top - $bubble.ActualHeight - 6
  $bubbleTimer.Stop()
  $bubbleTimer.Start()
}

function Show-Phrase {
  Show-Text (Get-Random -InputObject $PHRASES)
}

# --- Interaction -------------------------------------------------------------

function Snap-Window {
  $edge = 18
  $x = $window.Left
  $y = $window.Top
  if ($x -lt $work.Left + $edge) { $x = $work.Left }
  if ($x + $size -gt $work.Right - $edge) { $x = $work.Right - $size }
  if ($y -lt $work.Top + $edge) { $y = $work.Top }
  if ($y + $size -gt $work.Bottom - $edge) { $y = $work.Bottom - $size }
  $window.Left = $x
  $window.Top = $y
}

$window.Add_MouseLeftButtonDown({
  $startX = $window.Left
  $startY = $window.Top
  try {
    $window.DragMove()
  } catch {
    # A cancelled drag leaves the window where it was.
  }
  $moved = ([math]::Abs($window.Left - $startX) -gt 4) -or ([math]::Abs($window.Top - $startY) -gt 4)
  if (-not $moved) {
    Hop
    Show-Phrase
    return
  }
  if ($state.snap -ne $false) { Snap-Window }
  Write-Position $window.Left $window.Top
})

$window.Add_MouseDoubleClick({
  Spin
  Show-Phrase
})

$window.Add_MouseEnter({
  $a = New-Object System.Windows.Media.Animation.DoubleAnimation
  $a.To = 1.07
  $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromMilliseconds(120))
  $hover.BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleXProperty, $a)
  $hover.BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleYProperty, $a)
})

$window.Add_MouseLeave({
  $a = New-Object System.Windows.Media.Animation.DoubleAnimation
  $a.To = 1.0
  $a.Duration = [System.Windows.Duration]::new([TimeSpan]::FromMilliseconds(160))
  $hover.BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleXProperty, $a)
  $hover.BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleYProperty, $a)
})

$menu = New-Object System.Windows.Controls.ContextMenu
$menuXaml = @'
<Style xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" TargetType="ContextMenu">
  <Setter Property="Template">
    <Setter.Value>
      <ControlTemplate TargetType="ContextMenu">
        <Border Background="#FF202024" BorderBrush="#66FFFFFF" BorderThickness="1" CornerRadius="8" Padding="4">
          <StackPanel IsItemsHost="True"/>
        </Border>
      </ControlTemplate>
    </Setter.Value>
  </Setter>
</Style>
'@

$itemXaml = @'
<Style xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml" TargetType="MenuItem">
  <Setter Property="Foreground" Value="White"/>
  <Setter Property="Template">
    <Setter.Value>
      <ControlTemplate TargetType="MenuItem">
        <Border x:Name="Bd" Background="Transparent" CornerRadius="6" Padding="10,6">
          <ContentPresenter ContentSource="Header" RecognizesAccessKey="False"/>
        </Border>
        <ControlTemplate.Triggers>
          <Trigger Property="IsHighlighted" Value="True">
            <Setter TargetName="Bd" Property="Background" Value="#33FFFFFF"/>
          </Trigger>
        </ControlTemplate.Triggers>
      </ControlTemplate>
    </Setter.Value>
  </Setter>
</Style>
'@

$menu.Style = [System.Windows.Markup.XamlReader]::Parse($menuXaml)
$itemStyle = [System.Windows.Markup.XamlReader]::Parse($itemXaml)
$say = New-Object System.Windows.Controls.MenuItem
$say.Header = 'Сказать что-нибудь'
$say.Style = $itemStyle
$say.Add_Click({ Show-Phrase })
$balanceItem = New-Object System.Windows.Controls.MenuItem
$balanceItem.Header = 'Показать баланс'
$balanceItem.Style = $itemStyle
$balanceItem.Add_Click({
  $text = 'Баланс пока неизвестен.'
  try {
    $st = Read-State
    if ($st -and $st.balance) { $text = 'Баланс: ' + [string]$st.balance }
  } catch {
    # Keep the fallback line.
  }
  Show-Text $text
})
$reset = New-Object System.Windows.Controls.MenuItem
$reset.Header = 'Сбросить позицию'
$reset.Style = $itemStyle
$reset.Add_Click({
  $window.Left = $work.Right - $size - 24
  $window.Top = $work.Bottom - $size - 24
  Write-Position $window.Left $window.Top
})
$hide = New-Object System.Windows.Controls.MenuItem
$hide.Header = 'Скрыть питомца'
$hide.Style = $itemStyle
$hide.Add_Click({
  $st = Read-State
  $st.visible = $false
  [IO.File]::WriteAllText($StatePath, (($st | ConvertTo-Json -Depth 4) + "`n"), (New-Object Text.UTF8Encoding($false)))
  $window.Close()
})
[void]$menu.Items.Add($say)
[void]$menu.Items.Add($balanceItem)
[void]$menu.Items.Add($reset)
[void]$menu.Items.Add($hide)
$window.ContextMenu = $menu
$canvas.ContextMenu = $menu

$window.Add_Closed({ [System.Windows.Application]::Current.Shutdown() })

# --- Mood polling ------------------------------------------------------------

Set-Mood ([string]($state.mood))
$script:lastMood = [string]($state.mood)
$script:lastSkin = $skinName
$moodTimer = New-Object System.Windows.Threading.DispatcherTimer
$moodTimer.Interval = [TimeSpan]::FromSeconds(1.2)
$moodTimer.Add_Tick({
  try {
    $now = Read-State
    $mood = [string]$now.mood
    if ($mood -ne $script:lastMood) {
      $script:lastMood = $mood
      Set-Mood $mood
    }
    $skin = [string]$now.skin
    if ($skin -and $skin -ne $script:lastSkin) {
      $script:lastSkin = $skin
      $colors = Skin-Colors $skin
      $path.Fill = Brush $colors[0]
      $path.Stroke = Brush $colors[1]
    }
  } catch {
    # A missing state file keeps the current mood and skin.
  }
})
$moodTimer.Start()

$app = New-Object System.Windows.Application
$app.Add_DispatcherUnhandledException({ $_.Handled = $true })
$app.Run($window)
