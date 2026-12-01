/**
 * @file Form 组件示例页
 * @description 覆盖 layout / labelCol / rules 各类型 / 控件适配 / dependencies /
 * Form.List（含列表级 rules）/ zodResolver 与 rules 共存 / noStyle / scrollToFirstError 的用法演示。
 * 既是可运行文档，也是 Playwright 验证的靶子。
 */

import { useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Checkbox,
    Col,
    Form,
    Input,
    RadioGroup,
    RadioGroupItem,
    Row,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    Textarea,
} from '@/components/ui';
import { PageContainer } from '@/components/layout/page-container.jsx';
import { PageHeader } from '@/components/layout/page-header.jsx';

/**
 * 表单级 Zod schema，演示与字段级 rules 共存。
 * 用 looseObject 而非 object：zod 默认会剥掉 schema 之外的键，而 RHF 的提交载荷
 * 就是 resolver 返回的 values，用 object 会让非 schema 字段在 onFinish 里消失。
 *
 * 邮箱用 pipe 串联：zod 4 起 `z.string().email()` 已废弃，格式校验改用顶层 `z.email()`；
 * 但顶层构造器会把空串直接判为邮箱格式错误，先 `min(1)` 才能让「请输入邮箱」优先命中。
 */
const profileSchema = z.looseObject({
    email: z.string().min(1, '请输入邮箱').pipe(z.email('邮箱格式不正确')),
});

/** 各 rules 类型的演示规则。 */
const ruleShowcase = [
    { required: true, message: '必填项' },
    { min: 3, message: '至少 ${min} 个字符' },
    { max: 10, message: '至多 ${max} 个字符' },
];

/**
 * 角色选项。同时作为 Select 的 items：SelectValue 需要它才能把 value 显示成文案，
 * 否则触发器上显示的是原始值。
 */
const ROLE_ITEMS = [
    { value: 'admin', label: '管理员' },
    { value: 'user', label: '普通用户' },
];

/** 两列布局的通用配置。窄屏单列、≥sm 两列。 */
const HALF = { xs: 24, sm: 12 };

/**
 * Form 示例页。
 * @returns {JSX.Element}
 */
