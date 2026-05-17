import { ref } from 'vue';

export interface HttpRequestConfig {
    url: string;
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    headers?: Record<string, string>;
    body?: any;
    query?: Record<string, any>;
}

export interface UseHttpRequestOptions {
    immediate?: boolean;
}

export interface UseHttpRequestReturn {
    data: any;
    loading: boolean;
    error: string | null;
    success: boolean;
    status: number | null;
    execute: (overrideConfig?: any) => Promise<void>;
}

export function useHttpRequest(
    config: HttpRequestConfig,
    options: UseHttpRequestOptions = {}
) {
    const data = ref(null);
    const loading = ref(false);
    const error = ref<string | null>(null);
    const success = ref(false);
    const status = ref<number | null>(null);

    let abortController: AbortController | null = null;

    function buildUrl(baseUrl: string, queryParams?: Record<string, any>): string {
        if (!queryParams) return baseUrl;
        const url = new URL(baseUrl, window.location.origin);
        Object.entries(queryParams).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                url.searchParams.append(key, String(value));
            }
        });
        return url.toString();
    }

    async function execute(overrideConfig?: Partial<HttpRequestConfig>): Promise<void> {
        const finalConfig: HttpRequestConfig = {
            ...config,
            ...overrideConfig,
            headers: { ...config.headers, ...overrideConfig?.headers },
            query: { ...config.query, ...overrideConfig?.query }
        };

        let bodyToSend: string | undefined = undefined;
        if (finalConfig.body) {
            if (typeof finalConfig.body === 'object') {
                bodyToSend = JSON.stringify(finalConfig.body);
            } else {
                bodyToSend = finalConfig.body;
            }
        }

        if (abortController) {
            abortController.abort();
        }

        abortController = new AbortController();
        const signal = abortController.signal;

        loading.value = true;
        error.value = null;
        success.value = false;
        status.value = null;
        data.value = null;

        try {
            const fullUrl = buildUrl(finalConfig.url, finalConfig.query);

            const response = await fetch(fullUrl, {
                method: finalConfig.method || 'GET',
                headers: finalConfig.headers,
                body: bodyToSend,
                signal,
            });

            status.value = response.status;
            success.value = response.status >= 200 && response.status < 300;

            let responseData: any = null;
            const contentType = response.headers.get('content-type');

            if (contentType && contentType.includes('application/json')) {
                responseData = await response.json();
            } else {
                responseData = await response.text();
            }

            if (!success.value) {
                throw new Error(responseData?.message || `HTTP ${response.status}`);
            }

            data.value = responseData;
        } catch (err: any) {
            if (err.name !== 'AbortError') {
                error.value = err.message || 'Ошибка запроса';
                success.value = false;
            }
        } finally {
            loading.value = false;
            abortController = null;
        }
    }

    if (options.immediate) {
        execute();
    }

    return {
        data,
        loading,
        error,
        success,
        status,
        execute
    }
}