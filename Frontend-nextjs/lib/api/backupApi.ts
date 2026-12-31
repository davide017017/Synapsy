import { API } from "@/lib/api/endpoints";
import { apiFetch } from "@/lib/api/http";

export type BackupFile = {
    filename: string;
    size: number;       // bytes
    created_at: string; // "YYYY-MM-DD HH:mm:ss"
};

const base = () => API.base;

// Avvia la creazione di un nuovo backup e restituisce i dati del file creato.
export async function createBackup(
    token: string
): Promise<{ message: string; filename: string | null; size: number | null }> {
    const res = await apiFetch(`${base()}${API.adminBackup}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || "Errore durante la creazione del backup.");
    return data;
}

export async function listBackups(token: string): Promise<BackupFile[]> {
    const res = await apiFetch(`${base()}${API.adminBackups}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || "Errore nel caricamento dei backup.");
    return data?.data ?? [];
}

// Scarica il file come blob e attiva il download nel browser tramite <a>.
export async function downloadBackup(token: string, filename: string): Promise<void> {
    const res = await apiFetch(`${base()}${API.adminBackups}/${encodeURIComponent(filename)}/download`, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/octet-stream, application/json",
        },
    });

    if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Errore durante il download del backup.");
    }

    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(objectUrl);
}

export async function deleteBackup(token: string, filename: string): Promise<void> {
    const res = await apiFetch(`${base()}${API.adminBackups}/${encodeURIComponent(filename)}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || "Errore durante l'eliminazione del backup.");
}

export function formatBytes(bytes: number): string {
    if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(2)} MB`;
    if (bytes >= 1_024) return `${(bytes / 1_024).toFixed(2)} KB`;
    return `${bytes} B`;
}
