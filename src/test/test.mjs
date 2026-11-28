/**
 * 功能测试：验证工具函数真实可用
 * 运行：node dist/test/test.mjs
 */
import { queryBaiduIndex, diagnoseSeo, checkGscConfig } from "../../dist/tools.js";

let passed = 0;
let failed = 0;

function check(name, condition, detail) {
  if (condition) {
    console.log(`  PASS  ${name}`);
    passed++;
  } else {
    console.log(`  FAIL  ${name} — ${detail || ""}`);
    failed++;
  }
}

console.log("\n=== seo-mcp-cn 功能测试 ===\n");

console.log("[1] SEO 诊断工具（纯本地逻辑，必然可用）");
const advice = diagnoseSeo("example.com", false);
check("返回建议列表", advice.length >= 4, `实际 ${advice.length} 条`);
check("HTTPS 建议优先级为高", advice[0].priority === "high", advice[0].priority);
check("包含百度收录建议", advice.some((a) => a.category === "百度收录"));

console.log("\n[2] GSC 配置检查（免费 vs 订阅转化点）");
const noToken = checkGscConfig(undefined);
check("无 Token 时标记未配置", noToken.configured === false);
const withToken = checkGscConfig("test-token");
check("有 Token 时标记已配置", withToken.configured === true);
check("无 Token 提示中包含订阅版", noToken.hint.includes("Pro"));

console.log("\n[3] 百度收录查询（真实网络调用）");
const baidu = await queryBaiduIndex("baidu.com");
check("返回域名", baidu.domain === "baidu.com", baidu.domain);
check("返回数据来源标注", baidu.source === "baidu-site-query");
check("有说明文字", baidu.note.length > 0);
console.log(`        实测结果：收录量 ${baidu.estimatedIndex ?? "未解析"}，说明：${baidu.note.slice(0, 60)}`);

console.log(`\n=== 结果：${passed} 通过 / ${failed} 失败 ===\n`);
process.exit(failed > 0 ? 1 : 0);
