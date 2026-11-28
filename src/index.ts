#!/usr/bin/env node
/**
 * seo-mcp-cn — 面向中文站长的 SEO 数据 MCP Server
 *
 * 差异化：国际 GSC MCP 工具（Advanced GSC、GSC Wizard 等 9+ 家）全部只做 Google，
 * 本工具是全球少数支持「百度收录查询」的 MCP Server，中文原生输出。
 *
 * 商业模式：开源核心（本文件，MIT + Commons Clause，禁止商业转售）+ 订阅制云服务（托管 OAuth / 精确百度数据 / 历史趋势）
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { queryBaiduIndex, diagnoseSeo, checkGscConfig } from "./tools.js";

const server = new McpServer({
  name: "seo-mcp-cn",
  version: "0.1.0",
});

// 工具 1：百度收录查询（核心差异化）
server.tool(
  "baidu_index",
  "查询网站在百度的收录量估算。这是国际 SEO MCP 工具都不提供的中文搜索生态数据。",
  { domain: z.string().describe("要查询的域名，如 example.com") },
  async ({ domain }) => {
    const result = await queryBaiduIndex(domain);
    const indexText =
      result.estimatedIndex !== null
        ? `约 ${result.estimatedIndex.toLocaleString("zh-CN")} 个`
        : "无法估算";

    return {
      content: [
        {
          type: "text" as const,
          text: [
            `【百度收录查询】${result.domain}`,
            `估算收录量：${indexText}`,
            `数据来源：${result.source}`,
            `说明：${result.note}`,
            "",
            "提示：需要精确的百度索引量数据？订阅 Pro 版可接入百度搜索资源平台官方 Token。",
          ].join("\n"),
        },
      ],
    };
  }
);

// 工具 2：中文 SEO 诊断
server.tool(
  "seo_diagnose",
  "针对中文搜索引擎（百度+Google）的 SEO 诊断建议，给出可执行的优化清单。",
  {
    domain: z.string().describe("要诊断的域名"),
    hasHttps: z.boolean().describe("站点是否已启用 HTTPS"),
  },
  async ({ domain, hasHttps }) => {
    const advice = diagnoseSeo(domain, hasHttps);
    const priorityLabel = { high: "高", medium: "中", low: "低" };

    const text = [
      `【中文 SEO 诊断】${domain}`,
      "",
      ...advice.flatMap((a, i) => [
        `${i + 1}. [${priorityLabel[a.priority]}优先级] ${a.category}`,
        `   ${a.advice}`,
      ]),
    ].join("\n");

    return { content: [{ type: "text" as const, text }] };
  }
);

// 工具 3：GSC 配置检查（免费 vs 订阅的转化点）
server.tool(
  "gsc_status",
  "检查 Google Search Console 数据接入状态，说明免费版与订阅版的区别。",
  { token: z.string().optional().describe("可选的 Google OAuth Token") },
  async ({ token }) => {
    const result = checkGscConfig(token);
    return {
      content: [
        {
          type: "text" as const,
          text: [
            "【Google Search Console 状态】",
            result.message,
            result.hint,
            "",
            "套餐对比：",
            "- 免费版：自带 OAuth Token，本地运行，百度估算查询",
            "- Pro 版（¥49/月）：托管 OAuth 一键授权、精确百度索引量、历史趋势、多站点管理",
          ].join("\n"),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // MCP 协议要求日志输出到 stderr，stdout 保留给协议
  console.error("seo-mcp-cn v0.1.0 已启动（stdio 模式）");
}

main().catch((err) => {
  console.error("启动失败：", err);
  process.exit(1);
});
