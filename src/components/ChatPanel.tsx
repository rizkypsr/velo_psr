"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Agent } from "@d-id/client-sdk";
import { Loader2, Send, Mic } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type AppMode = 'chat' | 'voice';
type VideoState = 'STOP' | string;

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

type ChatPanelProps = {
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  inputMessage: string;
  setInputMessage: (message: string) => void;
  messages: Message[];
  showThinking: boolean;
  isConnected: boolean;
  isConnecting: boolean;
  isLoading: boolean;
  videoState: VideoState;
  agent: Agent | null;
  transcript: string;
  listening: boolean;
  isSafari: boolean;
  handleAction: () => Promise<void>;
  startListening: () => void;
};

export function ChatPanel({
  appMode,
  setAppMode,
  inputMessage,
  setInputMessage,
  messages,
  showThinking,
  isConnected,
  isConnecting,
  isLoading,
  videoState,
  agent,
  transcript,
  listening,
  isSafari,
  handleAction,
  startListening,
}: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    // Add a small delay to ensure DOM is fully updated
    const timer = setTimeout(() => {
      scrollToBottom();
    }, 100);

    return () => clearTimeout(timer);
  }, [messages, isClient]);
  return (
    <div className="h-full flex flex-col bg-black/20 rounded-2xl border border-white/20 backdrop-blur-sm">
      {/* Chat Header */}
      <div className="p-4 md:p-6 border-b border-white/20">
        <div className="flex items-center justify-center">
          {/* Mode Toggle - Prominent placement */}
          <div className="bg-black/40 backdrop-blur-sm border border-white/20 rounded-full p-1 flex items-center space-x-1">
            <button
              onClick={() => setAppMode('chat')}
              disabled={!isConnected}
              className={`px-3 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-medium transition-all duration-300 ${
                !isConnected 
                  ? 'text-white/30 cursor-not-allowed'
                  : appMode === 'chat'
                    ? 'bg-[#3533CD] text-white shadow-lg cursor-pointer'
                    : 'text-white/70 hover:text-white hover:bg-white/10 cursor-pointer'
                }`}
            >
              💬 Chat Mode
            </button>
            <button
              onClick={() => setAppMode('voice')}
              disabled={!isConnected}
              className={`px-3 md:px-4 py-1 md:py-2 rounded-full text-xs md:text-sm font-medium transition-all duration-300 ${
                !isConnected 
                  ? 'text-white/30 cursor-not-allowed'
                  : appMode === 'voice'
                    ? 'bg-green-500 text-white shadow-lg cursor-pointer'
                    : 'text-white/70 hover:text-white hover:bg-white/10 cursor-pointer'
                }`}
            >
              🎤 Voice Mode
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-scroll mb-6 px-2 md:px-4 py-4 custom-scrollbar max-h-full">
        {messages.map((message, index) => (

          <div key={index} className="animate-in slide-in-from-bottom-2 duration-300">
            <div className={`flex ${message?.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className="flex items-start space-x-3 max-w-2xl">
                {message?.role === 'assistant' && (
                  <Avatar className="w-8 h-8 flex-shrink-0 pointer-events-none select-none">
                    <AvatarImage
                      src={agent?.presenter?.thumbnail || "/images/veco-character.png"}
                      className="pointer-events-none select-none"
                      draggable={false}
                    />
                    <AvatarFallback className="pointer-events-none select-none">AI</AvatarFallback>
                  </Avatar>
                )}
                <div className="flex flex-col flex-1">
                  <Card
                    className={`${message?.role === 'user'
                      ? "p-4 mb-4 bg-gradient-to-r from-[#1e2761] to-[#3a8dde] rounded-2xl shadow-lg border-0"
                      : "p-4 bg-black/40 text-white border-white/20 text-base md:text-lg shadow-md rounded-xl"
                      }`}
                  >
                    {message?.role === 'user' ? (
                      <p className="text-white text-base leading-relaxed font-medium">{message?.content}</p>
                    ) : (
                      <p className="text-base leading-relaxed font-medium">{message?.content}</p>
                    )}
                  </Card>
                </div>
                {message?.role === 'user' && (
                  <Avatar className="w-8 h-8 flex-shrink-0 pointer-events-none select-none">
                    <AvatarFallback className="bg-purple-500 text-white pointer-events-none select-none">U</AvatarFallback>
                  </Avatar>
                )}
              </div>
            </div>
          </div>
        ))}
        {/* AI thinking bubble */}
        {showThinking && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-3 max-w-2xl">
              <Avatar className="w-8 h-8 flex-shrink-0 pointer-events-none select-none">
                <AvatarImage
                  src={agent?.presenter?.thumbnail || "/images/veco-character.png"}
                  className="pointer-events-none select-none"
                  draggable={false}
                />
                <AvatarFallback className="pointer-events-none select-none">AI</AvatarFallback>
              </Avatar>
              <div className="flex flex-col flex-1">
                <Card className="p-4 bg-black/40 text-white border-white/20 text-base md:text-lg shadow-md flex items-center space-x-2">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  <span>AI is thinking...</span>
                </Card>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Mobile responsive */}
      <div className="mt-4 md:mt-8">
        {/* Input Area with Voice Controls - Mobile responsive */}
        <div className="flex items-center space-x-1 md:space-x-2 px-2">
          <div className="flex-1 relative">
            {/* Show mic button when in voice mode and not listening and no transcript */}
            {appMode === 'voice' && !listening && !transcript && videoState === 'STOP' ? (
              <Button
                onClick={startListening}
                disabled={!isConnected || isConnecting || videoState !== 'STOP'}
                className="w-full h-10 md:h-12 bg-blue-600 hover:bg-blue-700 text-white border border-blue-400/30 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <Mic className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-sm md:text-base">
                  {videoState !== 'STOP' ? "Character is speaking..." :
                    isConnected ? (isSafari ? `Press to speak (${isSafari})` : "Press to speak") :
                      isConnecting ? "Connecting..." :
                        "Connect to agent first"}
                </span>
              </Button>
            ) : (
              <Input
              suppressHydrationWarning
                value={
                  (appMode === 'voice'
                    ? (listening ? '🎤 Listening...' : transcript ? `"${transcript}"` : '')
                    : (inputMessage || transcript))
                }
                onChange={(e) => appMode === 'chat' && setInputMessage(e.target.value)}
                placeholder={
                  appMode === 'voice' ?
                    (videoState !== 'STOP' ? "🎬 Character is speaking..." :
                      listening ? "🎤 Listening..." :
                        isConnected ? "🎤 Voice Mode: Press microphone to speak" :
                          isConnecting ? "🔄 Connecting to agent..." :
                            "Connect to agent first...") :
                    (videoState !== 'STOP' ? "🎬 Character is speaking..." :
                      listening ? "🎤 Listening..." :
                        isConnected ? `Type to ...` :
                          isConnecting ? "🔄 Connecting to agent..." :
                            "Connect to agent first...")
                }
                disabled={appMode === 'voice' || !isConnected || isConnecting || isLoading || (appMode === 'chat' && listening) || videoState !== 'STOP'}
                className={`bg-black/40 border-[#3533CD]/30 text-white placeholder:text-white/60 pr-16 md:pr-24 text-sm md:text-base focus:border-[#3533CD] focus:ring-[#3533CD] disabled:opacity-50 ${isClient && listening ? (appMode === 'voice' ? 'border-green-400 shadow-green-400/20 shadow-lg' : 'border-green-400 shadow-green-400/20 shadow-lg') : ''
                  } ${isClient && transcript && appMode === 'chat' ? 'text-yellow-300' : ''
                  } ${isClient && appMode === 'voice' ? 'bg-green-500/10 border-green-400/30' : ''
                  }`}
                onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && appMode === 'chat' && handleAction()}
                readOnly={appMode === 'voice'}
              />
            )}

            {/* Voice Controls - Mobile responsive */}
            <div className="absolute right-1 top-1 flex space-x-0.5 md:space-x-1">
              {/* Send/Stop Button - Only show in Chat Mode */}
              {appMode === 'chat' && (
                <Button
                  onClick={async () => {
                    await handleAction()
                  }}
                  size="icon"
                  disabled={!isConnected || isConnecting || isLoading || (!inputMessage.trim() && !transcript && !listening) || videoState !== 'STOP'}
                  className={`h-6 w-6 md:h-8 md:w-8 ${isClient && listening ? 'bg-red-500 hover:bg-red-600' : 'bg-[#3533CD] hover:bg-[#3533CD]/80'
                    } disabled:opacity-50`}
                  title={
                    videoState !== 'STOP' ? "Character is speaking, please wait" :
                      listening ? "Stop recording and send" :
                        `Send Message`
                  }
                >
                  {isLoading ? (
                    <Loader2 className="h-3 w-3 md:h-4 md:w-4 animate-spin" />
                  ) : listening ? (
                    <svg className="h-3 w-3 md:h-4 md:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <Send className="h-3 w-3 md:h-4 md:w-4" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Mode Status Indicator */}
        <div className="mt-2 text-center px-2">
          {/* App Mode Status */}
          <div className="mb-2">
            <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${isClient && appMode === 'voice' ? 'bg-green-500/20 text-green-400 border border-green-400/30' : 'bg-blue-500/20 text-blue-400 border border-blue-400/30'
              }`}>
              <div className={`w-2 h-2 rounded-full ${isClient && appMode === 'voice' ? 'bg-green-400' : 'bg-blue-400'
                } ${isClient && listening ? 'animate-pulse' : ''}`}></div>
              <span>
                {appMode === 'voice' ? '🎤 Voice Mode' : '💬 Chat Mode'} -
                {appMode === 'voice' ?
                  (isSafari ? 'Manual button press required (iOS)' : 'Hands-free conversation') :
                  'Manual text input'
                }
              </span>
            </div>
          </div>

          {/* Voice Status Indicator - Mobile responsive */}
          {isClient && (listening || videoState !== 'STOP') && (
            <div>
              {videoState !== 'STOP' && (
                <div className="flex items-center justify-center space-x-2 text-orange-400">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                  <span className="text-xs md:text-sm">🎬 Character is speaking...</span>
                </div>
              )}
              {listening && videoState === 'STOP' && (
                <div className="flex flex-col items-center justify-center space-y-1 md:space-y-2">
                  <div className="flex items-center space-x-2 text-green-400">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
                    <span className="text-xs md:text-sm">🎤 Listening...</span>
                  </div>
                  <div className="text-[10px] md:text-xs text-white/60">
                    {appMode === 'voice' ?
                      (isSafari ?
                        'Speak naturally - On iOS browsers, press the microphone button for each new voice input' :
                        'Speak naturally - Recognition will stop when you finish speaking'
                      ) :
                      'Click 🎤 button to stop or press ESC to stop'
                    }
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}