import { useEffect, useRef } from "react";
import { useFrameProcessor } from "react-native-vision-camera";
import { runOnJS } from "react-native-worklets";
import io from "socket.io-client";

interface UseSocketPoseDetectProps {
  serverUrl: string;
  exercise?: string;
  side?: "l" | "r";
  fps?: number;
}

export default function useSocketPoseDetect({
  serverUrl,
  exercise = "HEEL_SLIDES",
  side = "r",
  fps = 5,
}: UseSocketPoseDetectProps) {
  const socketRef = useRef<any>(null);
  const lastSent = useRef(0);

  
    useEffect(() => {
    const socket = io(serverUrl, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => console.log("✅ Connected to Flask server"));
    socket.on("disconnect", () => console.log("❌ Disconnected from Flask"));

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [serverUrl]);


 const sendFrame = async (frame: any) => {
  const now = Date.now();
  const interval = 1000 / fps;
  if (now - lastSent.current < interval) return; // throttle
  lastSent.current = now;

  try {
    const planes = frame?.planes;
    if (!planes || planes.length < 3) return;

    // Pull Y, U, V byte arrays directly
    const y = planes[0].bytes;
    const u = planes[1].bytes;
    const v = planes[2].bytes;

    // 🚀 Send raw bytes — no base64!
    socketRef.current?.emit("frame", {
      y: Array.from(y),
      u: Array.from(u),
      v: Array.from(v),
      width: frame.width,
      height: frame.height,
      exercise,
      side,
    });
  } catch (err) {
    console.error("Frame send error:", err);
  }
};


 const frameProcessor = useFrameProcessor((frame) => {
  'worklet';
  runOnJS(sendFrame)(frame);
}, []);


  return { frameProcessor };
}
