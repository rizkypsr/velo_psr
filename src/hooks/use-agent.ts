"use client";
import { Agent, AgentManager, Auth, ClientKeyAuth, ConnectionState, StreamingState } from "@d-id/client-sdk";
import { useCallback, useState, useRef } from "react";
import { toast } from "sonner";

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    created_at: string
    matches?: any[]
}

export const useAgent = () => {
    const [isConnecting, setIsConnecting] = useState<boolean>(false);
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [agent, setAgent] = useState<Agent | null>(null)
    const [agentManager, setAgentManager] = useState<AgentManager | null>(null)
    const [videoState, setVideoState] = useState<string>('STOP')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const idleVideoRef = useRef<HTMLVideoElement | null>(null)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const messageIdsRef = useRef<Set<string>>(new Set())
    const srcObjectRef = useRef<MediaStream | null>(null)

    const initializeAgent = useCallback(async () => {
        const agentId = process.env.NEXT_PUBLIC_DID_AGENT_ID
        const clientKey = process.env.NEXT_PUBLIC_DID_CLIENT_KEY

        if (!agentId || !clientKey) {
            setError('Agent ID or Client Key is missing')
            return
        }

        try {
            setIsConnecting(true)

            // Dynamic import to avoid SSR issues
            const sdk = await import('@d-id/client-sdk')

            const clientKeyAuth: ClientKeyAuth = {
                type: 'key',
                clientKey: clientKey as string
            }
            const auth: Auth = clientKeyAuth

            const callbacks: any = {
                onSrcObjectReady: (srcObject: MediaStream) => {
                    console.log('onSrcObjectReady', srcObject);
                    // Assign the stream to the video element
                    if (videoRef.current) {
                        videoRef.current.srcObject = srcObject;
                    }

                    srcObjectRef.current = srcObject
                },
                onNewMessage: (messages: Message[], type: 'answer' | 'partial' | 'user') => {
                    // Filter out messages that already exist using persistent Set
                    const newMessages = messages.filter(msg => {
                        if (messageIdsRef.current.has(msg.id)) {
                            return false;
                        }
                        messageIdsRef.current.add(msg.id);
                        return true;
                    });

                    // Only update state if there are new messages
                    if (newMessages.length > 0) {
                        setMessages(prevMessages => [...prevMessages, ...newMessages]);
                    }
                },
                onConnectionStateChange: (state: ConnectionState) => {
                    console.log('onConnectionStateChange', state);

                    switch (state) {
                        case 'connecting':
                            setIsConnecting(true);
                            setIsConnected(false);
                            break;
                        case 'connected':
                            setIsConnecting(false);
                            setIsConnected(true);
                            break;
                        case 'disconnected':
                            setIsConnecting(false);
                            setIsConnected(false);
                            break;
                        default:
                            // Handle any other states by stopping connection
                            setIsConnecting(false);
                            setIsConnected(false);
                            break;
                    }
                },
                onVideoStateChange: async (state: StreamingState) => {
                    console.log('onVideoStateChange', state);
                    setVideoState(state);

                    // if (state === 'START') {
                    //     if (videoRef.current) {
                    //         videoRef.current.muted = false
                    //         videoRef.current.style.opacity = '1';
                    //     }
                    //     if (idleVideoRef.current) {
                    //         idleVideoRef.current.style.opacity = '0';
                    //     }
                    // } else {
                    //     if (videoRef.current) {
                    //         videoRef.current.muted = true
                    //         videoRef.current.style.opacity = '0';
                    //     }
                    //     if (idleVideoRef.current) {
                    //         idleVideoRef.current.style.opacity = '1';
                    //     }
                    // }

                    if (state === "START") {
                        if (videoRef.current && srcObjectRef.current) {
                            videoRef.current.muted = false
                            videoRef.current.srcObject = srcObjectRef.current
                            if (idleVideoRef.current) {
                                idleVideoRef.current.style.opacity = '0'
                            }
                            videoRef.current.style.opacity = '1'
                            await videoRef.current.play()
                        }
                    }
                    else {
                        if (videoRef.current) {
                            videoRef.current.muted = true
                        }
                        if (idleVideoRef.current) {
                            idleVideoRef.current.style.opacity = '1'
                        }
                        if (videoRef.current) {
                            videoRef.current.style.opacity = '0'
                        }
                    }
                },

                //     // Handle different message events
                //     if (event === 'message' && data) {
                //         const newMessage: Message = {
                //             id: `message-${Date.now()}`,
                //             role: 'assistant',
                //             content: typeof data === 'string' ? data : (data as any).content || (data as any).text || '',
                //             created_at: new Date().toISOString()
                //         }
                //         setMessages(prev => [...prev, newMessage])
                //     }
                // },
                // onError: (error: Error) => {
                //     console.log('onError', error);
                //     setError(error.message)
                // }
            }
            const streamOptions = {
                compatibilityMode: "auto" as const,
                streamWarmup: false,
                fluent: true,
            }
            const mode = sdk.ChatMode.Functional

            const agentManager = await sdk.createAgentManager(agentId, {
                auth,
                callbacks,
                streamOptions,
                mode,
            })

            await agentManager.connect()

            const agentData = agentManager.agent
            setAgent(agentData)
            setAgentManager(agentManager)

            // Set idle video URL from agent data
            if (idleVideoRef.current && agentData?.presenter?.idle_video) {
                idleVideoRef.current.src = agentData.presenter.idle_video
            }

            // Add greeting messages from agent data
            if (agentData?.greetings && agentData.greetings.length > 0) {
                const greetingMessages: Message[] = agentData.greetings.map((greeting: string, index: number) => ({
                    id: `greeting-${index}`,
                    role: 'assistant' as const,
                    content: greeting,
                    created_at: new Date().toISOString()
                }))

                // Update both state and persistent ID tracking
                greetingMessages.forEach(msg => messageIdsRef.current.add(msg.id));
                setMessages(prev => [...prev, ...greetingMessages])
            }

            setIsConnected(true)
            setIsConnecting(false)

        } catch (error) {
            const errorMessage = 'Failed to connect to agent';
            setError(errorMessage);
            toast.error(errorMessage);
            setIsConnecting(false);
        }
    }, [])

    const connect = useCallback(async () => {
        await initializeAgent()
    }, [initializeAgent])


    const chat = async (message: string) => {
        console.log(`Chat: Message -> ${message}`);

        if (!agentManager || !isConnected) {
            setError('Agent is not connected')
            return
        }

        if (message !== '') {
            try {
                setIsLoading(true)

                const chatResult = await agentManager?.chat(message)

                return chatResult
            } catch (error) {
                console.error('Chat error:', error);
                const errorMessage = 'Failed to chat with agent';
                setError(errorMessage);
                toast.error(errorMessage);
            } finally {
                setIsLoading(false)
            }
        }
    }

    const disconnect = useCallback(() => {
        if (agentManager) {
            // Note: AgentManager cleanup method needs to be verified from D-ID SDK docs
            setAgentManager(null);
            setIsConnected(false);
            setMessages([]);
            // Clear message IDs cache on disconnect
            messageIdsRef.current.clear();
        }
    }, [agentManager]);

    return {
        isConnected,
        isConnecting,
        messages,
        agent,
        agentManager,
        videoState,
        error,
        isLoading,
        idleVideoRef,
        videoRef,
        connect,
        chat,
        disconnect
    }
}