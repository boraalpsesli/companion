import { create } from 'zustand';

interface CompanionState {
    // Connection
    isConnected: boolean;
    socket: WebSocket | null;
    clientId: string;

    // Companion info
    companionName: string;

    // Chat
    currentResponse: string;
    isResponding: boolean;

    // Actions
    connect: () => void;
    disconnect: () => void;
    sendMessage: (content: string) => Promise<void>;
    setCompanionName: (name: string) => void;
}

const BACKEND_URL = 'ws://127.0.0.1:8765';

export const useCompanionStore = create<CompanionState>((set, get) => ({
    // Initial state
    isConnected: false,
    socket: null,
    clientId: `client-${Date.now()}`,
    companionName: 'Luna',
    currentResponse: '',
    isResponding: false,

    // Connect to backend
    connect: () => {
        const { clientId, socket } = get();

        // Don't reconnect if already connected
        if (socket?.readyState === WebSocket.OPEN) return;

        const ws = new WebSocket(`${BACKEND_URL}/ws/${clientId}`);

        ws.onopen = () => {
            console.log('✅ Connected to AI Companion backend');
            set({ isConnected: true, socket: ws });
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            switch (data.type) {
                case 'response_start':
                    set({ currentResponse: '', isResponding: true });
                    break;
                case 'response_chunk':
                    set((state) => ({
                        currentResponse: state.currentResponse + data.content
                    }));
                    break;
                case 'response_end':
                    set({ isResponding: false });
                    break;
                case 'pong':
                    // Heartbeat response
                    break;
            }
        };

        ws.onerror = (error) => {
            console.error('❌ WebSocket error:', error);
        };

        ws.onclose = () => {
            console.log('🔌 Disconnected from backend');
            set({ isConnected: false, socket: null });

            // Auto-reconnect after 3 seconds
            setTimeout(() => {
                get().connect();
            }, 3000);
        };

        set({ socket: ws });
    },

    // Disconnect from backend
    disconnect: () => {
        const { socket } = get();
        socket?.close();
        set({ isConnected: false, socket: null });
    },

    // Send a message
    sendMessage: async (content: string) => {
        const { socket, isConnected } = get();

        if (!isConnected || !socket) {
            console.warn('Cannot send message: not connected');
            return;
        }

        socket.send(JSON.stringify({
            type: 'text',
            content
        }));

        // Wait for response to complete
        return new Promise((resolve) => {
            const checkComplete = () => {
                if (!get().isResponding) {
                    resolve();
                } else {
                    setTimeout(checkComplete, 100);
                }
            };
            setTimeout(checkComplete, 100);
        });
    },

    setCompanionName: (name: string) => {
        set({ companionName: name });
    }
}));

// Auto-connect on import
if (typeof window !== 'undefined') {
    // Small delay to ensure the store is ready
    setTimeout(() => {
        useCompanionStore.getState().connect();
    }, 500);
}