export default function FormDemo() {
    const [form] = Form.useForm();
    const [result, setResult] = useState('');

    const onFinish = (values) => {
        setResult(JSON.stringify(values, null, 2));
    };

    return (
        // 表单页收窄到 4xl：输入框过长会降低可读性，居中窄列更适合填写
        <PageContainer className="max-w-4xl">
            <PageHeader
                title="Form"
                description="声明式表单：zodResolver 与字段级 rules 共存，覆盖依赖校验、动态列表与错误定位。"
            />

            <Card>
                <CardHeader>
                    <CardTitle>账户信息</CardTitle>
                    <CardDescription>
                        带 * 的为必填项；提交时会滚动并聚焦到第一个错误字段。
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form
                        form={form}
                        layout="vertical"
                        colon={false}
                        initialValues={{ nickname: '默认昵称', items: [{ value: '第一项' }] }}
                        scrollToFirstError={{ focus: true }}
                        onFinish={onFinish}
                        resolver={zodResolver(profileSchema)}
                        data-testid="demo-form"
                    >
                        <Row gutter={[16, 16]}>
                            <Col {...HALF}>
                                <Form.Item
                                    name="email"
                                    label="邮箱"
                                    rules={[{ required: true, message: '请输入邮箱' }]}
                                >
                                    <Input
                                        type="email"
                                        autoComplete="email"
                                        spellCheck={false}
                                        placeholder="name@example.com"
                                    />
                                </Form.Item>
                            </Col>
                            <Col {...HALF}>
                                {/* dependencies：email 变化时自动重校验本字段，
                                    因此改完邮箱后「确认邮箱」的旧错误会立即更新。
                                    validator 用 (value, allValues) 签名取值，不用 antd 的
                                    函数式 rules（本实现不支持，会被静默忽略）。 */}
                                <Form.Item
                                    name="emailConfirm"
                                    label="确认邮箱"
                                    dependencies={['email']}
                                    rules={[
                                        {
                                            validator: (value, allValues) =>
                                                !value || value === allValues.email
                                                    ? undefined
                                                    : '两次输入的邮箱不一致',
                                        },
                                    ]}
                                >
                                    <Input
                                        type="email"
                                        autoComplete="off"
                                        spellCheck={false}
                                        placeholder="再次输入邮箱"
                                        data-testid="email-confirm"
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={[16, 16]}>
                            <Col {...HALF}>
                                <Form.Item name="nickname" label="昵称" rules={ruleShowcase}>
                                    <Input placeholder="3 ~ 10 个字符" />
                                </Form.Item>
                            </Col>
                            <Col {...HALF}>
                                {/* validateTrigger="onBlur"：输入时不校验，失焦后才提示 */}
                                <Form.Item
                                    name="phone"
                                    label="手机号"
                                    validateTrigger="onBlur"
                                    rules={[{ pattern: /^1\d{10}$/, message: '手机号格式不正确' }]}
                                >
                                    <Input
                                        type="tel"
                                        inputMode="numeric"
                                        autoComplete="tel"
                                        placeholder="11 位手机号"
                                        data-testid="phone"
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item
                            name="bio"
                            label="简介"
                            rules={[{ max: 20, message: '至多 20 字' }]}
                            extra="最多 20 个字，用于个人主页展示。"
                        >
                            <Textarea rows={3} placeholder="简单介绍一下自己" />
                        </Form.Item>

                        <Row gutter={[16, 16]}>
                            <Col {...HALF}>
                                <Form.Item
                                    name="role"
                                    label="角色"
                                    rules={[{ required: true, message: '请选择角色' }]}
                                >
                                    <Select items={ROLE_ITEMS}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="请选择" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ROLE_ITEMS.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col {...HALF}>
                                <Form.Item
                                    name="gender"
                                    label="性别"
                                    rules={[{ required: true, message: '请选择性别' }]}
                                >
                                    <RadioGroup className="flex h-9 items-center gap-6">
                                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                                            <RadioGroupItem value="male" />男
                                        </label>
                                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                                            <RadioGroupItem value="female" />女
                                        </label>
                                    </RadioGroup>
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={[16, 16]}>
                            <Col {...HALF}>
                                <Form.Item name="enabled" label="启用">
                                    <Switch />
                                </Form.Item>
                            </Col>
                            <Col {...HALF}>
                                <Form.Item
                                    name="agree"
                                    label="同意条款"
                                    valuePropName="checked"
                                    rules={[{ validator: (v) => (v ? undefined : '请先同意条款') }]}
                                >
                                    <Checkbox />
                                </Form.Item>
                            </Col>
                        </Row>

                        {/* noStyle 嵌套：外层管布局与标签，内层只注入控件 */}
                        <Form.Item label="联系方式" required>
                            <Form.Item
                                name="contact"
                                noStyle
                                rules={[{ required: true, message: '请输入联系方式' }]}
                            >
                                <Input autoComplete="off" placeholder="手机号或邮箱" />
                            </Form.Item>
                        </Form.Item>

                        {/* Form.List：动态增删，列表级 rules 校验整个数组 */}
                        <Form.Item label="标签列表">
                            <Form.List
                                name="items"
                                rules={[{ required: true, message: '至少保留一个标签' }]}
                            >
                                {(fields, operation, meta) => (
                                    <div className="flex w-full flex-col gap-2">
                                        {fields.map((item, index) => (
                                            <div key={item.id} className="flex items-start gap-2">
                                                <Form.Item
                                                    name={`${index}.value`}
                                                    noStyle
                                                    rules={[
                                                        { required: true, message: '不能为空' },
                                                    ]}
                                                >
                                                    <Input
                                                        placeholder={`标签 ${index + 1}`}
                                                        data-testid={`item-${index}`}
                                                    />
                                                </Form.Item>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-0.5"
                                                    onClick={() => operation.move(index, 0)}
                                                    data-testid={`move-${index}`}
                                                >
                                                    置顶
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="mt-0.5 text-danger-text hover:text-danger-text"
                                                    onClick={() => operation.remove(index)}
                                                >
                                                    删除
                                                </Button>
                                            </div>
                                        ))}
                                        <Form.ErrorList errors={meta.errors} />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="self-start"
                                            onClick={() => operation.add({ value: '' })}
                                            data-testid="add-item"
                                        >
                                            新增一项
                                        </Button>
                                    </div>
                                )}
                            </Form.List>
                        </Form.Item>

                        {/* shouldUpdate：依赖字段变化时重渲染 */}
                        <Form.Item shouldUpdate>
                            {() => (
                                <div
                                    className="rounded-md bg-soft px-3 py-2 text-sm text-(--text-2)"
                                    data-testid="watch-preview"
                                >
                                    当前昵称：{form.getFieldValue('nickname') || '（空）'}
                                </div>
                            )}
                        </Form.Item>

                        <div className="flex items-center justify-end gap-2 border-t border-line pt-5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => form.resetFields()}
                                data-testid="reset"
                            >
                                重置
                            </Button>
                            <Button type="submit" data-testid="submit">
                                提交
                            </Button>
                        </div>
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>提交结果</CardTitle>
                    <CardDescription>校验通过后 onFinish 收到的表单值。</CardDescription>
                </CardHeader>
                <CardContent>
                    <pre
                        data-testid="result"
                        className="max-h-64 overflow-auto rounded-md border border-line bg-soft p-4 font-mono text-xs leading-relaxed text-(--text-2)"
                    >
                        {result || '（尚未提交）'}
                    </pre>
                </CardContent>
            </Card>
        </PageContainer>
    );
}
