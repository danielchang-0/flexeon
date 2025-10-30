import { useEffect, useState } from "react";

export default function usePoseServer(base64Frame: string | null, exercise: string) {
  const [poseData, setPoseData] = useState<any>(null);

  useEffect(() => {
    if (!base64Frame) return;

    const sendFrame = async () => {
      try {
        const res = await fetch("http://192.168.1.223/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: base64Frame,
            exercise: exercise,
            side: "r",
          }),
        });

        const data = await res.json();
        setPoseData(data);
      } catch (err) {
        console.error("Pose server error:", err);
      }
    };

    sendFrame();
  }, [base64Frame, exercise]);

  return poseData;
}
