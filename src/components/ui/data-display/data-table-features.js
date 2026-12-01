/**
 * @file TanStack Table 特性集（table features）
 * @description v9 的树摇式特性注册：只有在这里登记的特性才会出现在 table 实例上。
 *              集中定义一份，供 DataTable 等组件复用，避免各处各写一套导致行为不一致。
 *
 *              登记内容与用途：
 *              - rowSortingFeature + sortedRowModel：客户端排序；
 *              - rowPaginationFeature + paginatedRowModel：客户端分页；
 *              - rowSelectionFeature：行选择（受控于调用方）。
 */

import {
    createPaginatedRowModel,
    createSortedRowModel,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_text,
    tableFeatures,
} from '@tanstack/react-table';

/** 共享特性集。模块级定义，保证引用稳定（新实例会让行模型每次 render 重算）。 */
export const dataTableFeatures = tableFeatures({
    rowSortingFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    sortFns: {
        alphanumeric: sortFn_alphanumeric,
        text: sortFn_text,
    },
});
