# 各平台 MCP 配置示例

把下面配置里的 `/绝对路径/seo-mcp-cn` 换成本机克隆后的真实路径。

## Claude Desktop

配置文件位置：
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "seo-mcp-cn": {
      "command": "node",
      "args": ["/绝对路径/seo-mcp-cn/dist/index.js"]
    }
  }
}
```

## Cursor

配置位置：Cursor Settings → MCP → Add new global MCP server，编辑 `~/.cursor/mcp.json`：

```json
{
  "mcpServers": {
    "seo-mcp-cn": {
      "command": "node",
      "args": ["/绝对路径/seo-mcp-cn/dist/index.js"]
    }
  }
}
```

## Claude Code

在项目根目录执行：

```bash
claude mcp add seo-mcp-cn -- node /绝对路径/seo-mcp-cn/dist/index.js
```

或用 Python/Node 方式：

```bash
claude mcp add seo-mcp-cn -- python3 -m seo_mcp_cn
```

## 用 npx 免克隆（发布到 npm 后可用）

```json
{
  "mcpServers": {
    "seo-mcp-cn": {
      "command": "npx",
      "args": ["-y", "seo-mcp-cn"]
    }
  }
}
```

配置完成后，重启对应客户端，即可对 AI 说：

> 帮我查一下 example.com 在百度的收录情况，并给一份中文 SEO 诊断。
