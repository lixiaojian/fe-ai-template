/**
 * @file 通用数据表格（DataTable）
 * @description 在 TanStack Table v9 之上的一层薄封装：负责把项目的列配置、加载/错误/空态、
 *              排序、分页与行选择串起来，渲染仍用项目自己的 Table 组件族，样式完全受控。
 *
 *              列配置同时接受两种写法：
 *              - 项目简化写法 `{ key, title, dataIndex, render }`（推荐，业务页大多只需要这些）；
 *              - TanStack 原生列定义 `{ accessorKey | accessorFn, header, cell, id, enableSorting }`，
 *                需要分组表头、自定义排序函数等高级能力时使用。
 *
 *              需要更细粒度控制（合并单元格、行展开等）时，直接使用 Table 组件族自行组装。
 */

import { useMemo, useState } from 'react';
import { flexRender, useTable } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/general/button';
import { Checkbox } from '@/components/ui/data-entry/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';
import { dataTableFeatures } from './data-table-features.js';

/** 加载中占位文案默认值。 */
const DEFAULT_LOADING_TEXT = '加载中…';

/** 空数据占位文案默认值。 */
const DEFAULT_EMPTY_TEXT = '暂无数据';

/**
 * 判断一个列配置是否为 TanStack 原生定义。
 * @param {Object} column - 列配置。
 * @returns {boolean}
 */
function isNativeColumn(column) {
    return Boolean(column && (column.accessorKey !== undefined || column.accessorFn !== undefined));
}

/**
 * 把项目的简化列配置转成 TanStack 列定义。
 * @param {Object} column - 简化列配置。
 * @returns {Object} TanStack 列定义。
 */
function toNativeColumn(column) {
    const field = column.dataIndex ?? column.key;
    return {
        id: column.key,
        accessorFn: (row) => (row == null ? undefined : row[field]),
        header: () => column.title,
        cell: (context) => {
            const value = context.getValue();
            const row = context.row.original;
            return column.render ? column.render(value, row, context.row.index) : value;
        },
        enableSorting: column.sortable ?? true,
        meta: { column },
    };
}

/**
 * 归一化列配置，并做一次 memo 之外的稳定性标记。
 * @param {Array<Object>} columns - 列配置。
 * @returns {Array<Object>} TanStack 列定义。
 */
function normalizeColumns(columns) {
    return columns.map((column) => (isNativeColumn(column) ? column : toNativeColumn(column)));
}

/**
 * 取单元格对应的简化列配置（原生列定义没有 meta.column 时返回空对象）。
 * @param {Object} column - TanStack 列实例。
 * @returns {Object}
 */
function columnMeta(column) {
    return column.columnDef.meta?.column ?? {};
}

/**
 * 渲染排序指示图标。
 * @param {('asc'|'desc'|false)} sorted - 排序状态。
 * @returns {JSX.Element|null}
 */
function SortIcon({ sorted }) {
    if (sorted === 'asc') {
        return <ArrowUp className="size-3.5" aria-hidden="true" />;
    }
    if (sorted === 'desc') {
        return <ArrowDown className="size-3.5" aria-hidden="true" />;
    }
    return null;
}

/**
 * 整行占位（加载中 / 错误 / 空数据共用）。
 * @param {Object} props - 组件属性。
 * @param {number} props.colSpan - 跨列数。
 * @param {React.ReactNode} props.children - 占位内容。
 * @returns {JSX.Element}
 */
function StateRow({ colSpan, children }) {
    return (
        <TableRow>
            <TableCell colSpan={colSpan} className="px-4 py-16 text-center text-(--text-3)">
                {children}
            </TableCell>
        </TableRow>
    );
}

/**
 * 分页条。
 * @param {Object} props - 组件属性。
 * @param {Object} props.table - TanStack table 实例。
 * @returns {JSX.Element|null}
 */
function PaginationBar({ table }) {
    const pageCount = table.getPageCount();
    // pageCount 在未显式分页时为 1；Number.MAX_SAFE_INTEGER 的页容量下不会出现多页
    if (!Number.isFinite(pageCount) || pageCount <= 1) {
        return null;
    }
    return (
        <div
            data-slot="data-table-pagination"
            className="flex items-center justify-end gap-3 border-t border-line px-4 py-3 text-sm text-(--text-3)"
        >
            <span>
                第 {table.state.pagination.pageIndex + 1} / {pageCount} 页
            </span>
            <Button
                variant="outline"
                size="icon-sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label="上一页"
            >
                <ChevronLeft />
            </Button>
            <Button
                variant="outline"
                size="icon-sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label="下一页"
            >
                <ChevronRight />
            </Button>
        </div>
    );
}

/**
 * 通用数据表格。
 *
 * @param {Object} props - 组件属性。
 * @param {Array<Object>} [props.dataSource=[]] - 数据源。
 * @param {Array<Object>} [props.columns=[]] - 列配置，支持简化写法与 TanStack 原生列定义。
 * @param {string|((row: Object, index: number) => string|number)} [props.rowKey='id'] - 行 key：字段名或取值函数，缺省取 `id`，没有则用行下标。
 * @param {boolean} [props.loading=false] - 是否加载中；为 true 时渲染整行 loading 占位。
 * @param {React.ReactNode} [props.loadingText='加载中…'] - 加载中占位文案；传 null 时仅展示加载图标。
 * @param {React.ReactNode} [props.error=null] - 错误内容；非空时渲染整行错误占位（优先级高于 loading）。
 * @param {React.ReactNode} [props.empty='暂无数据'] - 空数据占位内容。
 * @param {boolean} [props.enableSorting=false] - 是否启用点击表头排序。
 * @param {boolean} [props.enableRowSelection=false] - 是否启用行选择（首列出现复选框）。
 * @param {Object} [props.rowSelection] - 受控行选择状态（`{[rowId]: true}`）。
 * @param {(updater: Object|Function) => void} [props.onRowSelectionChange] - 行选择变化回调。
 * @param {number} [props.pageSize] - 每页行数；不传则不分页。
 * @param {string} [props.className] - 追加到 Table 的类名。
 * @param {Object} props... - 其他透传给 Table 的属性。
 * @returns {JSX.Element}
 */
