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
                        className="flex flex-col gap-3"
                    >
                        {THEME_OPTIONS.map((option) => (
                            <label
                                key={option.value}
                                className="flex cursor-pointer items-start gap-3 rounded-md border border-line p-3 transition-colors hover:bg-card-hover has-data-checked:border-primary"
                            >
                                <RadioGroupItem value={option.value} className="mt-1" />
                                <span className="flex flex-col gap-0.5">
                                    <span className="text-sm font-medium">{option.label}</span>
                                    <span className="text-sm text-(--text-3)">
                                        {option.description}
                                    </span>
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
                            <div className="flex items-center justify-between gap-4 py-3">
                                <div className="flex flex-col gap-0.5">
                                    <Label htmlFor={`notify-${item.id}`}>{item.label}</Label>
                                    <span className="text-sm text-(--text-3)">{item.hint}</span>
                                </div>
                                <Switch id={`notify-${item.id}`} defaultChecked={index === 0} />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
                <Button variant="outline">取消</Button>
                <Button onClick={() => toast.success('设置已保存')}>保存</Button>
            </div>
        </PageContainer>
    );
}
