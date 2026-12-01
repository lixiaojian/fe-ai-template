/**
 * @file 组件展示页（Components）
 * @description 集中展示项目内置的 shadcn/ui 组件与各自的状态，作为选型与用法的速查页。
 *              每一块都只展示「当前项目已封装、可直接使用」的组件，不列未安装的组件。
 */

import { toast } from 'sonner';
import {
    Badge,
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Checkbox,
    Input,
    Label,
    Progress,
    RadioGroup,
    RadioGroupItem,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Separator,
    Skeleton,
    Switch,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Textarea,
} from '@/components/ui';
import { PageContainer } from '@/components/layout/page-container.jsx';
import { PageHeader } from '@/components/layout/page-header.jsx';
import { ErrorState } from '@/components/common/error-state.jsx';
import { LoadingState } from '@/components/common/loading-state.jsx';

/** 状态选项。 */
const SIZE_OPTIONS = [
    { value: 'sm', label: '小' },
    { value: 'md', label: '中' },
    { value: 'lg', label: '大' },
];

/**
 * 单个组件分区。
 * @param {Object} props - 组件属性。
 * @param {string} props.title - 分区标题。
 * @param {string} [props.description] - 分区说明。
 * @param {React.ReactNode} props.children - 展示内容。
 * @returns {JSX.Element}
 */
function Section({ title, description, children }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                {description ? <CardDescription>{description}</CardDescription> : null}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {children}
                <Separator />
            </CardContent>
        </Card>
    );
}

/**
 * 组件展示页。
 * @returns {JSX.Element}
 */
export default function ComponentsShowcase() {
    return (
        <PageContainer>
            <PageHeader
                title="Components"
                description="项目已封装的组件与典型状态。新增页面时优先从这里挑组合方式。"
            />

            <Section title="Button" description="6 种变体 × 6 种尺寸，支持禁用与 loading 文案。">
                <div className="flex flex-wrap items-center gap-2">
                    <Button>主要按钮</Button>
                    <Button variant="secondary">次要按钮</Button>
                    <Button variant="outline">描边按钮</Button>
                    <Button variant="ghost">幽灵按钮</Button>
                    <Button variant="destructive">危险操作</Button>
                    <Button variant="link">链接按钮</Button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button size="lg" variant="outline">
                        大
                    </Button>
                    <Button variant="outline">中</Button>
                    <Button size="sm" variant="outline">
                        小
                    </Button>
                    <Button variant="outline" disabled>
                        禁用
                    </Button>
                </div>
            </Section>

            <Section title="Badge" description="状态与标签，默认 / 次级 / 描边 / 危险。">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge>默认</Badge>
                    <Badge variant="secondary">次级</Badge>
                    <Badge variant="outline">描边</Badge>
                    <Badge variant="destructive">危险</Badge>
                </div>
            </Section>

            <Section
                title="表单控件"
                description="Input / Textarea / Select / Checkbox / Switch / RadioGroup。"
            >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="demo-input">输入框</Label>
                        <Input id="demo-input" placeholder="请输入内容" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="demo-select">下拉选择</Label>
                        <Select items={SIZE_OPTIONS} defaultValue="md">
                            <SelectTrigger id="demo-select" className="w-full">
                                <SelectValue placeholder="请选择" />
                            </SelectTrigger>
                            <SelectContent>
                                {SIZE_OPTIONS.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                        <Label htmlFor="demo-textarea">多行文本</Label>
                        <Textarea id="demo-textarea" rows={3} placeholder="请输入描述" />
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-6">
                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox defaultChecked /> 勾选项
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <Switch defaultChecked /> 开关
                    </label>
                    <RadioGroup defaultValue="md" className="flex gap-4">
                        {SIZE_OPTIONS.map((option) => (
                            <label key={option.value} className="flex items-center gap-2 text-sm">
                                <RadioGroupItem value={option.value} />
                                {option.label}
                            </label>
                        ))}
                    </RadioGroup>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" onClick={() => toast.success('操作成功')}>
                        成功提示
                    </Button>
                    <Button variant="outline" onClick={() => toast.error('操作失败')}>
                        错误提示
                    </Button>
                </div>
            </Section>

            <Section title="反馈状态" description="加载中、错误态与骨架屏。">
                <Tabs defaultValue="loading">
                    <TabsList>
                        <TabsTrigger value="loading">加载中</TabsTrigger>
                        <TabsTrigger value="error">错误态</TabsTrigger>
                        <TabsTrigger value="skeleton">骨架屏</TabsTrigger>
                    </TabsList>
                    <TabsContent value="loading">
                        <LoadingState />
                    </TabsContent>
                    <TabsContent value="error">
                        <ErrorState
                            description="请求超时，请检查网络后重试。"
                            onRetry={() => toast.info('已触发重试')}
                        />
                    </TabsContent>
                    <TabsContent value="skeleton" className="flex flex-col gap-2">
                        <Skeleton className="h-6 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                    </TabsContent>
                </Tabs>
            </Section>

            <Section title="进度" description="进度条用于长任务的完成度展示；传 null 为不确定态。">
                <Progress value={62} />
            </Section>
        </PageContainer>
    );
}
