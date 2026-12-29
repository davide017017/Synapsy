"use client";

import type { ReactNode } from "react";
import React, { createContext, useContext, useState, useCallback } from "react";

type SelectionContextType = {
    isSelectionMode: boolean;
    setIsSelectionMode: (v: boolean) => void;

    selectedIds: string[];
    setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;

    toggleId: (id: string) => void;
    clear: () => void;
};

const SelectionContext = createContext<SelectionContextType | undefined>(undefined);

export function SelectionProvider({ children }: { children: ReactNode }) {
    const [isSelectionMode, setIsSelectionMode] = useState(false);

    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const toggleId = useCallback((id: string) => {
        setSelectedIds((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
    }, []);

    const clear = useCallback(() => setSelectedIds([]), []);

    return (
        <SelectionContext.Provider
            value={{
                isSelectionMode,
                setIsSelectionMode,
                selectedIds,
                setSelectedIds,
                toggleId,
                clear,
            }}
        >
            {children}
        </SelectionContext.Provider>
    );
}

export function useSelection() {
    const ctx = useContext(SelectionContext);
    if (!ctx) throw new Error("useSelection deve essere usato dentro <SelectionProvider>");
    return ctx;
}
