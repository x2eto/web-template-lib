# 游戏工具与资料站模板（Astro）

独立的静态网站模板，复用工具入口、资料目录、筛选、详情、主题和 SEO，不预设具体游戏玩法。默认品牌 **Fieldkit**；地下城掉落、工作坊配方和不可兑换的奖励码均为原创虚构样本。

通用的是页面模式，而不是所有游戏规则：概率估算与材料规划各自维护类型、公式、数据和文案。资料页面不要求每个条目都有掉率、稀有度或地点。

## 开发与构建

Node.js ≥ 22.6，npm；项目独立维护 `package-lock.json`，不使用工作区或共享兄弟项目依赖。

```bash
npm install
npm run dev
npm test
npm run check
ALLOW_PLACEHOLDER_URL=1 npm run build
```

正式构建前在 `src/config/site.config.ts` 填入真实 `SITE.url`，再运行 `npm run build`。示例域名保护仍然保留；`ALLOW_PLACEHOLDER_URL=1` 只用于模板自检。输出 `dist/` 可部署到静态托管。

## 架构与修改入口

| 层 | 文件 | 职责 |
|---|---|---|
| 站点 | `src/config/site.config.ts` | 品牌、域名、样本修订时间、来源、主题色、可选分析配置 |
| 通用文案 | `src/config/copy.ts` | 首页、目录、详情、导航辅助及说明文字 |
| 导航 | `src/config/navigation.ts` | 顶层入口；从工具清单和集合自动生成页脚 |
| 集合契约 | `src/data/types.ts` | `CatalogCollection`、`CatalogEntry`、`CatalogField`，无玩法字段 |
| 集合装配 | `src/data/collections.ts` | 选择集合，定义字段、显示列、筛选维度，将玩法数据投影为展示内容 |
| 通用浏览 | `src/components/DataTable.astro`、`src/lib/catalog.ts` | 搜索、筛选、数值排序、URL 状态与格式化 |
| 工具清单 | `src/config/tools.ts` | 选用工具及其入口、说明和机制边界 |
| 概率模块 | `src/modules/probability/`、`src/lib/rng.ts`、`src/lib/curve.ts` | 预设、模块文案、独立尝试数学与曲线 |
| 材料模块 | `src/modules/crafting/`、`src/lib/crafting.ts` | 配方、模块文案、批次与库存计算 |
| 工具视图 | `RngCalculator.astro`、`MaterialsCalculator.astro` | 接收页面传入的预设/配方，不读取全站资料集合 |

依赖方向：**玩法数据 → 集合投影 → 通用资料页面**；**玩法数据 → 工具组件 → 纯计算函数**。工具不从展示文本中解析数值，目录和工具也不会分别维护两份概率或配方数量。

## 新增或替换资料集合

在 `src/data/collections.ts` 的 `COLLECTIONS` 中添加集合即可生成目录、详情、首页入口、页脚和 sitemap，不必写新的页面。数据规模增长后，可将各集合拆到单独数据文件，再在这里汇总。

```ts
{
  slug: 'characters',
  title: 'Characters',
  description: 'Your character reference.',
  fields: [
    { key: 'role', label: 'Role', filter: true },
    { key: 'health', label: 'Health', format: 'number' }
  ],
  columns: ['role', 'health'],
  entries: [
    {
      slug: 'scout',
      name: 'Scout',
      summary: 'A fictional character.',
      values: { role: 'Explorer', health: 120 }
    }
  ]
}
```

- `slug` 和字段 `key` 使用唯一、URL 安全的小写连字符标识；`name` 保留为条目名称排序键。
- 条目共有字段为 `slug/name/summary/values`；`description` 与工具 `actions` 可选。
- `values` 支持字符串、数值、布尔值，字段可以缺省；缺省列显示 `—`，详情不展示缺省字段。
- `fields` 定义详情字段，`columns` 选择其中用于列表的字段，名称列自动提供。空字段集合也可展示文字条目。
- `format` 支持 `text/number/percent/badge`，百分数保存为 0～1 的数值。徽章使用通用颜色，不绑定固定稀有度表。
- `filter: true` 的选项从当前集合自动提取，不需要维护单独的地点或稀有度枚举。
- URL 状态为 `q`、`f.<字段>`、`sort=<字段>:asc|desc`；刷新、前进后退会恢复，操作保留其他查询参数和 hash。
- 集合/条目文本按普通文字渲染，不支持注入 HTML。空集合保留页面并显示空态，不生成虚构条目。

