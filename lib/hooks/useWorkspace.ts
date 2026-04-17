import { useState } from 'react';

export function useWorkspace() {
    const [activeTab, setActiveTab] = useState('explorer');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeTabPanel, setActiveTabPanel] = useState<'editor' | 'preview'>('editor');
    const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
    const [isConflictModalOpen, setIsConflictModalOpen] = useState(false);
    const [isTemplatePickerOpen, setIsTemplatePickerOpen] = useState(false);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    return {
        activeTab,
        setActiveTab,
        sidebarOpen,
        setSidebarOpen,
        toggleSidebar,
        activeTabPanel,
        setActiveTabPanel,
        isDeployModalOpen,
        setIsDeployModalOpen,
        isConflictModalOpen,
        setIsConflictModalOpen,
        isTemplatePickerOpen,
        setIsTemplatePickerOpen
    };
}
