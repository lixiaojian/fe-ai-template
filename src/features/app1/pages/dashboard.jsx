/**
 * @file Dashboard 示例页
 * @description 模板的首页示例：统计卡片 + 趋势图 + 活动列表。数据全部为本地 mock，
 *              用于演示设计系统在真实版式里的落地方式（卡片、图表配色、空/加载状态）。
 *              图表配色直接读 CSS 变量，切换主题时自动跟随，不需要在 JS 里写两套色值。
 */

import { useMemo } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    LabelList,
    ResponsiveContainer,
    Tooltip as ChartTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Activity, ArrowDownRight, ArrowUpRight, Users, Wallet, Zap } from 'lucide-react';
import { format, subDays } from 'date-fns';
import {
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Separator,
} from '@/components/ui';
import { PageContainer } from '@/components/layout/page-container.jsx';
import { PageHeader } from '@/components/layout/page-header.jsx';
import { useTheme } from '@/hooks/use-theme.js';

/** 近 14 天的访问趋势（mock）。 */
const TREND_DATA = Array.from({ length: 14 }, (_, index) => {
    const date = subDays(new Date(), 13 - index);
    // 用可复现的伪随机，避免每次 render 数字乱跳
    const wave = Math.sin(index / 2) * 12 + 48;
    return {
        date: format(date, 'MM-dd'),
        visits: Math.round(wave + (index % 3) * 6),
        orders: Math.round(wave / 2 + (index % 4) * 3),
    };
});

/** 渠道分布（mock）。 */
const CHANNEL_DATA = [
    { channel: '直接访问', value: 320 },
    { channel: '搜索引擎', value: 248 },
    { channel: '社交媒体', value: 176 },
    { channel: '邮件推送', value: 96 },
];

/** 最近活动（mock）。 */
const ACTIVITIES = [
    { id: 1, user: '张三', action: '新增了用户「李四」', time: '10 分钟前' },
    { id: 2, user: '王五', action: '修改了部门权限配置', time: '32 分钟前' },
    { id: 3, user: '赵六', action: '导出了本月账单明细', time: '1 小时前' },
    { id: 4, user: '张三', action: '关闭了 2 个告警工单', time: '3 小时前' },
];

/**
 * 统计卡片配置。
 * spark 是用于右下角迷你趋势线的固定序列，不随主题变化。
 */
const STATS = [
    {
        key: 'users',
        label: '活跃用户',
        value: '1,284',
        delta: '+12.4%',
        trend: 'up',
        icon: Users,
        spark: [42, 45, 43, 51, 49, 58, 62, 66],
    },
    {
        key: 'revenue',
        label: '本月支出',
        value: '¥86,320',
        delta: '+3.1%',
        trend: 'up',
        icon: Wallet,
        spark: [30, 34, 32, 36, 35, 38, 37, 41],
    },
    {
        key: 'requests',
        label: '接口调用',
        value: '2.4M',
        delta: '+18.7%',
        trend: 'up',
        icon: Zap,
        spark: [20, 26, 24, 33, 38, 36, 44, 52],
    },
    {
        key: 'uptime',
        label: '可用性',
        value: '99.97%',
        delta: '-0.01%',
        trend: 'down',
        icon: Activity,
        spark: [60, 62, 61, 64, 63, 62, 61, 60],
    },
];

/**
 * 读取当前主题下的图表配色。
 * CSS 变量在 JS 里需要通过 getComputedStyle 读取；theme 作为参数只为建立依赖关系，
 * 保证切换主题后重新取色，否则图表会停留在首次渲染时的那套颜色。
 * @param {('light'|'dark')} theme - 当前生效主题。
 * @returns {{brand: string, accent: string, line: string, text3: string, surface: string, muted: string}}
 */
