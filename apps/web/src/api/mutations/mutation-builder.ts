import {
    useQueryClient,
    type QueryClient,
    type QueryKey,
    type UseMutationOptions,
} from "@tanstack/react-query";

type MutationHook<TData, TError, TVariables, TContext, TResult> = (
    options?: {
        mutation?: UseMutationOptions<TData, TError, TVariables, TContext>;
        fetch?: RequestInit;
    },
    queryClient?: QueryClient,
) => TResult;

export function withInvalidation<
    TData,
    TError,
    TVariables,
    TContext,
    TResult,
>(
    useMutationHook: MutationHook<
        TData,
        TError,
        TVariables,
        TContext,
        TResult
    >,
    getQueryKeys: (
        result: TData,
        variables: TVariables,
    ) => readonly QueryKey[],
) {
    return function useMutationWithInvalidation() {
        const queryClient = useQueryClient();

        return useMutationHook({
            mutation: {
                onSuccess: async (result, variables) => {
                    const queryKeys = getQueryKeys(result, variables);

                    await Promise.all(
                        queryKeys.map((queryKey) =>
                            queryClient.invalidateQueries({ queryKey }),
                        ),
                    );
                },
            },
        });
    };
}