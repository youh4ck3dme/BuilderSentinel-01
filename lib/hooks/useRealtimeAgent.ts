import { useState, useRef, useCallback } from 'react';

export function useRealtimeAgent() {
    const [isActive, setIsActive] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const pcRef = useRef<RTCPeerConnection | null>(null);
    const dcRef = useRef<RTCDataChannel | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const addLog = useCallback((msg: string) => {
        setLogs(prev => [...prev.slice(-10), `[Voice] ${msg}`]);
    }, []);

    const startSession = async () => {
        setIsActive(true);
        addLog("Requesting microphone access...");

        try {
            // Get a session token for OpenAI Realtime API
            addLog("Fetching Ephemeral Token...");
            const tokenResponse = await fetch("/api/realtime/token");
            if (!tokenResponse.ok) throw new Error("Failed to fetch WebRTC token");
            
            const data = await tokenResponse.json();
            const EPHEMERAL_KEY = data.client_secret?.value;
            
            if (!EPHEMERAL_KEY) throw new Error("No ephemeral key returned");
            addLog("Token received. Initializing WebRTC...");

            // Create a peer connection
            const pc = new RTCPeerConnection();
            pcRef.current = pc;

            // Set up to play remote audio from the model
            if (!audioRef.current) {
                audioRef.current = document.createElement("audio");
                audioRef.current.autoplay = true;
            }
            pc.ontrack = (e) => {
                if (audioRef.current) {
                    audioRef.current.srcObject = e.streams[0];
                }
            };

            // Add local audio track for microphone input in the browser
            const ms = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            pc.addTrack(ms.getTracks()[0]);

            // Set up data channel for sending and receiving events
            const dc = pc.createDataChannel("oai-events");
            dcRef.current = dc;

            dc.addEventListener("message", (e) => {
                try {
                    const event = JSON.parse(e.data);
                    if (event.type === 'response.text.delta') {
                        // Can log or process text stream from voice if needed
                    }
                } catch {
                    // Ignore parse errors from generic messages
                }
            });

            // Start the session using the Session Description Protocol (SDP)
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            const baseUrl = "https://api.openai.com/v1/realtime";
            const model = "gpt-4o-realtime-preview-2024-12-17";
            const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
                method: "POST",
                body: offer.sdp,
                headers: {
                    Authorization: `Bearer ${EPHEMERAL_KEY}`,
                    "Content-Type": "application/sdp",
                },
            });

            if (!sdpResponse.ok) throw new Error("Failed connecting to Realtime API");

            const answer = {
                type: "answer" as RTCSdpType,
                sdp: await sdpResponse.text(),
            };
            await pc.setRemoteDescription(answer);
            
            setIsConnected(true);
            addLog("Connected! Start speaking.");

        } catch (error: unknown) {
             addLog(`Error: ${error instanceof Error ? error.message : String(error)}`);
             stopSession();
        }
    };

    const stopSession = () => {
        if (pcRef.current) {
            pcRef.current.close();
            pcRef.current = null;
        }
        if (dcRef.current) {
            dcRef.current.close();
            dcRef.current = null;
        }
        setIsActive(false);
        setIsConnected(false);
        addLog("Session closed.");
    };

    const sendTextMessage = (text: string) => {
        if (dcRef.current && dcRef.current.readyState === 'open') {
            const event = {
                type: "conversation.item.create",
                item: {
                    type: "message",
                    role: "user",
                    content: [
                        {
                            type: "input_text",
                            text,
                        },
                    ],
                },
            };
            dcRef.current.send(JSON.stringify(event));
            dcRef.current.send(JSON.stringify({type: "response.create"}));
        }
    };

    return {
        isActive,
        isConnected,
        startSession,
        stopSession,
        sendTextMessage,
        voiceLogs: logs
    };
}
