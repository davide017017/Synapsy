"use client";

// Azzera le cache a livello di modulo dei provider client (Categories, User, Ricorrenze), es. prima del signOut

export async function resetAllProviderCaches(): Promise<void> {
    const [cats, user, rico] = await Promise.all([
        import("./CategoriesContext"),
        import("./UserContext"),
        import("./RicorrenzeContext"),
    ]);

    cats.__resetCategoriesCache?.();
    user.__resetUserCache?.();
    rico.__resetRicorrenzeCache?.();
}

/** Reset dei singoli provider. */
export async function resetCategoriesCache(): Promise<void> {
    const { __resetCategoriesCache } = await import("./CategoriesContext");
    __resetCategoriesCache?.();
}

export async function resetUserCache(): Promise<void> {
    const { __resetUserCache } = await import("./UserContext");
    __resetUserCache?.();
}

export async function resetRicorrenzeCache(): Promise<void> {
    const { __resetRicorrenzeCache } = await import("./RicorrenzeContext");
    __resetRicorrenzeCache?.();
}
