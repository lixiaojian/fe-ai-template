/**
 * @file 404 页面
 * @description 路由未命中时展示。可直接在应用中引用，也可由后端 404 回退到入口 HTML 后由路由命中。
 */

import { useNavigate } from 'react-router';
import { FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui';
import { ResultPage } from '@/components/common/result-page.jsx';

/**
 * 404 页面。
 * @returns {JSX.Element}
 */
export default function NotFoundPage() {
    const navigate = useNavigate();
    return (
        <ResultPage
            icon={<FileQuestion />}
            title="404 · 页面不存在"
            description="你访问的地址不存在或已被移除，请检查链接是否正确。"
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
