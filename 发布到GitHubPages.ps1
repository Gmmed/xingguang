param(
  [Parameter(Mandatory = $true)][string]$Repo,
  [string]$Branch = 'main',
  [string]$Message = 'star diamond tree'
)

# 把当前目录发布到 GitHub，并提示开启 Pages
# 用法：.\发布到GitHubPages.ps1 -Repo "https://github.com/你的用户名/star-diamond-tree.git"

$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir

function Need($name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "没找到 $name，请先安装 Git for Windows 并加入 PATH"
  }
}
Need git

if (-not (Test-Path (Join-Path $dir '.git'))) {
  git init -b $Branch | Out-Null
  Write-Host "[1/4] 已初始化仓库（分支 $Branch）"
} else {
  Write-Host "[1/4] 已有仓库，跳过 init"
}

if (-not (Test-Path (Join-Path $dir '.nojekyll'))) { New-Item -ItemType File -Name '.nojekyll' | Out-Null }

$remotes = git remote
if ($remotes -notcontains 'origin') {
  git remote add origin $Repo
  Write-Host "[2/4] 已添加 origin -> $Repo"
} else {
  git remote set-url origin $Repo
  Write-Host "[2/4] 已更新 origin -> $Repo"
}

git add -A
$uname = git config user.name
if (-not $uname) { $uname = 'diamond-tree' }
$umail = git config user.email
if (-not $umail) { $umail = 'diamond-tree@local' }
git -c "user.name=$uname" -c "user.email=$umail" commit -m $Message 2>$null
Write-Host "[3/4] 已提交"

git push -u origin $Branch
Write-Host "[4/4] 已推送到 origin/$Branch"

$user = (git remote get-url origin) -replace '^.*github\.com[:/]([^/]+)/.*$', '$1'
$name = (git remote get-url origin) -replace '^.*/([^/]+?)(\.git)?$', '$1'
Write-Host ""
Write-Host "接着在浏览器里做最后一步（只需一次）："
Write-Host "  https://github.com/$user/$name/settings/pages"
Write-Host "  Source 选 Deploy from a branch → 分支 $Branch、目录 / (root) → Save"
Write-Host ""
Write-Host "固定地址（1~2 分钟后生效）：https://$user.github.io/$name/"
