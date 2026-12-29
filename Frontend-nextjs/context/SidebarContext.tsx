"use client";

// - isCollapsed: sidebar desktop
// - isMobileOpen: menu mobile (letto da layout, pulsante menu e menu)

import type { ReactNode } from "react";
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { SidebarContextType } from "@/types";

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const toggleSidebar = useCallback(() => setIsCollapsed((prev) => !prev), []);

    // Apertura menu mobile → chiude il menu utente dell'header
    const openMobile = useCallback(() => {
        window.dispatchEvent(new Event("closeHeaderUserMenu"));
        setIsMobileOpen(true);
    }, []);
    const closeMobile = useCallback(() => setIsMobileOpen(false), []);

    useEffect(() => {
        window.addEventListener("closeSidebarMobile", closeMobile);
        return () => window.removeEventListener("closeSidebarMobile", closeMobile);
    }, [closeMobile]);

    return (
        <SidebarContext.Provider value={{ isCollapsed, toggleSidebar, isMobileOpen, openMobile, closeMobile }}>
            {children}
        </SidebarContext.Provider>
    );
}

export function useSidebar() {
    const context = useContext(SidebarContext);
    if (!context) throw new Error("useSidebar deve essere usato dentro <SidebarProvider>");
    return context;
}
