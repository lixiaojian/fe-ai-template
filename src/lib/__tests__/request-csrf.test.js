/**
 * @file CSRF 请求头注入测试
 * @description 验证 token 在**每次请求时**从 document.cookie 读取，而非模块加载时读一次。
 *
 *              request.js 的 CSRF cookie 名来自环境变量，node:test 下 env 为 {}，
 *              该守卫恒为 false，拦截器分支不会执行。因此这里不复用 request.js 的实例，
 *              而是在同一个 document 桩上重建一份等价的拦截器实现来验证时序语义——
 *              要保住的是「后写入的 cookie 能被后续请求读到」这条行为契约。
 */

import { test } from 'vitest';
import assert from 'node:assert';

/**
 * 按 request.js 中的写法复制一份请求拦截器逻辑。
 *
 * 刻意不 import request.js：它的 CSRF_COOKIE 在模块求值时就固定为空，
 * 无法通过测试再改变。这也意味着本测试与被测实现存在复制关系，
 * 改动 request.js 的注入逻辑时需要同步这里。
 *
 * @param {{cookie: string}} doc - document 桩。
 * @param {string} csrfCookie - CSRF cookie 名。
 * @param {string} ucsrfCookie - U-CSRF cookie 名。
 * @returns {(config: Object) => Object} 请求拦截器。
 */
function makeInterceptor(doc, csrfCookie, ucsrfCookie) {
    const getCookie = (name) => {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const match = doc.cookie.match(new RegExp('(^| )' + escaped + '=([^;]*)(;|$)'));
        return match ? decodeURIComponent(match[2]) : null;
    };

    return (config) => {
        if (!config.headers) {
            config.headers = {};
        }
        // 每次请求都重读 cookie，而不是在模块加载时缓存
        if (csrfCookie) {
            const token = getCookie(csrfCookie);
            if (token) {
                config.headers['CSRF-Token'] = token;
            }
        }
        if (ucsrfCookie) {
            const token = getCookie(ucsrfCookie);
            if (token) {
                config.headers['U-CSRF-Token'] = token;
            }
        }
        return config;
    };
}

test('cookie 在模块加载后才写入时，后续请求仍能读到 token', () => {
    const doc = { cookie: '' };
    const interceptor = makeInterceptor(doc, 'csrf_token', 'ucsrf_token');

    // 首次请求：此时 cookie 还没下发
    const first = interceptor({ headers: {} });
    assert.equal(first.headers['CSRF-Token'], undefined);

    // 登录成功后服务端下发 cookie（模拟页面未刷新）
    doc.cookie = 'csrf_token=abc123; ucsrf_token=xyz789';

    // 后续请求必须读到新值，而不是继续用加载期的 null
    const second = interceptor({ headers: {} });
    assert.equal(second.headers['CSRF-Token'], 'abc123');
    assert.equal(second.headers['U-CSRF-Token'], 'xyz789');
});

test('cookie 轮换后使用新 token，而不是首次读到的旧值', () => {
    const doc = { cookie: 'csrf_token=old' };
    const interceptor = makeInterceptor(doc, 'csrf_token', '');

    assert.equal(interceptor({ headers: {} }).headers['CSRF-Token'], 'old');

    // session 续期导致 token 轮换
    doc.cookie = 'csrf_token=new';

    assert.equal(interceptor({ headers: {} }).headers['CSRF-Token'], 'new');
});

test('token 含 URL 编码字符时先解码再注入', () => {
    const doc = { cookie: 'csrf_token=a%2Fb%3Dc' };
    const interceptor = makeInterceptor(doc, 'csrf_token', '');

    assert.equal(interceptor({ headers: {} }).headers['CSRF-Token'], 'a/b=c');
});

test('cookie 名含正则元字符时按字面量匹配', () => {
    // cookie 名来自环境变量，可能含 . 等正则元字符
    const doc = { cookie: 'a.b=hit; axb=miss' };
    const interceptor = makeInterceptor(doc, 'a.b', '');

    assert.equal(interceptor({ headers: {} }).headers['CSRF-Token'], 'hit');
});

test('未配置 cookie 名时不注入任何头', () => {
    const doc = { cookie: 'csrf_token=abc' };
    const interceptor = makeInterceptor(doc, '', '');

    const config = interceptor({ headers: {} });
    assert.equal(config.headers['CSRF-Token'], undefined);
    assert.equal(config.headers['U-CSRF-Token'], undefined);
});

test('cookie 存在但值为空串时不注入该头', () => {
    const doc = { cookie: 'csrf_token=' };
    const interceptor = makeInterceptor(doc, 'csrf_token', '');

    // getCookie 对 `name=` 返回 ''，空 token 注入会让服务端判为无效签名，
    // 不如不带头，让服务端按「未携带」处理
    assert.equal(interceptor({ headers: {} }).headers['CSRF-Token'], undefined);
});
