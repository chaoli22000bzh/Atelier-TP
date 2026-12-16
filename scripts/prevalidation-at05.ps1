param(
 [string]$R2D3Path = (Join-Path $PSScriptRoot '..\..\R2D3'),
 [switch]$Publier
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$r2d3 = (Resolve-Path $R2D3Path).Path
Push-Location $root
try {
 $argsNode = @((Join-Path $PSScriptRoot 'prevalidation-at05.mjs'), $r2d3)
 if ($Publier) { $argsNode += '--publish' }
 & node @argsNode
 if ($LASTEXITCODE -ne 0) { throw "AT05 : prevalidation en echec (code $LASTEXITCODE)." }
} finally { Pop-Location }