function useChartPalette(theme) {
    return useMemo(() => {
        const fallback =
            theme === 'dark'
                ? {
                      brand: '#3860f4',
                      accent: '#22d3ee',
                      line: '#1a2432',
                      text3: '#7f8fa6',
                      surface: '#0d131d',
                      muted: '#141c29',
                  }
                : {
                      brand: '#3860f4',
                      accent: '#0891b2',
                      line: '#e5e9f2',
                      text3: '#5b6b80',
                      surface: '#ffffff',
                      muted: '#eef2f8',
                  };

        if (typeof window === 'undefined') {
            return fallback;
        }
        const styles = getComputedStyle(document.documentElement);
        const read = (name, fallbackValue) => styles.getPropertyValue(name).trim() || fallbackValue;
        return {
            brand: read('--c-brand', fallback.brand),
            accent: read('--c-accent', fallback.accent),
            line: read('--c-line', fallback.line),
            text3: read('--c-fg-3', fallback.text3),
            surface: read('--c-surface', fallback.surface),
            muted: read('--c-surface-2', fallback.muted),
        };
    }, [theme]);
}

/**
 * 迷你趋势线。
 * @param {Object} props - 组件属性。
 * @param {number[]} props.data - 数值序列。
 * @param {boolean} props.positive - 是否为上升趋势（决定颜色）。
 * @param {string} props.id - 渐变 id 前缀，同一页面内需唯一。
 * @returns {JSX.Element}
 */
