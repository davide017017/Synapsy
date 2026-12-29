// Scompatta array da varie forme di risposta Laravel/API
// Supporta: {data:{items:[]}}, {items:[]}, {data:[]}, [true,"msg",[]], [].

export function unwrapApiArray<T = any>(input: any): T[] {
    if (Array.isArray(input?.data?.items)) return input.data.items as T[];

    if (Array.isArray(input?.items)) return input.items as T[];
    if (Array.isArray(input?.data)) return input.data as T[];

    if (Array.isArray(input) && Array.isArray(input[2])) return input[2] as T[];

    if (Array.isArray(input)) return input as T[];

    return [];
}