可选工具操作形如 `{ tool: 'probability', label: 'Explore probability', params: { preset: 'sample-id' } }`。它只描述跳转，通用详情不嵌入或依赖该工具的公式。工具不在 `TOOLS` 清单中时，该操作不会渲染。

## 选择或新增工具

`src/config/tools.ts` 的 `TOOLS` 数组决定哪些工具生成路由并出现在首页、工具目录、页脚、说明页。移除条目即可不发布该工具，资料集合仍可独立保留，不需要运行时功能开关。

新增机制需要：

1. 新建自己的纯函数与测试、模块数据和文案、接收显式 props 的组件。
2. 在工具清单声明该工具及其真实机制边界。
3. 在 `src/pages/tools/[tool].astro` 增加组件分支及其数据输入。
4. 如需资料联动，在集合条目中添加 `actions`。

这是显式组合，不是插件平台或万能公式引擎；新增伤害、保底、循环生产等规则需要单独实现与核验，不能通过替换几个术语冒充支持。

### 概率计算

- 输入单次成功率（0～100%）、计划尝试次数（0～1,000,000），以及可选的每小时尝试次数。
- 假设每次独立、成功率固定，累计概率为 `1 - (1 - p)^n`；里程碑次数为 `ceil(log(1-c) / log(1-p))`。
- 使用 `log1p/expm1` 提高小概率计算稳定性；不再内置幸运公式、三模型或 50% 上限。
- 0% 不可能成功；100% 一次即成功；零次尝试不成功。空白或零速度不估时间。
- 样本仅是预设，可以改成自定义概率；没有保底、动态概率、互斥掉落表或条件倍率的模拟。

### 材料规划

- 输入配方、目标产出和当前材料库存；目标及库存均为 0～1,000,000 的整数。
- 批次为 `ceil(目标产出 / 每批产出)`；需求为 `批次 × 每批材料`；缺口为 `max(需求 - 库存, 0)`。
- 显示取整后的实际产出和剩余产物。切换配方清空材料库存并提示，不跨页面保存。
- 只算一层材料，不自动制作中间材料、不递归展开、不优化配方组合。

## 路由

| 路径 | 内容 |
|---|---|
| `/` | 工具任务入口与资料集合 |
| `/tools/` | 已选用工具目录 |
| `/tools/probability/` | 独立尝试概率工具，支持 `?preset=id` |
| `/tools/materials/` | 单层材料规划，支持 `?recipe=id` |
| `/database/` | 集合目录 |
| `/database/[collection]/` | 配置驱动的搜索、筛选、排序 |
| `/database/[collection]/[slug]/` | 配置驱动的字段详情、相关条目及可选工具入口 |
| `/about-data/` | 数据来源与各工具的规则边界 |
| `/404.html` | 缺失页面 |

这次模板架构调整不兼容旧 `/fish/`、`/rods/`、`/baits/`、`/enchants/`、`/codes/`、`/calculator/`、`/luck-calculator/` 路由；旧钓鱼数据和页面已移除，没有保留转发或兼容类型。若迁移的是已公开站点，应在托管层另行规划真实旧地址的重定向。

## 主题、SEO 与上线检查

- 保留连续冷灰底色、功能面板、响应式布局、键盘焦点和减少动效支持。
- 初次主题跟随系统，手动选择持久化到 `localStorage.theme`。
- 页面预渲染正文与默认计算结果；交互需要 JavaScript，URL 工具预选在客户端完成。
- 保留独立标题、description、canonical、OG、Twitter Card、详情 Article JSON-LD、sitemap、robots 与随主色生成的 favicon。
- 发布前替换品牌、样本、来源、验证日期及 `public/og.png`；示例修订日期不能当成真实游戏核验日期。
- `npm test` 覆盖概率/材料边界、集合契约、目录格式化与排序、玩法数据投影和工具移除后的链接解析。
- 运行 `npm run check` 和构建，并在浏览器检查实际使用流程、空结果、非法输入、移动端及主题。
- 广告与分析配置默认留空，未开启不会发布广告脚本；不自带账号、后端、实时游戏数据或兑换接口。
