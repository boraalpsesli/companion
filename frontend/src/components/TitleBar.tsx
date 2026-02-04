import { useState, useEffect } from 'react';

export default function TitleBar() {
    const [isMaximized, setIsMaximized] = useState(false);

    useEffect(() => {
        const checkMaximized = async () => {
            if (window.electronAPI) {
                const maximized = await window.electronAPI.isMaximized();
                setIsMaximized(maximized);
            }
        };
        checkMaximized();
    }, []);

    const handleMinimize = () => window.electronAPI?.minimize();
    const handleMaximize = async () => {
        await window.electronAPI?.maximize();
        setIsMaximized(!isMaximized);
    };
    const handleClose = () => window.electronAPI?.close();

    return (
        <div className="title-bar h-10 flex items-center justify-between px-4 bg-dark-400 border-b border-dark-100">
            {/* App title */}
            <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                    <span className="text-xs font-bold">AI</span>
                </div>
                <span className="text-sm font-medium text-gray-300">AI Companion</span>
            </div>

            {/* Window controls */}
            <div className="flex items-center gap-1">
                {/* Minimize */}
                <button
                    onClick={handleMinimize}
                    className="w-10 h-8 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                    title="Minimize"
                >
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                </button>

                {/* Maximize */}
                <button
                    onClick={handleMaximize}
                    className="w-10 h-8 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                    title={isMaximized ? 'Restore' : 'Maximize'}
                >
                    <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isMaximized ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 4H6a2 2 0 00-2 2v2m0 8v2a2 2 0 002 2h2m8-16h2a2 2 0 012 2v2m0 8v2a2 2 0 01-2 2h-2" />
                        ) : (
                            <rect x="4" y="4" width="16" height="16" rx="2" strokeWidth={2} />
                        )}
                    </svg>
                </button>

                {/* Close */}
                <button
                    onClick={handleClose}
                    className="w-10 h-8 flex items-center justify-center hover:bg-red-500/80 rounded transition-colors group"
                    title="Close"
                >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
