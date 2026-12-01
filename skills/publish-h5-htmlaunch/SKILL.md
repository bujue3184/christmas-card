---
name: publish-h5-htmlaunch
description: 通过 htmlaunch-mcp 将本地 HTML、静态 H5 或前端构建产物发布到用户本人 GitHub 账号下的 GitHub Pages，长期托管，返回 username.github.io 站点链接，支持原地更新与自定义域名。适用于已有 GitHub 账号、能完成一次浏览器授权的用户；无 GitHub 账号、或要求中国大陆稳定直连的场景不适用。
---

# H5 发布到 GitHub Pages（HTMLaunch）

让用户从本地文件得到真实可访问的 HTTPS 地址，站点落在用户自己的 GitHub 仓库，归用户所有。这是长期静态托管，不是临时预览。

供具备终端、文件操作和联网能力的 AI 使用。底层是 npm 包 htmlaunch-mcp（stdio MCP 服务器，API https://api.htmlaunch.com）。不依赖 gh CLI、Git 或其他 skill。Node.js 缺失时走官方安装流程。

## 硬边界（执行前告知用户）

- 必须有 GitHub 账号；首次发布需用户在浏览器完成一次 GitHub OAuth 授权，无法全程零协助。
- 登录会话有效期 7 天，约束的是更新站点用的 API 凭证；站点本身不随会话过期下线。
- github.io 在中国大陆直连不稳定（分地区/运营商）；交付前在用户网络实测，打不开就明说，不承诺稳定可达。
- 纯静态托管，无后端、数据库、服务端接口。

## 确定目标

- 检查用户指定文件与引用资源；不上传无关文件，不修改用户原文件。
- 站点名规则：小写字母/数字/连字符，首尾须字母数字。同名 deploy 即原地更新，换名即新建独立站点；已有站点沿用原名，不每次新建。
- 用户未指定站点名时按内容建议一个；目标有歧义先问，不猜测覆盖。

## 准备产物

1. 入口文件命名为 index.html，放入独立 staging 目录；只包含运行所需文件，检查敏感文件与目录外符号链接。
2. file_paths 只取文件名、目录结构会被拍平：单文件站用 file_paths 指向 staging/index.html 即可；多文件/含子目录资源必须改用 files 数组（path 写站点内相对路径，文本 utf-8、二进制 base64），否则相对引用断裂。
3. 收齐本地引用的图片/字体/脚本；CDN 引用可保留；本机绝对路径与 file:// 不能在公网运行。
4. 至少一个 .html 文件，否则工具拒绝。

## 驱动与授权

- 有 MCP 客户端：配置 command=npx、args=["-y","htmlaunch-mcp"] 直接调用工具。
- 无 MCP 客户端：用本 skill 的 scripts/mcp-call.mjs 以 stdio JSON-RPC 驱动，用法见 [发布参考](references/deployment.md)。
- 授权流程：account_info 检测登录 → 未登录调 sign_in（自动打开浏览器授权页）→ 用户本人完成 GitHub OAuth → 授权页显示一串会话 token → 调 set_token 提交完成登录。
- token 是凭据：只经工具参数传递，不写入脚本文件、日志、部署记录或任何交付物，不在回复中回显。会话由工具缓存于 ~/.htmlaunch/session.json，不手动读写其内容。
- 授权等待期间完成 staging 准备；不假定授权成功，不循环重试登录。

## 发布

- deploy_site：site_name +（html_content | file_paths | files）三选一，可选 commit_message。
- 逐字记录返回的 url 与 repoUrl；GitHub Pages 构建约 60–90 秒，期间 404 属正常。
- 失败先 site_status / list_sites 查站点是否已创建，避免重复建站；无明确恢复指示最多重试两次。
- delete_site 会永久删除 GitHub 仓库与站点，不可逆，必须用户明确确认后才执行。

## 验收与更新

- site_status 查可达性，再实际 GET 抓取核对内容特征（importmap、关键标记等）。平台会注入 favicon 与分享卡片，远端与本地非逐字节相同，比对关键标记而非全文件哈希。
- 在发布目录外保存无凭据记录：工具版本、账号、站点名、URL、仓库、产物路径、验证结果、更新命令。
- 更新：会话有效时同名 deploy_site 原地更新；会话过期先 sign_in + set_token 再更新。
- 自定义域名：set_custom_domain 返回 DNS 记录（CNAME/A），引导用户到域名商处配置，传播最长 24 小时。
- 交付：URL、长期定性、7 天会话说明、更新方式、用户网络下的直连实测结果。没有实发必须注明仅本地验证或方案。