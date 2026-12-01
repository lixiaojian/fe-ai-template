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
    ResponsiveContainer,
    Tooltip as ChartTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Activity, ArrowUpRight, Users, Wallet, Zap } from 'lucide-react';
import { format, subDays } from 'date-fns';
import {
    Badge,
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

/** 统计卡片配置。 */
const STATS = [
    { key: 'users', label: '活跃用户', value: '1,284', delta: '+12.4%', icon: Users },
    { key: 'revenue', label: '本月支出', value: '¥ 86,320', delta: '+3.1%', icon: Wallet },
    { key: 'requests', label: '接口调用', value: '2.4M', delta: '+18.7%', icon: Zap },
    { key: 'uptime', label: '可用性', value: '99.97%', delta: '-0.01%', icon: Activity },
];

/**
 * 读取当前主题下的图表配色。
 * CSS 变量在 JS 里需要通过 getComputedStyle 读取；theme 作为参数只为建立依赖关系，
 * 保证切换主题后重新取色，否则图表会停留在首次渲染时的那套颜色。
 * @param {('light'|'dark')} theme - 当前生效主题。
 * @returns {{brand: string, line: string, text3: string, surface: string}}
 */
function useChartPalette(theme) {
    return useMemo(() => {
        // CSS 变量读不到时（如 SSR 或样式尚未注入）按主题给一组兜底色值，
        // 因此 theme 在函数体内是真实使用的，而不是仅用来触发重算。
        const fallback =
            theme === 'dark'
                ? { brand: '#3860f4', line: '#2e2e2e', text3: '#8b8b8b', surface: '#1a1a1a' }
                : { brand: '#3860f4', line: '#e4e6eb', text3: '#5f6773', surface: '#ffffff' };

        if (typeof window === 'undefined') {
            return fallback;
        }
        const styles = getComputedStyle(document.documentElement);
        return {
            brand: styles.getPropertyValue('--c-brand').trim() || fallback.brand,
            line: styles.getPropertyValue('--c-line').trim() || fallback.line,
            text3: styles.getPropertyValue('--c-fg-3').trim() || fallback.text3,
            surface: styles.getPropertyValue('--c-surface').trim() || fallback.surface,
        };
    }, [theme]);
}

/**
 * Dashboard 示例页。
 * @returns {JSX.Element}
 */
export default function Dashboard() {
    const { theme } = useTheme();
    const palette = useChartPalette(theme);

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
                {STATS.map((stat) => (
                    <Card key={stat.key}>
                        {/* CardHeader 是 grid，图标走 CardAction 才会落到右上角 */}
                        <CardHeader>
                            <CardDescription>{stat.label}</CardDescription>
                            <CardAction>
                                <stat.icon className="size-4 text-(--text-3)" aria-hidden="true" />
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex items-baseline gap-2">
                            <span className="text-2xl font-semibold tracking-tight">
                                {stat.value}
                            </span>
                            <Badge variant="secondary" className="gap-0.5">
                                <ArrowUpRight className="size-3" aria-hidden="true" />
                                {stat.delta}
                            </Badge>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle>访问趋势</CardTitle>
                        <CardDescription>近 14 天的访问量与下单量</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={TREND_DATA}>
                                <defs>
                                    <linearGradient id="visits" x1="0" y1="0" x2="0" y2="1">
                                        <stop
                                            offset="0%"
                                            stopColor={palette.brand}
                                            stopOpacity={0.4}
                                        />
                                        <stop
                                            offset="100%"
                                            stopColor={palette.brand}
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke={palette.line} strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    stroke={palette.text3}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                />
                                <YAxis
                                    stroke={palette.text3}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                    width={32}
                                />
                                <ChartTooltip
                                    contentStyle={{
                                        background: palette.surface,
                                        border: `1px solid ${palette.line}`,
                                        borderRadius: 0,
                                        fontSize: 12,
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="visits"
                                    name="访问量"
                                    stroke={palette.brand}
                                    strokeWidth={2}
                                    fill="url(#visits)"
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
                            <BarChart data={CHANNEL_DATA} layout="vertical">
                                <CartesianGrid stroke={palette.line} strokeDasharray="3 3" />
                                <XAxis type="number" stroke={palette.text3} fontSize={12} />
                                <YAxis
                                    type="category"
                                    dataKey="channel"
                                    stroke={palette.text3}
                                    fontSize={12}
                                    width={72}
                                />
                                <ChartTooltip
                                    contentStyle={{
                                        background: palette.surface,
                                        border: `1px solid ${palette.line}`,
                                        borderRadius: 0,
                                        fontSize: 12,
                                    }}
                                />
                                <Bar
                                    dataKey="value"
                                    name="访问量"
                                    fill={palette.brand}
                                    radius={0}
                                />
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
                                <div className="flex items-center justify-between gap-4 py-3">
                                    <span className="text-sm">
                                        <span className="font-medium">{item.user}</span>
                                        <span className="text-(--text-2)"> {item.action}</span>
                                    </span>
                                    <span className="shrink-0 text-xs text-(--text-3)">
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
