import { useState } from 'react';
import TitleBar from './components/TitleBar';
import AvatarCanvas from './components/Avatar/AvatarCanvas';
import ChatPanel from './components/Chat/ChatPanel';
import { useCompanionStore } from './store/companionStore';

export default function App() {
    const [showChat, setShowChat] = useState(true);
    const { isConnected, companionName } = useCompanionStore();

    return (
        <div className="h-screen w-screen flex flex-col bg-dark-500 overflow-hidden">
            {/* Custom Title Bar */}
            <TitleBar />

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Avatar Section */}
                <div className="flex-1 relative flex items-center justify-center">
                    {/* Background gradient */}
                    <div className="absolute inset-0 bg-gradient-to-b from-dark-400 to-dark-500" />

                    {/* Avatar container with glow */}
                    <div className="relative z-10 w-full h-full flex items-center justify-center">
                        <div className="avatar-glow rounded-full">
                            <AvatarCanvas />
                        </div>
                    </div>

                    {/* Connection status */}
                    <div className="absolute bottom-6 left-6 flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-sm text-gray-400">
                            {isConnected ? `${companionName} is online` : 'Connecting...'}
                        </span>
                    </div>

                    {/* Toggle chat button */}
                    <button
                        onClick={() => setShowChat(!showChat)}
                        className="absolute bottom-6 right-6 p-3 rounded-full glass hover:bg-white/10 transition-colors"
                        title={showChat ? 'Hide chat' : 'Show chat'}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </button>
                </div>

                {/* Chat Panel */}
                {showChat && (
                    <div className="w-96 border-l border-dark-100">
                        <ChatPanel />
                    </div>
                )}
            </div>
        </div>
    );
}
