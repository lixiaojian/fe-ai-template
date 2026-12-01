/**
 * @file FormInstance 与合成 resolver 测试
 * @description 用 createFormControl 直接驱动，不经组件树。
 */

import { test } from 'vitest';
import assert from 'node:assert';
import { createFormControl } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    composeResolver,
    createFormInstance,
    getValueByPath,
    isNameRequested,
    normalizeValidateTrigger,
} from '@/components/ui/data-entry/form/use-form';

/** 造一个已订阅的 control，模拟 Form 内部的初始化。 */
function makeControl(options) {
    const control = createFormControl(options);
    control.subscribe({ formState: {}, callback: () => {} });
    return control;
}

/**
 * 造一个已绑定 RHF 的实例。
 * @param {Object} control - RHF 的 control 对象。
 * @param {string[]} names - 需要标记为「已挂载」的字段名。
 * @returns {Object} FormInstance。
 */
function bindFormInstance(control, names) {
    const instance = createFormInstance();
    instance._bind(control);
    for (const name of names) {
        instance._mountedFields.add(name);
    }
    return instance;
}

/** 挂载一个字段，让 RHF 认为它已注册。 */
function mount(control, name, value = '') {
    const element = { name, type: 'text', value, focus() {} };
    control.register(name).ref(element);
    return element;
}

/** 造一个 registry，等价于 Form.Item 注册后的形态。 */
function makeRegistry(entries) {
    return new Map(Object.entries(entries));
}

test('normalizeValidateTrigger 缺省为 onChange', () => {
    assert.deepEqual(normalizeValidateTrigger(undefined), ['onChange']);
    assert.deepEqual(normalizeValidateTrigger(null), ['onChange']);
});

test('normalizeValidateTrigger 支持字符串与数组', () => {
    assert.deepEqual(normalizeValidateTrigger('onBlur'), ['onBlur']);
    assert.deepEqual(normalizeValidateTrigger(['onChange', 'onBlur']), ['onChange', 'onBlur']);
});

test('normalizeValidateTrigger 过滤不认识的取值并告警', () => {
    const warnings = [];
    const original = console.warn;
    console.warn = (...args) => warnings.push(args.join(' '));

    try {
        assert.deepEqual(normalizeValidateTrigger(['onChange', 'onFocus']), ['onChange']);
        assert.equal(warnings.length, 1);
    } finally {
        console.warn = original;
    }
});

test('getValueByPath 支持点号与数组下标', () => {
    const values = { a: { b: 1 }, list: [{ x: 'p' }, { x: 'q' }] };
    assert.equal(getValueByPath(values, 'a.b'), 1);
    assert.equal(getValueByPath(values, 'list.1.x'), 'q');
    assert.equal(getValueByPath(values, 'missing.deep'), undefined);
    assert.equal(getValueByPath(values, 'a.b.c'), undefined);
});

test('合成 resolver：无用户 resolver 时只跑字段规则', async () => {
    const registry = makeRegistry({ a: { rules: [{ validator: () => '规则错误' }], label: 'A' } });
    const resolver = composeResolver(null, registry);
    const result = await resolver({ a: '' }, undefined, { names: ['a'] });
    assert.equal(result.errors.a.message, '规则错误');
});

test('合成 resolver：用户 resolver 与字段规则同时生效', async () => {
    const registry = makeRegistry({ b: { rules: [{ validator: () => '规则-b' }], label: 'B' } });
    const schema = z.object({ a: z.string().min(5, 'zod-a'), b: z.string() });
    const resolver = composeResolver(zodResolver(schema), registry);
    const result = await resolver({ a: '', b: '' }, undefined, { names: ['a', 'b'] });
    assert.equal(result.errors.a.message, 'zod-a');
    assert.equal(result.errors.b.message, '规则-b');
});

test('合成 resolver：只校验指定字段时不改动其他字段的错误', async () => {
    const registry = makeRegistry({ b: { rules: [{ validator: () => '规则-b' }], label: 'B' } });
    const resolver = composeResolver(null, registry);
    const result = await resolver({ a: 'ok', b: '' }, undefined, { names: ['a'] });
    assert.equal(result.errors.a, undefined);
    assert.equal(result.errors.b, undefined);
});

