'use client';

import { useState, useCallback, useEffect } from 'react';
import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';

interface AzureSpeechHookReturn {
    transcript: string;
    isListening: boolean;
    isConnected: boolean;
    error: string | null;
    connect: () => Promise<void>;
    disconnect: () => void;
    startListening: () => Promise<void>;
    clearTranscript: () => void;
}

const log = (message: string, data?: any) => {
    console.log(`[AzureSpeech] ${message}`, data || '');
};

export function useAzureSpeech(): AzureSpeechHookReturn {
    const [transcript, setTranscript] = useState<string>('');
    const [isListening, setIsListening] = useState<boolean>(false);
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const connect = useCallback(async () => {
        try {
            log('Connecting to Azure Speech Service...');
            setError(null);

            const speechKey = process.env.NEXT_PUBLIC_AZURE_SPEECH_KEY;
            if (!speechKey) {
                throw new Error('Azure Speech key not found in environment variables');
            }

            setIsConnected(true);
            log('Connected to Azure Speech Service');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
            log('Connection error:', errorMessage);
            setError(`Failed to connect to Azure Speech Service: ${errorMessage}`);
            setIsConnected(false);
        }
    }, []);

    const disconnect = useCallback(() => {
        log('Disconnecting from Azure Speech Service...');
        setIsConnected(false);
        setIsListening(false);
        setTranscript('');
        setError(null);
        log('Disconnected from Azure Speech Service');
    }, []);

    const startListening = useCallback(async () => {
        if (isListening || !isConnected) {
            log('Cannot start listening: already listening or not connected');
            return;
        }

        try {
            setError(null);
            setTranscript('');
            setIsListening(true);

            const speechKey = process.env.NEXT_PUBLIC_AZURE_SPEECH_KEY;
            if (!speechKey) {
                throw new Error('Azure Speech key not found in environment variables');
            }

            // Recreate configs and recognizer each time
            const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(speechKey, 'eastasia');
            speechConfig.speechRecognitionLanguage = 'en-US';
            speechConfig.setProperty(
                SpeechSDK.PropertyId.SpeechServiceConnection_EndSilenceTimeoutMs,
                "3000"
            );

            const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
            const recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);

            // Set up event handlers (move from connect)
            recognizer.canceled = (_, e) => {
                log('Recognition canceled:', e.reason);
                if (e.reason === SpeechSDK.CancellationReason.Error) {
                    setError(`Speech recognition error: ${e.errorDetails}`);
                }
                recognizer.close(); // Clean up
                setIsListening(false);
            };

            recognizer.sessionStarted = () => {
                log('Session started');
            };

            recognizer.sessionStopped = () => {
                log('Session stopped');
                setIsListening(false);
            };

            recognizer.recognizeOnceAsync(
                (result) => {
                    if (result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
                        setTranscript(result.text);
                    } else if (result.reason === SpeechSDK.ResultReason.NoMatch) {
                        setTranscript('');
                    }
                    recognizer.close(); // Ensure cleanup after success
                    setIsListening(false);
                },
                (err) => {
                    log('Failed to complete recognition:', err);
                    setError(`Failed to complete speech recognition: ${err}`);
                    recognizer.close(); // Clean up
                    setIsListening(false);
                }
            );
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
            log('Start listening error:', errorMessage);
            setError(`Failed to start listening: ${errorMessage}`);
            setIsListening(false);
        }
    }, [isListening, isConnected]);

    const clearTranscript = useCallback(() => {
        log('Clearing transcript');
        setTranscript('');
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            disconnect();
        };
    }, [disconnect]);

    return {
        transcript,
        isListening,
        isConnected,
        error,
        connect,
        disconnect,
        startListening,
        clearTranscript,
    };
}