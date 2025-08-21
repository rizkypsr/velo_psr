"use client";

import { useAgent } from "@/hooks/use-agent";
import { useAzureSpeech } from "@/hooks/use-azure-speech";
import { useEffect, useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { VideoContainer } from "@/components/VideoContainer";
import { LogoutButton } from "@/components/auth/LogoutButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Settings } from "lucide-react";

type AppMode = 'chat' | 'voice';


export default function Home() {
  const [appMode, setAppMode] = useState<AppMode>('chat');
  const [inputMessage, setInputMessage] = useState<string>("")
  const [showThinking, setShowThinking] = useState<boolean>(false)
  const [isSafari, setIsSafari] = useState(false);


  const {
    isConnected,
    isConnecting,
    messages,
    agent,
    videoState,
    isLoading,
    idleVideoRef: didIdleVideoRef,
    videoRef: didStreamVideoRef,
    connect,
    chat
  } = useAgent();
  const {
    transcript,
    isListening: listening,
    isConnected: speechConnected,
    connect: connectSpeech,
    disconnect: disconnectSpeech,
    startListening,
    clearTranscript
  } = useAzureSpeech()

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      const ua = navigator.userAgent.toLowerCase();
      const isIOS = /iphone|ipad|ipod/.test(ua);

      let browser: "safari" | "chrome" | "firefox" | "edge" | "other" = "other";

      if (isIOS) {
        if (/crios/.test(ua)) browser = "chrome";
        else if (/fxios/.test(ua)) browser = "firefox";
        else if (/edgios/.test(ua)) browser = "edge";
        else if (/safari/.test(ua)) browser = "safari";
      }

      setIsSafari(isIOS);
    }
  }, []);


  useEffect(() => {
    const connectAgent = async () => {
      await connect()
    }
    connectAgent()
  }, [])

  useEffect(() => {
    if (appMode === 'chat') {
      disconnectSpeech()
    } else {
      connectSpeech()
    }
  }, [appMode])

  useEffect(() => {
    if (speechConnected && appMode === 'voice' && !isSafari) {
      startListening()
    }
  }, [speechConnected, appMode])


  useEffect(() => {
    if (!listening && appMode === 'voice' && transcript !== '') {
      console.log(transcript);

      try {
        setShowThinking(true)
        chat(transcript)
      } catch (error) {
        console.log(`Handle Action: ${error}`);
      } finally {
        setShowThinking(false)
      }
    }
  }, [listening, appMode, transcript])

  useEffect(() => {
    if (videoState === 'STOP') {

      if (appMode === 'voice' && !isSafari) {
        startListening()
      }

      setInputMessage("")
      clearTranscript()
    }
  }, [videoState])

  const handleAction = async () => {
    if (!isConnected) return;

    const messageToSend = inputMessage.trim()

    if (!messageToSend) return;

    try {
      setShowThinking(true)
      await chat(messageToSend)
    } catch (error) {
      console.log(`Handle Action: ${error}`);
    } finally {
      setShowThinking(false)
      setInputMessage("")
    }
  }

  return (
    <div className="h-svh bg-gradient-to-br from-black via-gray-900 to-[#3533CD] relative p-4 md:p-12 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#3533CD]/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

      <header className="absolute top-4 left-4 right-4 z-20 w-2/3 mx-auto">
        <div className="flex justify-end items-center space-x-4">
          {/* Connection Status */}
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg backdrop-blur-sm border ${isConnected
            ? 'bg-green-500/20 border-green-400/30 text-green-400'
            : isConnecting
              ? 'bg-yellow-500/20 border-yellow-400/30 text-yellow-400'
              : 'bg-red-500/20 border-red-400/30 text-red-400'
            }`}>
            <div className={`w-2 h-2 rounded-full ${isConnected
              ? 'bg-green-400 animate-pulse'
              : isConnecting
                ? 'bg-yellow-400 animate-spin'
                : 'bg-red-400'
              }`}></div>
            <span className="text-xs md:text-sm font-medium">
              {isConnected ? 'Connected' : isConnecting ? 'Connecting...' : 'Disconnected'}
            </span>
          </div>
          
          {/* Settings Dropdown */}
           <DropdownMenu>
             <DropdownMenuTrigger className="cursor-pointer p-2 rounded-lg bg-black/20 backdrop-blur-xl border border-white/20 hover:bg-white/10 transition-colors">
               <Settings className="w-4 h-4 text-white" />
             </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-black/80 backdrop-blur-xl border-white/20">
              <DropdownMenuItem asChild className="cursor-pointer">
                 <LogoutButton className="w-full justify-start border-none bg-transparent hover:bg-white/5 hover:text-white text-white" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="pt-20 flex flex-col lg:flex-row gap-4 lg:gap-6 h-full">
        {/* Video Panel - Top on mobile, right on desktop */}
        <div className="order-1 lg:order-2 flex-shrink-0 lg:flex-1 lg:h-full">
          <VideoContainer
            didStreamVideoRef={didStreamVideoRef}
            didIdleVideoRef={didIdleVideoRef}
            isLoading={isLoading}
            isConnected={isConnected}
            isConnecting={isConnecting}
            connect={connect}
          />
        </div>

        {/* Chat Panel - Bottom on mobile, left on desktop */}
        <div className="order-2 lg:order-1 flex-1 h-80 md:h-full lg:max-w-2xl">
          <ChatPanel
            appMode={appMode}
            setAppMode={setAppMode}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            messages={messages}
            showThinking={showThinking}
            isConnected={isConnected}
            isConnecting={isConnecting}
            isLoading={isLoading}
            videoState={videoState}
            agent={agent}
            transcript={transcript}
            listening={listening}
            isSafari={isSafari}
            handleAction={handleAction}
            startListening={startListening}
          />
        </div>
      </main>
    </div>
  );
}
