/**
 * SEO 工具函数集合
 * 核心差异化：百度收录查询（国际 MCP 工具都不做）+ 中文 SEO 分析
 */

export interface BaiduIndexResult {
  domain: string;
  estimatedIndex: number | null;
  source: string;
  note: string;
}

/**
 * 百度收录量估算
 * 通过解析百度 site: 查询结果页的"找到相关结果约X个"来估算收录量。
 * 说明：百度不开放官方收录量 API 给第三方，这是可行的近似方案。
 * 企业/付费用户可配置自己的百度搜索资源平台 API Token 获取精确数据。
 */
export async function queryBaiduIndex(domain: string): Promise<BaiduIndexResult> {
  const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/$/, "").split("/")[0];

  try {
    const url = `https://www.baidu.com/s?wd=site%3A${encodeURIComponent(cleanDomain)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return {
        domain: cleanDomain,
        estimatedIndex: null,
        source: "baidu-site-query",
        note: `百度返回 ${res.status}，可能是反爬限制。建议配置百度搜索资源平台 Token 获取精确数据。`,
      };
    }

    const html = await res.text();
    // 百度结果页格式："百度为您找到以下结果" 或 "找到相关结果约X个"
    const patterns = [
      /找到相关结果约?([\d,]+)个/,
      /相关结果约?([\d,]+)个/,
      /百度为您找到以下结果/,
    ];

    let estimatedIndex: number | null = null;
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        estimatedIndex = parseInt(match[1].replace(/,/g, ""), 10);
        break;
      }
    }

    // 检测是否被拦截
    if (/验证码|安全验证|百度安全验证/.test(html)) {
      return {
        domain: cleanDomain,
        estimatedIndex: null,
        source: "baidu-site-query",
        note: "触发百度安全验证，无法估算。这是公开查询的固有限制，付费版提供 Token 直连方案。",
      };
    }

    return {
      domain: cleanDomain,
      estimatedIndex,
      source: "baidu-site-query",
      note:
        estimatedIndex !== null
          ? "基于百度 site: 查询的估算值，与搜索资源平台的精确索引量可能有差异。"
          : "未解析到收录数，可能该域名收录极少或页面结构变化。",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "未知错误";
    return {
      domain: cleanDomain,
      estimatedIndex: null,
      source: "baidu-site-query",
      note: `查询失败：${message}`,
    };
  }
}

export interface SeoAdvice {
  category: string;
  advice: string;
  priority: "high" | "medium" | "low";
}

/**
 * 中文 SEO 诊断建议
 * 基于域名的通用SEO检查清单，结合中文搜索生态特点
 */
export function diagnoseSeo(domain: string, hasHttps: boolean): SeoAdvice[] {
  const cleanDomain = domain.replace(/^https?:\/\//, "").split("/")[0];
  const advice: SeoAdvice[] = [];

  if (!hasHttps) {
    advice.push({
      category: "技术SEO",
      advice: `${cleanDomain} 未启用 HTTPS。百度与 Google 均优先收录 HTTPS 站点，建议尽快配置 SSL 证书。`,
      priority: "high",
    });
  }

  advice.push({
    category: "百度收录",
    advice: `建议在百度搜索资源平台验证 ${cleanDomain} 所有权，开启「普通收录」主动推送，新页面可配置「快速收录」权限。`,
    priority: "high",
  });

  advice.push({
    category: "百度收录",
    advice: "确保 robots.txt 未屏蔽 Baiduspider，且核心内容可被服务端渲染（百度对 JS 渲染内容的抓取仍弱于 Google）。",
    priority: "medium",
  });

  advice.push({
    category: "内容策略",
    advice: "中文站点建议针对不同搜索引擎本地化：百度重视标题关键词前置、原创度与更新频率；Google 更重视 E-E-A-T 与外链质量。",
    priority: "medium",
  });

  advice.push({
    category: "数据监控",
    advice: "建议同时监控百度索引量、Google Search Console 展示/点击数据，两个引擎的流量来源需分开分析。",
    priority: "low",
  });

  return advice;
}

export interface GscQueryResult {
  configured: boolean;
  message: string;
  hint: string;
}

/**
 * Google Search Console 查询框架
 * 免费版：用户自带 OAuth Token（BYO token）
 * 订阅版：平台托管 OAuth，一键授权
 */
export function checkGscConfig(token?: string): GscQueryResult {
  if (!token) {
    return {
      configured: false,
      message: "未配置 Google OAuth Token。",
      hint: "免费版需自行提供 GSC OAuth Token；Pro 订阅版支持一键授权托管。",
    };
  }
  return {
    configured: true,
    message: "Google OAuth Token 已配置。",
    hint: "可查询点击、展示、CTR、平均排名等数据。",
  };
}
