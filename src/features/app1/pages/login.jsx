/**
 * @file 登录页示例
 * @description 只演示登录表单的版式、校验与提交状态，不接入任何真实认证流程。
 *              放在独立布局下（无顶部导航），与业务页的路由树分开。
 */

import { useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Form,
    Input,
} from '@/components/ui';

/**
 * 登录表单 schema。
 * 邮箱用 pipe 串联：zod 4 起 z.string().email() 已废弃，改用顶层 z.email()，
 * 但顶层构造器会把空串直接判为格式错误，先 min(1) 才能让「请输入邮箱」优先命中。
 */
const loginSchema = z.looseObject({
    email: z.string().min(1, '请输入邮箱').pipe(z.email('邮箱格式不正确')),
    password: z.string().min(6, '密码至少 6 位'),
});

/**
 * 登录页示例。
 * @returns {JSX.Element}
 */
export default function Login() {
    const [submitting, setSubmitting] = useState(false);

    /**
     * 提交（仅演示）。
     * @param {Object} values - 表单值。
     * @returns {Promise<void>}
     */
    const handleFinish = async (values) => {
        setSubmitting(true);
        // 模拟一次网络往返，便于观察按钮的 loading 态
        await new Promise((resolve) => setTimeout(resolve, 600));
        setSubmitting(false);
        toast.success(`登录演示：${values.email}`);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>登录</CardTitle>
                    <CardDescription>使用邮箱与密码登录控制台。</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form
                        resolver={zodResolver(loginSchema)}
                        initialValues={{ email: '', password: '' }}
                        onFinish={handleFinish}
                        aria-label="登录"
                    >
                        <Form.Item
                            name="email"
                            label="邮箱"
                            rules={[{ required: true, message: '请输入邮箱' }]}
                        >
                            <Input type="email" placeholder="name@example.com" />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            label="密码"
                            rules={[{ required: true, message: '请输入密码' }]}
                        >
                            <Input type="password" placeholder="至少 6 位" />
                        </Form.Item>

                        <Button type="submit" className="w-full" disabled={submitting}>
                            {submitting ? '登录中…' : '登录'}
                        </Button>
                    </Form>

                    <div className="mt-4 flex items-center justify-center gap-4 text-xs text-(--text-3)">
                        <span className="inline-flex items-center gap-1">
                            <Mail className="size-3" aria-hidden="true" /> 仅演示
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <Lock className="size-3" aria-hidden="true" /> 不接真实认证
                        </span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
