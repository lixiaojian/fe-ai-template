/**
 * @file 用户查询 hooks
 * @description 把 services 层的接口函数包成 TanStack Query hooks。
 *              页面只依赖这里的 hooks，不关心请求细节与缓存策略。
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createUser, fetchUserById, fetchUsers } from '../services/users.js';

/**
 * 用户列表 query key。
 * @param {Object} query - 查询条件。
 * @returns {Array} query key。
 */
export function usersQueryKey(query) {
    return ['users', 'list', query];
}

/**
 * 查询用户列表。
 * @param {Object} query - 查询条件（keyword / department / status）。
 * @returns {import('@tanstack/react-query').UseQueryResult<Array<Object>>}
 */
export function useUsers(query) {
    return useQuery({
        queryKey: usersQueryKey(query),
        queryFn: () => fetchUsers(query),
    });
}

/**
 * 查询用户详情；id 为空时不发请求。
 * @param {number|string|null} id - 用户 id。
 * @returns {import('@tanstack/react-query').UseQueryResult<Object>}
 */
export function useUser(id) {
    return useQuery({
        queryKey: ['users', 'detail', id],
        queryFn: () => fetchUserById(id),
        enabled: id !== null && id !== undefined && id !== '',
    });
}

/**
 * 新增用户；成功后失效列表缓存，列表自动重新拉取。
 * @returns {import('@tanstack/react-query').UseMutationResult<Object, Error, Object>}
 */
export function useCreateUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload) => createUser(payload),
        onSuccess: () => {
            // 前缀匹配：所有列表查询条件都失效，避免漏掉当前不在页面上可见的条件组合
            queryClient.invalidateQueries({ queryKey: ['users', 'list'] });
        },
    });
}
