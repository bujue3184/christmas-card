# 发布与授权参考

核对日期：2026-12-01。规则和 CLI 会变动，执行时读取适用官方文档和已安装版本帮助；以下不是整段盲跑脚本。

## 新长期项目：cf + Workers Static Assets

- [安装授权](https://developers.cloudflare.com/cf/get-started/)
- [cf 配置及 assets](https://developers.cloudflare.com/cf/projects/cloudflare-config/)
- [静态托管](https://developers.cloudflare.com/workers/static-assets/)
- [资源限制](https://developers.cloudflare.com/workers/static-assets/platform/limits/)
- [计费](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)

检查 Node.js 是否满足当前要求，安装官方 npm 包 cf（命令 cf/cloudflare，注意同名工具冲突）。使用项目依赖和锁文件固定验证过的版本，不在后续发布时静默升级。

```text
cf --version
cf auth whoami
cf auth login
cf auth whoami
cf deploy --help
```

仅未登录才 login。cf 显示链接和一次性验证码并打开浏览器；远程可用文档支持的 --no-browser。无账号用户到 https://dash.cloudflare.com/sign-up 注册，再授权。cf 不复用 Wrangler 登录。多账号选择并记录明确 accountId。

使用 cloudflare.config.ts，按当前 assets 文档/schema 填真实发布目录；纯静态站无需业务后端。cf/config 需要可解析的 cf 依赖并符合 Node 模块要求；避免改变既有项目模块体系，可放在独立部署子目录。新项目兼容日期用当天日期，已有项目保留原值。

先运行该版本支持的构建/打包或 dry-run，再 deploy。用 --help 核验 flags；资源操作用 cf cli search 和 cf schema。保持 workers.dev 公网访问；若账号需初始化子域，遵循实际 CLI/控制台提示。不绑定自定义域名。按当前文档检查额度，不承诺无限免费或自动升级付费。

## 已有 Wrangler / Pages

- [Wrangler 登录](https://developers.cloudflare.com/workers/wrangler/commands/general/#login)
- [Pages 直接上传](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [Pages 命令](https://developers.cloudflare.com/workers/wrangler/commands/pages/)

已有 wrangler 配置或验证过的发布脚本继续原工具。先用项目固定版本 whoami，未登录才 login。OAuth 凭据由 CLI 管理；远程无法本机回调时，检查版本是否支持 login --device。不强制迁移 cf。

Pages 直接上传产物目录，无需 GitHub/Git 仓库。下面 PROJECT、OUTPUT、分支必须替换为实际值；Windows 可用 npx.cmd。

```text
npx wrangler whoami
npx wrangler login
npx wrangler pages project list
npx wrangler pages project create PROJECT --production-branch main
npx wrangler pages deploy OUTPUT --project-name PROJECT --branch main
```

仅新项目执行 create；已有项目沿用生产分支，不一律 main。使用固定版本，不无条件 latest。无 Git 元数据时显式提供分支。交付实际 pages.dev 地址，保持现有域名绑定和路由。

## 临时预览与认领

[官方 Claim deployments](https://developers.cloudflare.com/workers/platform/claim-deployments/)

独立的 Wrangler 临时工作流，不是 Pages 分支或长期 cf 项目的必经步骤。使用支持该能力且核验过的版本（文档基线 4.102.0+）。在独立部署目录准备最小静态 assets 配置，name、compatibility_date、assets.directory 用实际值，无需业务脚本。检查产物后运行：

```text
npx wrangler deploy --temporary
```

执行前告知适用 Cloudflare 条款和隐私政策，用户完成 CLI/平台要求的同意步骤。不代勾注册表单或绕过验证。

已核对规则：
- 仅未认证环境支持 --temporary，已有 OAuth/API token/global key 会报错。不能注销、删除或隐藏用户凭据强行执行。独立环境只采用官方支持的隔离方法，否则回到长期路径。
- 静态文件最多 1,000 个，单个最多 5 MiB；超限先优化产物或走长期路径，不反复上传超限资源。
- Wrangler 处理 proof-of-work，返回预览 URL、认领 URL 和有效期。同一有效临时账号可在认领前更新。
- 须 60 分钟内完成认领，打开链接不算完成；以实际返回截止时间为准。超期删除临时账号和资源。
- 认领链接持有者可认领所有权；不能整体转发带 token 的输出至共享日志，不放进网页或宣传截图，只私下呈现给用户。
- 认领保留资源，不自动授权未来更新。正式 Wrangler 登录后核验资源所属账号，去掉 --temporary 更新。用户说已点击不等于认领已完成。
- 原临时项目继续 Wrangler，不立即迁移工具。登录会清除临时凭据缓存，因此先完成认领，再建立正式认证。

不承诺匿名永久托管。不愿认领时只交付会过期的预览；长期分享引导注册授权。