function Sparkline({ data, positive, id }) {
    const width = 76;
    const height = 30;
    const pad = 2;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;

    const points = data.map((value, index) => {
        const x = pad + (index * (width - pad * 2)) / (data.length - 1);
        const y = height - pad - ((value - min) / span) * (height - pad * 2);
        return [x, y];
    });
    const line = points
        .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
        .join(' ');
    const area = `${line} L${width - pad},${height} L${pad},${height} Z`;
    const color = positive ? 'var(--success)' : 'var(--danger-text)';

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="shrink-0"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={area} fill={`url(#spark-${id})`} />
            <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * 图例圆点。
 * @param {Object} props - 组件属性。
 * @param {string} props.color - 颜色。
 * @param {string} props.children - 文案。
 * @returns {JSX.Element}
 */
function LegendItem({ color, children }) {
    return (
        <span className="inline-flex items-center gap-1.5 text-xs text-(--text-2)">
            <span
                className="size-2 rounded-full"
                style={{ background: color }}
                aria-hidden="true"
            />
            {children}
        </span>
    );
}

/**
 * Dashboard 示例页。
 * @returns {JSX.Element}
 */
export default function Dashboard() {
    const { theme } = useTheme();
    const palette = useChartPalette(theme);

    const tooltipStyle = {
        background: palette.surface,
        border: `1px solid ${palette.line}`,
        borderRadius: 8,
        fontSize: 12,
        boxShadow: '0 8px 24px rgb(15 23 42 / 0.12)',
        padding: '8px 10px',
    };

    return (
        <PageContainer>
            <PageHeader
                title="Dashboard"
                description="模板首页示例：统计指标、趋势图与活动列表的版式参考。"
                actions={
                    <Button variant="outline" size="sm">
                        导出报表
                    </Button>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {STATS.map((stat) => {
                    const positive = stat.trend === 'up';
                    return (
                        <Card key={stat.key} className="transition-shadow hover:ring-line-2">
                            {/* CardHeader 是 grid，图标走 CardAction 才会落到右上角 */}
                            <CardHeader>
                                <CardDescription className="text-[13px] font-medium text-(--text-2)">
                                    {stat.label}
                                </CardDescription>
                                <CardAction>
                                    <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-(--text-3)">
                                        <stat.icon className="size-4" aria-hidden="true" />
                                    </span>
                                </CardAction>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-end justify-between gap-3">
                                    <div className="flex flex-col gap-2">
                                        <span className="text-[30px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                                            {stat.value}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs">
                                            {positive ? (
                                                <ArrowUpRight
                                                    className="size-3.5 text-success"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <ArrowDownRight
                                                    className="size-3.5 text-danger-text"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span
                                                className={
                                                    positive
                                                        ? 'font-medium text-success tabular-nums'
                                                        : 'font-medium text-danger-text tabular-nums'
                                                }
                                            >
                                                {stat.delta}
                                            </span>
                                            <span className="text-(--text-3)">较上月</span>
                                        </span>
                                    </div>
                                    <Sparkline
                                        data={stat.spark}
                                        positive={positive}
                                        id={stat.key}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle>访问趋势</CardTitle>
                        <CardDescription>近 14 天的访问量与下单量</CardDescription>
                        <CardAction>
                            <div className="flex items-center gap-3">
                                <LegendItem color={palette.brand}>访问量</LegendItem>
                                <LegendItem color={palette.accent}>下单量</LegendItem>
                            </div>
                        </CardAction>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={TREND_DATA} margin={{ top: 8, right: 8, left: 0 }}>
                                <defs>
                                    <linearGradient id="visits" x1="0" y1="0" x2="0" y2="1">
                                        <stop
                                            offset="0%"
                                            stopColor={palette.brand}
                                            stopOpacity={0.32}
                                        />
                                        <stop
                                            offset="100%"
                                            stopColor={palette.brand}
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                    <linearGradient id="orders" x1="0" y1="0" x2="0" y2="1">
                                        <stop
                                            offset="0%"
                                            stopColor={palette.accent}
                                            stopOpacity={0.22}
                                        />
                                        <stop
                                            offset="100%"
                                            stopColor={palette.accent}
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    vertical={false}
                                    stroke={palette.line}
                                    strokeDasharray="4 4"
                                />
                                <XAxis
                                    dataKey="date"
                                    stroke={palette.text3}
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    fontSize={12}
                                />
                                <YAxis
                                    stroke={palette.text3}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                    width={36}
                                />
                                <ChartTooltip
                                    cursor={{ stroke: palette.line, strokeWidth: 1 }}
                                    contentStyle={tooltipStyle}
                                    labelStyle={{ color: palette.text3, marginBottom: 4 }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="visits"
                                    name="访问量"
                                    stroke={palette.brand}
                                    strokeWidth={2}
                                    fill="url(#visits)"
                                    activeDot={{ r: 4, strokeWidth: 0 }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="orders"
                                    name="下单量"
                                    stroke={palette.accent}
                                    strokeWidth={2}
                                    fill="url(#orders)"
                                    activeDot={{ r: 4, strokeWidth: 0 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>渠道分布</CardTitle>
                        <CardDescription>本月各来源的访问占比</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={CHANNEL_DATA}
                                layout="vertical"
                                margin={{ top: 4, right: 40, left: 0 }}
                            >
                                <CartesianGrid
                                    horizontal={false}
                                    stroke={palette.line}
                                    strokeDasharray="4 4"
                                />
                                <XAxis
                                    type="number"
                                    stroke={palette.text3}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="channel"
                                    stroke={palette.text3}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                    width={72}
                                />
                                <ChartTooltip
                                    cursor={{ fill: palette.muted }}
                                    contentStyle={tooltipStyle}
                                />
                                <Bar
                                    dataKey="value"
                                    name="访问量"
                                    fill={palette.brand}
                                    radius={[0, 6, 6, 0]}
                                    barSize={18}
                                >
                                    <LabelList
                                        dataKey="value"
                                        position="right"
                                        fill={palette.text3}
                                        fontSize={12}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>最近活动</CardTitle>
                    <CardDescription>团队成员的近期操作记录</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="flex flex-col">
                        {ACTIVITIES.map((item, index) => (
                            <li key={item.id}>
                                {index > 0 ? <Separator /> : null}
                                <div className="flex items-center gap-3 py-3">
                                    <span
                                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-(--text-2)"
                                        aria-hidden="true"
                                    >
                                        {item.user.slice(0, 1)}
                                    </span>
                                    <span className="min-w-0 flex-1 text-sm">
                                        <span className="font-medium">{item.user}</span>
                                        <span className="text-(--text-2)"> {item.action}</span>
                                    </span>
                                    <span className="shrink-0 font-mono text-[11px] text-(--text-3)">
                                        {item.time}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </PageContainer>
    );
}