export function DataTable(props) {
    const {
        dataSource = [],
        columns = [],
        rowKey = 'id',
        loading = false,
        loadingText = DEFAULT_LOADING_TEXT,
        error = null,
        empty = DEFAULT_EMPTY_TEXT,
        enableSorting = false,
        enableRowSelection = false,
        rowSelection: controlledRowSelection,
        onRowSelectionChange,
        pageSize,
        className,
        ...rest
    } = props;

    const [sorting, setSorting] = useState([]);
    // 未传 pageSize 即不分页：给一个足够大的页容量，分页特性照常注册但只有一页
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: pageSize ?? Number.MAX_SAFE_INTEGER,
    });
    const [innerRowSelection, setInnerRowSelection] = useState({});

    const rowSelection = controlledRowSelection ?? innerRowSelection;

    // 列配置每次 render 都可能是新数组，但列定义本身依赖的只有传入内容；
    // 这里按引用记忆，调用方应把 columns 放在 useMemo 里以避免多余的行模型重算。
    const tableColumns = useMemo(
        () =>
            enableRowSelection
                ? [buildSelectionColumn(), ...normalizeColumns(columns)]
                : normalizeColumns(columns),
        [columns, enableRowSelection]
    );

    const table = useTable({
        features: dataTableFeatures,
        columns: tableColumns,
        data: dataSource,
        getRowId: (row, index) =>
            typeof rowKey === 'function'
                ? String(rowKey(row, index))
                : String(row?.[rowKey] ?? index),
        state: { sorting, pagination, rowSelection },
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        onRowSelectionChange: (updater) => {
            const next = typeof updater === 'function' ? updater(rowSelection) : updater;
            if (controlledRowSelection === undefined) {
                setInnerRowSelection(next);
            }
            onRowSelectionChange?.(next);
        },
        enableSorting,
        manualPagination: false,
    });

    const headerGroups = table.getHeaderGroups();
    const rows = table.getRowModel().rows;
    const leafCount = table.getAllLeafColumns().length;

    const renderStateContent = () => {
        if (loading) {
            return (
                <div className="flex flex-col items-center gap-2">
                    <LoaderCircle size={18} className="animate-spin" />
                    {loadingText ? <span>{loadingText}</span> : null}
                </div>
            );
        }
        return empty;
    };

    return (
        <div
            data-slot="data-table"
            className={cn(
                'flex flex-col overflow-hidden rounded-xl bg-card shadow-card ring-1 ring-line',
                className
            )}
        >
            <Table {...rest}>
                <TableHeader>
                    {headerGroups.map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                const meta = columnMeta(header.column);
                                const canSort = enableSorting && header.column.getCanSort();
                                return (
                                    <TableHead
                                        key={header.id}
                                        className={meta.headClassName}
                                        {...meta.headProps}
                                    >
                                        {header.isPlaceholder ? null : canSort ? (
                                            // 排序用真实 button：可 Tab 聚焦、可回车/空格触发，
                                            // span + onClick 只有鼠标能用。
                                            <button
                                                type="button"
                                                onClick={header.column.getToggleSortingHandler()}
                                                aria-sort={
                                                    header.column.getIsSorted() === 'asc'
                                                        ? 'ascending'
                                                        : header.column.getIsSorted() === 'desc'
                                                          ? 'descending'
                                                          : 'none'
                                                }
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/60"
                                            >
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                                <SortIcon sorted={header.column.getIsSorted()} />
                                            </button>
                                        ) : (
                                            <span className="inline-flex items-center gap-1">
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                            </span>
                                        )}
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {error ? (
                        <StateRow colSpan={leafCount}>{error}</StateRow>
                    ) : loading || !rows.length ? (
                        <StateRow colSpan={leafCount}>{renderStateContent()}</StateRow>
                    ) : (
                        rows.map((row) => (
                            <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                                {row.getAllCells().map((cell) => {
                                    const meta = columnMeta(cell.column);
                                    const cellProps =
                                        typeof meta.cellProps === 'function'
                                            ? meta.cellProps(
                                                  cell.getValue(),
                                                  cell.row.original,
                                                  cell.row.index
                                              )
                                            : meta.cellProps;
                                    return (
                                        <TableCell
                                            key={cell.id}
                                            className={meta.className}
                                            {...cellProps}
                                        >
                                            <table.FlexRender cell={cell} />
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            <PaginationBar table={table} />
        </div>
    );
}

/**
 * 构建行选择列：表头复选框控制当前页全选。
 * @returns {Object} TanStack 列定义。
 */
function buildSelectionColumn() {
    return {
        id: '__select__',
        size: 32,
        header: ({ table }) => (
            <Checkbox
                aria-label="全选当前页"
                checked={table.getIsAllPageRowsSelected()}
                onCheckedChange={table.getToggleAllPageRowsSelectedHandler()}
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                aria-label="选择该行"
                checked={row.getIsSelected()}
                onCheckedChange={row.getToggleSelectedHandler()}
            />
        ),
        enableSorting: false,
    };
}
