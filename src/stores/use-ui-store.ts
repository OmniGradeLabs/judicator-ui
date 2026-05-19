import { create } from 'zustand';

interface UIState {
    isSidebarExpanded: boolean;
    setSidebarExpanded: (isSidebarExpanded: boolean) => void;
    toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    isSidebarExpanded: true,
    setSidebarExpanded: (isSidebarExpanded) => set({ isSidebarExpanded }),
    toggleSidebar: () =>
        set((state) => ({
            isSidebarExpanded: !state.isSidebarExpanded,
        })),
}));