test('合成 resolver：rules 短路，只取第一条错误', async () => {
    const calls = [];
    const registry = makeRegistry({
        a: {
            rules: [
                {
                    validator: () => {
                        calls.push('first');
                        return '第一条';
                    },
                },
                {
                    validator: () => {
                        calls.push('second');
                        return '第二条';
                    },
                },
            ],
            label: 'A',
        },
    });
    const result = await composeResolver(null, registry)({ a: '' }, undefined, { names: ['a'] });
    assert.equal(result.errors.a.message, '第一条');
    assert.deepEqual(calls, ['first']);
});

test('合成 resolver：数组路径上的规则错误落到嵌套结构', async () => {
    const registry = makeRegistry({
        'list.0.v': { rules: [{ validator: () => '第 0 项必填' }], label: 'V' },
    });
    const result = await composeResolver(null, registry)({ list: [{ v: '' }] }, undefined, {
        names: ['list.0.v'],
    });
    // errors 是按路径嵌套的对象，读取时同样走路径
    assert.equal(getValueByPath(result.errors, 'list.0.v').message, '第 0 项必填');
});

test('isNameRequested：精确命中与祖先命中都算在范围内', () => {
    // 字段数组本身不会被 register，names 里只有它的子路径
    assert.equal(isNameRequested('items', ['items.0.value']), true);
    assert.equal(isNameRequested('items', ['items']), true);
    assert.equal(isNameRequested('a', ['ab']), false);
    assert.equal(isNameRequested('items.0.value', ['items.0.value']), true);
    assert.equal(isNameRequested('items.0.value', ['items']), false);
});

test('合成 resolver：列表级规则在只校验子字段时也会执行', async () => {
    // 关键回归点：RHF 传来的 names 只有 items.0.value，列表规则注册名 items 不在其中
    const registry = makeRegistry({
        items: { rules: [{ required: true, message: '至少一项' }], label: 'items' },
        'items.0.value': { rules: [{ required: true, message: '不能为空' }], label: 'V' },
    });
    const result = await composeResolver(null, registry)({ items: [{ value: 'x' }] }, undefined, {
        names: ['items.0.value'],
    });
    assert.equal(getValueByPath(result.errors, 'items.0.value'), undefined);
});

test('合成 resolver：列表为空时列表级 required 报错', async () => {
    const registry = makeRegistry({
        items: { rules: [{ required: true, message: '至少一项' }], label: 'items' },
    });
    const result = await composeResolver(null, registry)({ items: [] }, undefined, {
        names: ['items.0.value'],
    });
    assert.equal(getValueByPath(result.errors, 'items').message, '至少一项');
});

test('FormInstance：getFieldsError 的 name 是路径数组', async () => {
    const control = makeControl({ defaultValues: { a: '' }, criteriaMode: 'all' });
    mount(control, 'a');
    const instance = bindFormInstance(control, ['a']);

    control.register('a', { validate: { r: () => '错了' } });
    await instance.validateFields(['a']).catch(() => {});

    assert.deepEqual(instance.getFieldsError(['a']), [{ name: ['a'], errors: ['错了'] }]);
});

test('FormInstance：读写值与错误', async () => {
    const control = makeControl({ defaultValues: { a: 'init' } });
    mount(control, 'a');
    const instance = bindFormInstance(control, ['a']);

    assert.equal(instance.getFieldValue('a'), 'init');
    assert.deepEqual(instance.getFieldsValue(), { a: 'init' });

    instance.setFieldValue('a', 'changed');
    assert.equal(instance.getFieldValue('a'), 'changed');
});

test('FormInstance：setFieldValue 会清掉该字段已有的错误', async () => {
    const control = makeControl({ defaultValues: { a: '' }, criteriaMode: 'all' });
    mount(control, 'a');
    const instance = bindFormInstance(control, ['a']);

    control.register('a', { validate: { r: () => '旧错误' } });
    await instance.validateFields(['a']).catch(() => {});
    assert.equal(instance.getFieldError('a')[0], '旧错误');

    instance.setFieldValue('a', 'x');
    assert.deepEqual(instance.getFieldError('a'), []);
});

test('FormInstance：setFieldsValue 可写入未挂载字段（antd 语义）', () => {
    const control = makeControl({ defaultValues: { a: '' } });
    mount(control, 'a');
    const instance = bindFormInstance(control, ['a']);

    instance.setFieldsValue({ a: 'av', notMounted: 'nv' });
    assert.equal(instance.getFieldValue('a'), 'av');
    // 关键回归点：antd 允许先写值、后渲染字段，提交时能取到
    assert.equal(instance.getFieldValue('notMounted'), 'nv');
});

