/**
 * @file 空状态示例页
 * @description 演示 Empty 组件族在列表 / 搜索无结果 / 引导创建三类场景下的组合写法。
 */

import { Inbox, SearchX, Plus } from 'lucide-react';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui';
import { PageContainer } from '@/components/layout/page-container.jsx';
import { PageHeader } from '@/components/layout/page-header.jsx';

/**
 * 空状态示例页。
 * @returns {JSX.Element}
 */
export default function EmptyStateDemo() {
    return (
        <PageContainer>
            <PageHeader
                title="Empty State"
                description="空状态的三种常见写法：无数据、搜索无结果、引导创建。"
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>无数据</CardTitle>
                        <CardDescription>首次进入且后端返回空列表</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Empty>
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <Inbox />
                                </EmptyMedia>
                                <EmptyTitle>还没有任何记录</EmptyTitle>
                                <EmptyDescription>新建第一条记录后会显示在这里。</EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>搜索无结果</CardTitle>
                        <CardDescription>筛选条件过严时的提示，并给出清空入口</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Empty>
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <SearchX />
                                </EmptyMedia>
                                <EmptyTitle>没有匹配的结果</EmptyTitle>
                                <EmptyDescription>试试更换关键字或清空筛选条件。</EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <Button variant="outline" size="sm">
                                    清空筛选
                                </Button>
                            </EmptyContent>
                        </Empty>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>引导创建</CardTitle>
                        <CardDescription>把空状态当成下一步操作的入口</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Empty>
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <Plus />
                                </EmptyMedia>
                                <EmptyTitle>创建第一个项目</EmptyTitle>
                                <EmptyDescription>
                                    项目用于组织实例、成员与计费信息。
                                </EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <Button size="sm">新建项目</Button>
                            </EmptyContent>
                        </Empty>
                    </CardContent>
                </Card>
            </div>
        </PageContainer>
    );
}
