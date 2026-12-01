/**
 * @file 403 页面
 * @description 无权限访问时展示。模板不实现真实鉴权，这里作为权限拦截组件可复用的目标页。
 */

import { useNavigate } from 'react-router';
import { ShieldX } from 'lucide-react';
import { Button } from '@/components/ui';
import { ResultPage } from '@/components/common/result-page.jsx';

/**
 * 403 页面。
 * @returns {JSX.Element}
 */
export default function ForbiddenPage() {
    const navigate = useNavigate();
    return (
        <ResultPage
            icon={<ShieldX />}
            title="403 · 无权访问"
            description="当前账号没有访问该页面的权限，请联系管理员开通。"
            actions={
                <>
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        返回上一页
                    </Button>
                    <Button onClick={() => navigate('/app1/')}>回到首页</Button>
                </>
            }
        />
    );
}