test('FormInstance：setFieldsValue 支持嵌套路径', () => {
    const control = makeControl({ defaultValues: { user: { name: '' } } });
    mount(control, 'user.name');
    const instance = bindFormInstance(control, ['user.name']);

    instance.setFieldsValue({ user: { name: '张三' } });
    assert.equal(instance.getFieldValue('user.name'), '张三');
});

test('FormInstance：isFieldTouched / isFieldsTouched', async () => {
    const control = makeControl({ defaultValues: { a: '', b: '' } });
    const element = mount(control, 'a');
    mount(control, 'b');
    const instance = bindFormInstance(control, ['a', 'b']);

    assert.equal(instance.isFieldTouched('a'), false);
    control.register('a').onBlur({ target: element, type: 'blur' });
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(instance.isFieldTouched('a'), true);
    assert.equal(instance.isFieldsTouched(['a', 'b']), true);
});

test('FormInstance：validateFields 通过时 resolve 值，失败时 reject 出 errorFields', async () => {
    const registry = makeRegistry({ a: { rules: [{ validator: () => '必填' }], label: 'A' } });
    const control = makeControl({
        defaultValues: { a: '' },
        resolver: composeResolver(null, registry),
    });
    mount(control, 'a');
    const instance = bindFormInstance(control, ['a']);

    await assert.rejects(
        () => instance.validateFields(['a']),
        (error) => {
            assert.deepEqual(error.errorFields[0].name, ['a']);
            assert.deepEqual(error.errorFields[0].errors, ['必填']);
            return true;
        }
    );
});

test('FormInstance：resetFields 恢复初始值并清错误', async () => {
    const registry = makeRegistry({ a: { rules: [{ validator: () => '必填' }], label: 'A' } });
    const control = makeControl({
        defaultValues: { a: 'init' },
        resolver: composeResolver(null, registry),
    });
    mount(control, 'a');
    const instance = bindFormInstance(control, ['a']);

    instance.setFieldValue('a', '');
    await instance.validateFields(['a']).catch(() => {});
    assert.equal(instance.getFieldError('a')[0], '必填');

    instance.resetFields();
    assert.equal(instance.getFieldValue('a'), 'init');
    assert.deepEqual(instance.getFieldError('a'), []);
});

test('FormInstance：getFieldInstance / setFields 明确抛错', () => {
    const control = makeControl({ defaultValues: {} });
    const instance = bindFormInstance(control, []);

    assert.throws(() => instance.getFieldInstance('a'), /getFieldValue/);
    assert.throws(() => instance.setFields([]), /setFieldsValue/);
});

test('FormInstance：isFieldsTouched 首参为布尔时按 allTouched 处理', async () => {
    // antd 的合法写法：isFieldsTouched(true) —— 首参是 allTouched，不是字段列表
    const control = makeControl({ defaultValues: { a: '', b: '' } });
    const element = mount(control, 'a');
    mount(control, 'b');
    const instance = bindFormInstance(control, ['a', 'b']);

    assert.equal(instance.isFieldsTouched(true), false);

    control.register('a').onBlur({ target: element, type: 'blur' });
    await new Promise((resolve) => setTimeout(resolve, 10));

    // 只 touched a：allTouched=true 应为 false，默认（any）为 true
    assert.equal(instance.isFieldsTouched(true), false);
    assert.equal(instance.isFieldsTouched(false), true);
    assert.equal(instance.isFieldsTouched(), true);
});

test('FormInstance：validateFields 的 errorFields 覆盖嵌套数组路径的错误', async () => {
    // 回归：错误挂在 items.0.value 上时，按 getValues 顶层键拆分会丢掉该错误
    const control = makeControl({ defaultValues: { items: [{ value: '' }], name: 'x' } });
    control.subscribe({ formState: {}, callback: () => {} });
    const instance = createFormInstance();
    // 模拟 useForm() 的返回值：RHF 方法 + control 字段
    instance._bind({ ...control, control: control.control });

    control.register('items.0.value', { required: '不能为空' });
    control.register('name', {});
    control.setValue('name', 'x');

    await assert.rejects(
        () => instance.validateFields(),
        (error) => {
            assert.deepEqual(error.errorFields, [
                { name: ['items', '0', 'value'], errors: ['不能为空'] },
            ]);
            return true;
        }
    );
});
