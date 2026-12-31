import { Category, CategoryBase } from "@/types/models/category";
import { url } from "@/lib/api/endpoints";
import { apiFetch } from "@/lib/api/http";

export async function getAllCategories(token: string): Promise<Category[]> {
    const res = await apiFetch(url("categories"), {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });
    if (!res.ok) throw new Error("Errore nel caricamento categorie");
    const data = await res.json();
    return Array.isArray(data) ? data : data.data || [];
}

export async function createCategory(token: string, payload: CategoryBase): Promise<Category> {
    const res = await apiFetch(url("categories"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Errore creazione categoria");
    return await res.json();
}

export async function updateCategory(token: string, id: number, data: CategoryBase): Promise<Category> {
    const res = await apiFetch(url("categories", id), {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Errore modifica categoria");
    return await res.json();
}

export async function deleteCategory(token: string, categoryId: number): Promise<boolean> {
    const res = await apiFetch(url("categories", categoryId), {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) throw new Error("Errore eliminazione categoria");
    return true;
}

export async function moveEntrateToCategory(token: string, oldCategoryId: number, newCategoryId: number) {
    const res = await apiFetch(`${url("entrate")}/move-category`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldCategoryId, newCategoryId }),
    });
    if (!res.ok) throw new Error("Errore nello spostamento entrate");
    return true;
}

export async function moveSpeseToCategory(token: string, oldCategoryId: number, newCategoryId: number) {
    const res = await apiFetch(`${url("spese")}/move-category`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldCategoryId, newCategoryId }),
    });
    if (!res.ok) throw new Error("Errore nello spostamento spese");
    return true;
}

export async function moveRecurringToCategory(token: string, oldCategoryId: number, newCategoryId: number) {
    const res = await apiFetch(`${url("recurring")}/move-category`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldCategoryId, newCategoryId }),
    });
    if (!res.ok) throw new Error("Errore nello spostamento ricorrenze");
    return true;
}

/**
 * Sposta tutte le Entrate, Spese e Ricorrenze dalla categoria oldCategoryId a newCategoryId.
 * Lancia eccezione se almeno una delle tre chiamate fallisce.
 */
export async function moveAllToCategory(token: string, oldCategoryId: number, newCategoryId: number) {
    await Promise.all([
        moveEntrateToCategory(token, oldCategoryId, newCategoryId),
        moveSpeseToCategory(token, oldCategoryId, newCategoryId),
        moveRecurringToCategory(token, oldCategoryId, newCategoryId),
    ]);
    // Se almeno una fallisce, viene lanciata un'eccezione
}
