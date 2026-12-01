# 组件清单

按目录分三类：`ui`（纯展示）、`common`（跨业务）、`layout`（页面骨架）。
所有组件从统一入口引用：`import { Button, DataTable } from '@/components/ui'`。

---

## ui 组件

### Button

按钮。

```jsx
import { Button } from '@/components/ui';

<Button>保存</Button>
<Button variant="outline" size="sm">取消</Button>
<Button variant="destructive" disabled>删除</Button>
```

| Prop      | 类型                                                              | 默认      | 说明                           |
| --------- | ----------------------------------------------------------------- | --------- | ------------------------------ |
| `variant` | `default \| secondary \| outline \| ghost \| destructive \| link` | `default` | 样式变体                       |
| `size`    | `default \| sm \| lg \| icon \| icon-xs \| icon-sm`               | `default` | 尺寸                           |
| `render`  | `ReactElement`                                                    | —         | 替换底层元素（如渲染为 `<a>`） |

**不适用**：需要跳转时优先用 `render={<Link />}` 保持语义与键盘行为，不要包一层 `onClick` 做导航。

### Badge

状态与轻量标签。

```jsx
<Badge>默认</Badge>
<Badge variant="outline">已停止</Badge>
```

变体：`default` / `secondary` / `outline` / `destructive` / `ghost` / `link`。

### Input / Textarea

文本输入。背景走 `bg-soft`，占位符颜色已内置。

```jsx
<Input placeholder="请输入" />
<Textarea rows={3} placeholder="描述" />
```

**不适用**：需要校验展示时用 `Form.Item` 包裹，不要自己拼错误文案。

### Select

下拉选择。

```jsx
<Select items={OPTIONS} value={value} onValueChange={setValue}>
    <SelectTrigger>
        <SelectValue placeholder="请选择" />
    </SelectTrigger>
    <SelectContent>
        {OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
                {o.label}
            </SelectItem>
        ))}
    </SelectContent>
</Select>
```

`items` 让 `SelectValue` 能把值显示成文案；不传则显示原始值。

### Checkbox / Switch / RadioGroup

受控或非受控均可，常用于 `Form.Item`。

```jsx
<label className="flex items-center gap-2 text-sm">
    <Checkbox defaultChecked /> 勾选
</label>
```

### Tabs

```jsx
<Tabs defaultValue="a">
    <TabsList>
        <TabsTrigger value="a">A</TabsTrigger>
    </TabsList>
    <TabsContent value="a">内容</TabsContent>
</Tabs>
```

### Dialog / Drawer

模态层，Portal 到 body。

```jsx
<Dialog open={open} onOpenChange={setOpen}>
    <DialogContent>
        <DialogHeader>
            <DialogTitle>标题</DialogTitle>
            <DialogDescription>说明</DialogDescription>
        </DialogHeader>
        <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
                取消
            </Button>
        </DialogFooter>
    </DialogContent>
</Dialog>
```

**不适用**：二次确认优先用 `components/common/confirm-dialog`，不要每次重写。

### DropdownMenu

```jsx
<DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <MoreHorizontal />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
        <DropdownMenuItem>编辑</DropdownMenuItem>
    </DropdownMenuContent>
</DropdownMenu>
```

**注意**：`DropdownMenuLabel` 必须放在 `DropdownMenuGroup` 内，否则 Base UI 会抛
`MenuGroupContext is missing`。

### Tooltip

```jsx
<Tooltip>
    <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>?</TooltipTrigger>
    <TooltipContent>提示文字</TooltipContent>
</Tooltip>
```

### Table / DataTable

`Table` 是无逻辑的表格原语；`DataTable` 在其上做列配置、状态与排序分页。

```jsx
<DataTable
    dataSource={rows}
    columns={[
        { key: 'name', title: '名称', sortable: true },
        { key: 'status', title: '状态', sortable: false, render: (v) => <Badge>{v}</Badge> },
    ]}
    rowKey="id"
    enableSorting
    pageSize={10}
    loading={isFetching}
    error={error}
    empty="没有数据"
/>
```

列配置支持简化写法（`key` / `title` / `dataIndex` / `render` / `sortable`）与 TanStack 原生列定义
（`accessorKey` / `accessorFn` / `header` / `cell`）。状态优先级：错误 > 加载中 > 空数据 > 数据行。

**不适用**：需要分组表头、行展开、虚拟滚动时直接用 TanStack Table 或 `Table` 原语组装。

### Empty

空状态组件族。

```jsx
<Empty>
    <EmptyHeader>
        <EmptyMedia variant="icon">
            <Inbox />
        </EmptyMedia>
        <EmptyTitle>没有记录</EmptyTitle>
        <EmptyDescription>新建后会显示在这里。</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
        <Button size="sm">新建</Button>
    </EmptyContent>
</Empty>
```

### Skeleton / Progress / Card / Separator

基础展示件，按 shadcn 用法直接组合。

### Form / Form.Item / Form.List

声明式表单，API 对齐 Ant Design，底层 RHF。

```jsx
<Form resolver={zodResolver(schema)} initialValues={{ email: '' }} onFinish={submit}>
    <Form.Item name="email" label="邮箱" rules={[{ required: true, message: '请输入邮箱' }]}>
        <Input />
    </Form.Item>
</Form>
```

详细用法见 `src/components/ui/data-entry/form/README.md` 与 `form-demo.jsx`。

### Toaster

全局通知容器，已在 `App.jsx` 挂载。业务代码用 `import { toast } from 'sonner'`。

---

## common 组件

### ThemeToggle

三态主题切换，自带下拉菜单。用于顶栏。

```jsx
<ThemeToggle className="ml-auto" />
```

### ConfirmDialog

受控二次确认，支持异步确认。

```jsx
<ConfirmDialog
    open={open}
    onOpenChange={setOpen}
    title="删除实例"
    description="此操作不可撤销。"
    confirmVariant="destructive"
    onConfirm={async () => await remove(id)}
/>
```

### SearchForm

列表页筛选区外壳，只管布局与查询/重置按钮，字段由 children 传入。

```jsx
<SearchForm onSearch={search} onReset={reset}>
    <Input placeholder="关键字" />
</SearchForm>
```

### LoadingState / ErrorState

整块区域的加载与错误态。

```jsx
<LoadingState text="加载中…" />
<ErrorState description={message} onRetry={refetch} />
```

### ResultPage

403 / 404 / 无权限等整页反馈的共用外壳，一般只被页面级组件使用。

---

## layout 组件

### PageContainer

页面外壳，统一最大宽度与间距。全宽表格传 `fluid`。

```jsx
<PageContainer>
    <PageHeader title="用户列表" description="..." />
    ...
</PageContainer>
```

### PageHeader

标题 + 说明 + 右侧操作区。

```jsx
<PageHeader
    title="Dashboard"
    description="统计指标与趋势"
    actions={<Button size="sm">导出</Button>}
/>
```
