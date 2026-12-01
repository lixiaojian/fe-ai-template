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
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
            {/* 背景：网格 + 顶部品牌光，纯装饰 */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.55]"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                    maskImage:
                        'radial-gradient(ellipse 60% 50% at 50% 40%, #000 20%, transparent 75%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 60% 50% at 50% 40%, #000 20%, transparent 75%)',
                }}
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
                style={{
                    background: 'radial-gradient(closest-side, var(--c-brand), transparent)',
                }}
                aria-hidden="true"
            />

            <div className="relative w-full max-w-sm">
                <div className="mb-8 flex flex-col items-center gap-3 text-center">
                    <span className="relative flex size-11 items-center justify-center rounded-xl bg-linear-to-br from-brand-lo to-brand shadow-[0_6px_20px_rgb(56_96_244/0.35)]">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-6 text-white"
                            aria-hidden="true"
                        >
                            <path d="M12 3 21 8l-9 5-9-5 9-5Z" />
                            <path d="m3 13 9 5 9-5" />
                            <path d="m3 18 9 5 9-5" />
                        </svg>
                        <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-viz-accent ring-2 ring-background" />
                    </span>
                    <div>
                        <p className="text-lg font-semibold tracking-[-0.01em]">FE Template</p>
                        <p className="mt-1 text-sm text-(--text-2)">登录到管理控制台</p>
                    </div>
                </div>

                <Card className="shadow-pop w-full">
                    <CardHeader>
                        <CardTitle>登录</CardTitle>
                        <CardDescription>使用邮箱与密码登录控制台。</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form
                            resolver={zodResolver(loginSchema)}
                            colon={false}
                            initialValues={{ email: '', password: '' }}
                            onFinish={handleFinish}
                            aria-label="登录"
                        >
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

                            <Form.Item
                                name="password"
                                label="密码"
                                rules={[{ required: true, message: '请输入密码' }]}
                            >
                                <Input
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="至少 6 位"
                                />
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
        </div>
    );
}
