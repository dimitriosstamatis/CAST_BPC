import { createAction, props } from '@ngrx/store';

export const toggleSidebar = createAction('[UI] Toggle Sidebar');
export const setSidebarState = createAction(
    '[UI] Set Sidebar State',
    props<{ isOpen: boolean }>()
);

export const setCurrentSection = createAction(
    '[UI] Set Current Section',
    props<{ section: string }>()
);

export const showToast = createAction(
    '[UI] Show Toast',
    props<{ message: string; severity: 'error' | 'success' | 'info' }>()
);

export const hideToast = createAction('[UI] Hide Toast'); 