/**
 * @file DataTable 组件测试
 * @description 用 Testing Library 在 jsdom 中渲染真实组件：验证数据行、空状态与排序。
 */

import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from '@/components/ui/data-display/data-table';

/** 测试数据：年龄乱序，便于观察排序是否生效。 */
const ROWS = [
    { id: 1, name: '李四', age: 24 },
    { id: 2, name: '张三', age: 30 },
];

/** 列配置。 */
const COLUMNS = [
    { key: 'name', title: '姓名' },
    { key: 'age', title: '年龄' },
];

/**
 * 取数据行的首行。
 * @returns {HTMLElement}
 */
function firstDataRow() {
    return screen.getAllByRole('row')[1];
}

describe('DataTable', () => {
    test('渲染表头与数据行', () => {
        render(<DataTable dataSource={ROWS} columns={COLUMNS} />);
        expect(screen.getByText('姓名')).toBeInTheDocument();
        expect(screen.getByText('张三')).toBeInTheDocument();
        expect(screen.getByText('李四')).toBeInTheDocument();
    });

    test('空数据时展示空态文案', () => {
        render(<DataTable dataSource={[]} columns={COLUMNS} empty="没有数据" />);
        expect(screen.getByText('没有数据')).toBeInTheDocument();
    });

    test('加载中优先于空态展示', () => {
        render(<DataTable dataSource={[]} columns={COLUMNS} loading empty="没有数据" />);
        expect(screen.getByText('加载中…')).toBeInTheDocument();
        expect(screen.queryByText('没有数据')).not.toBeInTheDocument();
    });

    test('错误优先于加载中展示', () => {
        render(<DataTable dataSource={ROWS} columns={COLUMNS} loading error="请求失败" />);
        expect(screen.getByText('请求失败')).toBeInTheDocument();
        expect(screen.queryByText('加载中…')).not.toBeInTheDocument();
    });

    test('自定义 render 收到值、行与下标', () => {
        const columns = [
            {
                key: 'name',
                title: '姓名',
                render: (value, row, index) => `${index}-${value}-${row.id}`,
            },
        ];
        render(<DataTable dataSource={ROWS} columns={columns} />);
        expect(screen.getByText('0-李四-1')).toBeInTheDocument();
    });

    test('启用排序后点击表头会改变行顺序', async () => {
        const user = userEvent.setup();
        render(<DataTable dataSource={ROWS} columns={COLUMNS} enableSorting />);

        expect(firstDataRow()).toHaveTextContent('李四');

        // 表头文字所在的 span 才是挂载 onClick 的元素。
        // 数字列首点默认降序（TanStack 的 sortDescFirst），故 30 的张三排到首位。
        await user.click(screen.getByText('年龄'));

        expect(firstDataRow()).toHaveTextContent('张三');
    });
});
