# seo-mcp-cn

> 面向中文站长的 SEO 数据 MCP 工具 —— 全球少数支持「百度收录查询」的 MCP Server。

国际上的 SEO MCP 工具（Advanced GSC、GSC Wizard、Search Console MCP 等 9+ 家）全部只做 Google，没有一个碰中文搜索生态。本工具是中文原生、支持百度的差异化产品。

## 为什么做这个

调研发现了一个真实缝隙：
- Advanced GSC MCP 用 391 粉丝做到 $4.9K MRR / 130 订阅（Stripe 核验）—— 证明"SEO 数据 MCP + 订阅"模式成立
- 9 个国际竞品全部只做 Google，没有一家支持百度
- 中文站长真正关心百度收录，这是刚性痛点

## 三个工具

| 工具 | 功能 | 差异化 |
|---|---|---|
| `baidu_index` | 查询百度收录量估算 | 国际工具都不做的中文搜索数据 |
| `seo_diagnose` | 中文 SEO 诊断建议 | 结合百度+Google 双引擎的本地化建议 |
| `gsc_status` | GSC 接入状态检查 | 免费版/订阅版转化点 |

## 快速开始

```bash
# 安装
npm install

# 构建
npm run build

# 在 Claude Desktop / Cursor / Claude Code 中配置
# 在 MCP 配置文件中加入：
{
  "mcpServers": {
    "seo-mcp-cn": {
      "command": "node",
      "args": ["/绝对路径/seo-mcp-cn/dist/index.js"]
    }
  }
}

# 运行测试（9 项）
npm test
```

各平台（Claude Desktop / Cursor / Claude Code）的详细配置示例见 [`examples/README.md`](examples/README.md)。

配置后，可以直接对 AI 说："帮我查一下 example.com 在百度的收录情况"。

## 商业模式

- **开源核心（本仓库，MIT + Commons Clause）**：本地运行、自带 Token、百度估算查询 —— 个人/内部使用永久免费，禁止商业转售
- **Pro 订阅（¥49/月）**：托管 OAuth 一键授权、精确百度索引量（Token 直连）、历史趋势、多站点管理

## 已知限制（诚实说明）

百度不开放官方收录量 API 给第三方，公开 `site:` 查询会触发安全验证。**实测已触发**。这正是订阅版的价值：付费用户提供自己的百度搜索资源平台 Token 后可获得精确数据。

## 状态

MVP v0.1.0 — 代码已完成并验证：
- MCP 协议握手验证通过
- 3 个工具正确注册
- 端到端工具调用测试通过（9/9）
- 编译构建通过

发布进度见 [`发布清单.md`](发布清单.md)。当前卡点：GitHub Token 授权（一次），之后 push / npm 发布 / 落地页由我推进。

## License

MIT + Commons Clause 1.0 —— 个人及内部使用永久免费，禁止商业转售 / 基于本软件提供付费服务。商用请联系作者获取授权。详见 [LICENSE](LICENSE)。
