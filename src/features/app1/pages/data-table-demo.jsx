/**
 * @file 数据表格示例页（DataTable Demo）
 * @description 演示 DataTable 的完整能力：搜索（客户端过滤）、列排序、分页、行选择与行操作。
 *              数据为本地 mock，不依赖后端，便于直接对照实现新列表页。
 */

import { useMemo, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import {
    Badge,
    Button,
    DataTable,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui';
import { PageContainer } from '@/components/layout/page-container.jsx';
import { PageHeader } from '@/components/layout/page-header.jsx';
import { SearchForm } from '@/components/common/search-form.jsx';
import { ConfirmDialog } from '@/components/common/confirm-dialog/index.jsx';

/** 状态筛选选项。 */
const STATUS_FILTERS = [
    { value: 'all', label: '全部状态' },
    { value: 'running', label: '运行中' },
    { value: 'stopped', label: '已停止' },
];

/** 生成 60 条 mock 记录。 */
const ROWS = Array.from({ length: 60 }, (_, index) => ({
    id: index + 1,
    name: `实例-${String(index + 1).padStart(3, '0')}`,
    region: ['华东', '华北', '华南'][index % 3],
    status: index % 4 === 0 ? 'stopped' : 'running',
    cpu: `${20 + (index % 60)}%`,
    owner: ['张三', '李四', '王五'][index % 3],
}));

/**
 * 数据表格示例页。
 * @returns {JSX.Element}
 */
export default function DataTableDemo() {
    const [keywordInput, setKeywordInput] = useState('');
    const [keyword, setKeyword] = useState('');
    const [status, setStatus] = useState('all');
    const [selected, setSelected] = useState({});
    const [pendingDelete, setPendingDelete] = useState(null);

    const filtered = useMemo(
        () =>
            ROWS.filter((row) => {
                const hitKeyword = keyword
                    ? `${row.name} ${row.owner}`.toLowerCase().includes(keyword.toLowerCase())
                    : true;
                const hitStatus = status === 'all' || row.status === status;
                return hitKeyword && hitStatus;
            }),
        [keyword, status]
    );

    const columns = useMemo(
        () => [
            { key: 'name', title: '名称', sortable: true },
            { key: 'region', title: '地域' },
            {
                key: 'status',
                title: '状态',
                sortable: false,
                render: (value) => (
                    <Badge variant={value === 'running' ? 'default' : 'outline'}>
                        {value === 'running' ? '运行中' : '已停止'}
                    </Badge>
                ),
            },
            {
                key: 'cpu',
                title: 'CPU 使用率',
                sortable: true,
                className: 'font-mono text-[13px] tabular-nums',
            },
            { key: 'owner', title: '负责人' },
            {
                key: 'action',
                title: '操作',
                sortable: false,
                render: (_value, row) => (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-xs" aria-label="更多操作" />}
                        >
                            <MoreHorizontal />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem>查看详情</DropdownMenuItem>
                            <DropdownMenuItem>调整配置</DropdownMenuItem>
                            <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setPendingDelete(row)}
                            >
                                删除
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ),
            },
        ],
        []
    );

    const selectedCount = Object.keys(selected).length;

    return (
        <PageContainer fluid>
            <PageHeader
                title="Data Table"
                description="搜索、排序、分页、行选择与行操作的组合示例。"
                actions={
                    selectedCount > 0 ? (
                        <Button variant="destructive" size="sm">
                            批量删除（{selectedCount}）
                        </Button>
                    ) : null
                }
            />

            <SearchForm
                onSearch={() => setKeyword(keywordInput.trim())}
                onReset={() => {
                    setKeywordInput('');
                    setKeyword('');
                    setStatus('all');
                }}
            >
                <div className="flex w-full flex-col gap-1.5 sm:w-64">
                    <label htmlFor="dt-keyword" className="text-sm text-(--text-2)">
                        关键字
                    </label>
                    <Input
                        id="dt-keyword"
                        value={keywordInput}
                        placeholder="名称或负责人"
                        onChange={(event) => setKeywordInput(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                                setKeyword(keywordInput.trim());
                            }
                        }}
                    />
                </div>
                <div className="flex w-full flex-col gap-1.5 sm:w-40">
                    <label htmlFor="dt-status" className="text-sm text-(--text-2)">
                        状态
                    </label>
                    <Select value={status} onValueChange={setStatus} items={STATUS_FILTERS}>
                        <SelectTrigger id="dt-status" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {STATUS_FILTERS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </SearchForm>

            <DataTable
                dataSource={filtered}
                columns={columns}
                rowKey="id"
                enableSorting
                enableRowSelection
                rowSelection={selected}
                onRowSelectionChange={setSelected}
                pageSize={10}
                empty="没有符合条件的实例"
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title="删除实例"
                description={
                    pendingDelete ? `确定删除「${pendingDelete.name}」吗？此操作不可撤销。` : ''
                }
                confirmText="删除"
                confirmVariant="destructive"
                onConfirm={() => setPendingDelete(null)}
            />
        </PageContainer>
    );
}
