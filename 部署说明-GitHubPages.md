# 发布到 GitHub Pages（固定公网地址，一次设置永久不变）

固定地址形如：`https://<你的用户名>.github.io/star-diamond-tree/`

前置：有一次能登录的 GitHub 账号 + 能访问 github.com 的网络。本机当前没有 git 凭据，也没法直连 github.com，所以这一步需要你在能上网的环境里做（或者先挂代理）。

## 方式 A：一条命令（推荐）

```powershell
cd D:\aurabot-snowluma-memory\projects\diamond-starlight-tree
.\发布到GitHubPages.ps1 -Repo "https://github.com/你的用户名/star-diamond-tree.git"
```

脚本会：初始化仓库 → 提交 → 推到 `main` → 开 Pages（走 API，需要 `gh` 或 token，见脚本内提示）。

## 方式 B：手动四步

```bash
cd D:/aurabot-snowluma-memory/projects/diamond-starlight-tree
git init -b main
git add -A
git commit -m "star diamond tree"
git remote add origin https://github.com/你的用户名/star-diamond-tree.git
git push -u origin main
```

然后在仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存。
一两分钟后地址就是 `https://你的用户名.github.io/star-diamond-tree/`。

## 说明

- 站点里所有路径都是相对的（`./js/`、`./vendor/`、`./assets/`），放在子目录也能正常跑。
- 已放 `.nojekyll`，避免 GitHub 忽略下划线开头的文件。
- `photos/` 里的照片会一起上传；不想公开的话，把 `photos/` 加入 `.gitignore`，本地照样能看。
- Pages 是公网托管，**断网就打不开**；想要「断网也能开」，用本机的固定地址 `http://127.0.0.1:8932/`（开机自启已配好）。
- 手机上永久固定访问，还有一条路是 Cloudflare 命名隧道（需要 Cloudflare 账号 + 一个托管在 CF 的域名），比 Pages 麻烦，一般不需要。
