# Cria um atalho "Desafio do Sr. Lâmpada" na área de trabalho, com o ícone
# da escola, que liga o jogo com dois cliques.
# Uso: npm run atalho
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$alvo = Join-Path $raiz 'Iniciar-Desafio-Sr-Lampada.cmd'
$icone = Join-Path $raiz 'ferramentas\sr-lampada.ico'

# Ícone a partir da logo da escola (fica em ferramentas/, fora do Git).
try {
  Add-Type -AssemblyName System.Drawing
  New-Item -ItemType Directory -Force (Split-Path $icone) | Out-Null
  $imagem = [System.Drawing.Image]::FromFile((Join-Path $raiz 'client\public\img\logo-ary-gomes.jpg'))
  $bmp = New-Object System.Drawing.Bitmap 256, 256
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $g.InterpolationMode = 'HighQualityBicubic'
  $lado = [Math]::Min($imagem.Width, $imagem.Height)
  $g.DrawImage($imagem, (New-Object System.Drawing.Rectangle 0, 0, 256, 256), (New-Object System.Drawing.Rectangle (($imagem.Width - $lado) / 2), 0, $lado, $lado), 'Pixel')
  $ico = [System.Drawing.Icon]::FromHandle($bmp.GetHicon())
  $arquivo = [System.IO.File]::Create($icone)
  $ico.Save($arquivo)
  $arquivo.Close(); $g.Dispose(); $imagem.Dispose()
} catch { $icone = $null }

$area = [Environment]::GetFolderPath('Desktop')
$shell = New-Object -ComObject WScript.Shell
$atalho = $shell.CreateShortcut((Join-Path $area 'Desafio do Sr. Lâmpada.lnk'))
$atalho.TargetPath = $alvo
$atalho.WorkingDirectory = $raiz
$atalho.Description = 'Liga o Desafio do Sr. Lâmpada'
if ($icone) { $atalho.IconLocation = $icone }
$atalho.Save()
Write-Host "Atalho criado na área de trabalho: Desafio do Sr. Lâmpada"
