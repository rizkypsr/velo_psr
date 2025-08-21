"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Loader2, AlertCircle } from "lucide-react"

interface VideoContainerProps {
  didStreamVideoRef: React.RefObject<HTMLVideoElement | null>
  didIdleVideoRef: React.RefObject<HTMLVideoElement | null>
  isLoading: boolean
  isConnected: boolean
  isConnecting: boolean
  connect: () => void
}

export const VideoContainer = React.memo(function VideoContainer({
  didStreamVideoRef,
  didIdleVideoRef,
  isLoading,
  isConnected,
  isConnecting,
  connect
}: VideoContainerProps) {
  return (
    <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:h-full bg-black/40 rounded-2xl overflow-hidden border border-white/20 shadow-2xl">
      {/* Stream Video */}
      <video
        ref={didStreamVideoRef}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out"
        playsInline
        style={{ opacity: 0 }}
      />

      {/* Idle Video */}
      <video
        ref={didIdleVideoRef}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out"
        autoPlay
        playsInline
        loop
        muted
        style={{ opacity: 1 }}
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center text-white">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p className="text-sm">Processing...</p>
          </div>
        </div>
      )}

      {/* Connection Controls */}
      {!isConnected && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
          <div className="text-center text-white p-6">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
            <h3 className="text-lg font-semibold mb-2">
              {isConnecting ? 'Connecting to Agent' : 'Agent Disconnected'}
            </h3>
            <p className="text-sm text-white/80 mb-4">
              {isConnecting ? 'Please wait while we establish connection...' : 'Click to reconnect to the AI agent'}
            </p>
            <Button
              onClick={connect}
              className="bg-[#3533CD] hover:bg-[#3533CD]/80 text-white"
              disabled={isLoading || isConnecting}
            >
              {isConnecting || isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Connecting...
                </>
              ) : (
                'Connect Agent'
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
})