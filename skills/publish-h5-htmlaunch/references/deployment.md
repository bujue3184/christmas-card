# 发布与授权参考（htmlaunch-mcp）

核对日期：2026-12-01。基于 htmlaunch-mcp v1.2.1 源码（server.js）与当日实际部署验证。规则和包版本会变动，执行时以已安装版本源码和 tools/list 返回为准。

## 安装与驱动

```text
npm install -g htmlaunch-mcp        # 或每次 npx -y htmlaunch-mcp@1.2.1
node scripts/mcp-call.mjs list_tools          # 列出工具与真实 schema
node scripts/mcp-call.mjs account_info        # 检测登录态
```

- 无 MCP 客户端时用本 skill 的 scripts/mcp-call.mjs：spawn 服务器 → initialize → notifications/initialized → tools/call，newline-delimited JSON-RPC over stdio。
- Windows PowerShell 传 JSON 参数注意引号转义；复杂参数建议先写入临时 json 文件再 `node mcp-call.mjs deploy_site (Get-Content -Raw args.json)`，用完删除该临时文件（若含 token 则必须删除）。
- 有 MCP 客户端（Claude Code 等）：`claude mcp add htmlaunch -- npx -y htmlaunch-mcp`。

## 工具清单（v1.2.1 实测 schema）

| 工具 | 参数 | 说明 |
| --- | --- | --- |
| sign_in | 无 | 返回授权 URL 并自动开浏览器；已登录则直接返回账号 |
| set_token | token（纯小写十六进制串） | 提交授权页显示的会话 token，验证后缓存登录 |
| deploy_site | site_name 必填；html_content / file_paths / files 三选一；commit_message 可选 | 建站或同名原地更新 |
| list_sites | 无 | 列出已部署站点（名称/URL/仓库/更新时间） |
| site_status | site_name | HEAD 探测；404=Pages 还在构建 |
| get_deploy_url | site_name | 返回 https://用户名.github.io/站点名/ |
| set_custom_domain | site_name, domain | 返回需配置的 DNS 记录（CNAME 或 A） |
| account_info | 无 | 当前登录账号与会话状态 |
| delete_site | site_name | 不可逆：删除 GitHub 仓库与站点，须用户明确确认 |
| sign_out | 无 | 退出登录并清除本地会话 |

deploy_site 三种内容输入：
- html_content：完整 HTML 字符串，落为 index.html。适合对话中刚生成的页面。
- file_paths：绝对路径数组。源码只取 basename，目录结构被拍平；仅适合单文件或全部资源平铺根目录的站。
- files：[{path:"站点内相对路径", content:"文本或base64", encoding:"utf-8"|"base64"}]。多文件/子目录站的正确方式。

## 授权流程（sign_in + set_token）

1. account_info：已登录直接复用；会话过期会自动清除。
2. sign_in：打开 https://api.htmlaunch.com/auth/login?redirect=show ，用户本人完成 GitHub OAuth（无账号需先注册）。
3. 授权完成后页面显示一串会话 token，用户复制交给 AI。
4. set_token 提交：经 /auth/me 验证后缓存到 ~/.htmlaunch/session.json（token/username/avatarUrl/savedAt）。
5. 会话有效期 7 天（README 口径）。过期只影响后续 API 调用，已部署站点不受影响；重新 sign_in + set_token 即可恢复。

凭据纪律：token 只经工具参数传递；不写入脚本、日志、部署记录、交付物；不在回复回显；含 token 的临时文件用完即删。

## 已知坑（源码/实测确认）

- file_paths 拍平目录：staging 里 assets/logo.png 经 file_paths 上传会变成根目录 logo.png，页面相对引用断裂。多文件站用 files 数组。
- 入口命名：用 index.html 作入口最稳；工具要求至少一个 .html/.htm。
- 平台注入：远端页面 <head> 被注入 favicon 与社交分享卡片（标记 <!-- htmlaunch:enhanced:v2 -->），验收比对关键标记，不要做全文件哈希比对。
- 构建延迟：deploy 成功 ≠ 立即可访问，Pages 构建 60–90 秒；site_status 返回 404 先等待再查，不要误判失败重复 deploy。
- NOT_SIGNED_IN：任何工具返回未登录时走 sign_in + set_token，不要循环重试原调用。
- 站点名正则：^[a-z0-9][a-z0-9-]*[a-z0-9]$ 或单字符 ^[a-z0-9]$；不合规直接校验失败。
- 国内直连：github.io 分地区/运营商不稳定；交付前在用户当前网络实际 GET 验证，失败如实说明。

## 验收与记录模板

- 验证：site_status 可达 + 实际 GET 200 + 关键内容标记比对（如 importmap 原文、特征 DOM 属性）。
- 记录（无凭据）：日期时间、工具与版本、Node 版本、GitHub 账号、site_name、URL、repoUrl、staging 路径与源文件哈希、验证结果、更新命令。
- 更新命令：会话有效 → 同名 deploy_site；会话过期 → sign_in + set_token 后同名 deploy_site。