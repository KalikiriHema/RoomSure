"use client";

import { useRef, useState } from "react";
import Link from "next/link";

export default function LiveCameraRegisterPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreaming(true);
      }
    } catch {
      setError("Camera access denied or unavailable. Live camera is required (gallery uploads are disabled).");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      setCapturedImage(canvas.toDataURL("image/jpeg", 0.85));
    }
  };

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/dashboard" className="text-sm hover:text-white">
            &larr; Back to Dashboard
          </Link>
          <span className="text-sm font-semibold text-[#DFDFD6]">Live-Camera Only</span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-[#18181B]">Live-Camera Property Verification</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          To keep Roomsure 100% trust-first, gallery uploads are disabled. Capture your building,
          rooms, and dining area live.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="mt-6 rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-4">
          <video ref={videoRef} autoPlay playsInline className="w-full rounded-lg bg-[#18181B]" />
          <canvas ref={canvasRef} className="hidden" />

          <div className="mt-4 flex gap-3">
            {!streaming ? (
              <button
                onClick={startCamera}
                className="rounded-lg bg-[#5E6B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#18181B]"
              >
                Open Live Camera
              </button>
            ) : (
              <button
                onClick={capturePhoto}
                className="rounded-lg bg-[#5E6B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#18181B]"
              >
                Capture Photo
              </button>
            )}
          </div>

          {capturedImage && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase text-emerald-400">
                Captured Live Photo (Ready to Upload)
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={capturedImage} alt="Captured live" className="w-full rounded-lg border border-slate-700" />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
