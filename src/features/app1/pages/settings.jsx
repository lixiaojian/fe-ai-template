/**
 * @file 设置页示例（Settings）
 * @description 演示「表单 + 分区」的设置页版式：外观偏好、通知设置与账户信息。
 *              外观分区直接读写 useTheme，与顶栏的主题切换共享同一份状态。
 */

import { toast } from 'sonner';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Label,
    RadioGroup,
    RadioGroupItem,
    Separator,
    Switch,
} from '@/components/ui';
import { PageContainer } from '@/components/layout/page-container.jsx';
import { PageHeader } from '@/components/layout/page-header.jsx';
import { useTheme } from '@/hooks/use-theme.js';

/** 主题选项。 */
const THEME_OPTIONS = [
    { value: 'light', label: '浅色', description: '白底深字，适合明亮环境' },
    { value: 'dark', label: '深色', description: '深底浅字，适合暗光环境' },
    { value: 'system', label: '跟随系统', description: '随操作系统的深浅色设置自动切换' },
];

/** 主题预览面板的配色。这里是“另一个主题”的示意，故写死为两套固定值，不跟随当前主题。 */
const PREVIEW_PALETTE = {
    light: {
        bg: '#f5f7fb',
        surface: '#ffffff',
        line: '#e5e9f2',
        text: '#0f141c',
        brand: '#3860f4',
    },
    dark: { bg: '#070b12', surface: '#0d131d', line: '#1a2432', text: '#e8eef9', brand: '#4f74ff' },
};

/**
 * 主题预览缩略图：用固定的两套色值画出“深/浅”外观，避免预览跟随当前主题而看不出差别。
 * @param {Object} props - 组件属性。
 * @param {('light'|'dark'|'system')} props.value - 主题值。
 * @returns {JSX.Element}
 */
function ThemePreview({ value }) {
    const light = PREVIEW_PALETTE.light;
    const dark = PREVIEW_PALETTE.dark;

    /**
     * 画一块迷你界面。
     * @param {Object} palette - 该块使用的配色。
     * @returns {JSX.Element}
     */
    const panel = (palette) => (
        <span
            className="flex h-full flex-1 flex-col gap-1.5 p-2"
            style={{ background: palette.bg }}
        >
            <span className="h-1.5 w-1/2 rounded-full" style={{ background: palette.line }} />
            <span
                className="flex flex-1 flex-col justify-between rounded-sm p-1.5"
                style={{ background: palette.surface, border: `1px solid ${palette.line}` }}
            >
                <span
                    className="h-1 w-2/3 rounded-full"
                    style={{ background: palette.text, opacity: 0.55 }}
                />
                <span className="h-1.5 w-1/3 rounded-full" style={{ background: palette.brand }} />
            </span>
        </span>
    );

    return (
        <span
            className="flex h-20 overflow-hidden rounded-md border border-line"
            aria-hidden="true"
        >
            {value === 'system' ? (
                <>
                    {panel(light)}
                    {panel(dark)}
                </>
            ) : (
                panel(value === 'dark' ? dark : light)
            )}
        </span>
    );
}

/**
 * 设置页示例。
 * @returns {JSX.Element}
 */
export default function Settings() {
    const { preference, setTheme } = useTheme();

    return (
        <PageContainer>
            <PageHeader title="Settings" description="用户偏好与通知设置的版式示例。" />

            <Card>
                <CardHeader>
                    <CardTitle>外观</CardTitle>
                    <CardDescription>主题选择会立即生效并记住你的选择。</CardDescription>
                </CardHeader>
                <CardContent>
                    <RadioGroup
                        value={preference}
                        onValueChange={setTheme}
                        className="grid gap-3 sm:grid-cols-3"
                    >
                        {THEME_OPTIONS.map((option) => (
                            <label
                                key={option.value}
                                className="flex cursor-pointer flex-col gap-3 rounded-lg border border-line p-3 transition-colors hover:border-line-2 has-data-checked:border-brand has-data-checked:bg-brand/5"
                            >
                                <ThemePreview value={option.value} />
                                <span className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-medium">{option.label}</span>
                                    <RadioGroupItem value={option.value} />
                                </span>
                                <span className="text-xs text-(--text-3)">
                                    {option.description}
                                </span>
                            </label>
                        ))}
                    </RadioGroup>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>通知</CardTitle>
                    <CardDescription>选择希望接收的通知类型。</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    {[
                        { id: 'email', label: '邮件通知', hint: '重要事件通过邮件推送' },
                        { id: 'webhook', label: 'Webhook 通知', hint: '推送到自定义回调地址' },
                        { id: 'digest', label: '每日摘要', hint: '每天 9:00 汇总前一天的变化' },
                    ].map((item, index) => (
                        <div key={item.id}>
                            {index > 0 ? <Separator /> : null}
                            <div className="flex items-center justify-between gap-4 py-4">
                                <div className="flex flex-col gap-1">
                                    <Label htmlFor={`notify-${item.id}`}>{item.label}</Label>
                                    <span className="text-[13px] text-(--text-3)">{item.hint}</span>
                                </div>
                                <Switch id={`notify-${item.id}`} defaultChecked={index === 0} />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="flex justify-end gap-2 border-t border-line pt-5">
                <Button variant="outline">取消</Button>
                <Button onClick={() => toast.success('设置已保存')}>保存</Button>
            </div>
        </PageContainer>
    );
}
