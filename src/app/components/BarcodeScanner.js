"use client";

import { useEffect, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { SyncLoader } from "react-spinners";

export default function BarcodeScanner({ onScan, isStart }) {
  const [isReady, setReady] = useState(false);
  const [previewVideo, setPreviewVideo] = useState();

  useEffect(() => {
    if (!isStart) {
      setReady(false);
      return;
    }

    const codeReader = new BrowserMultiFormatReader();
    let isMounted = true;
    let canScan = false;

    //* Delay sebelum allow scanning untuk mencegah scan langsung setelah tombol "Kembali" diklik
    const enableScanDelay = setTimeout(() => {
      canScan = true;
    }, 1000); // 1 detik delay

    const startScanner = async () => {
      try {
        const videoConstraints = {
          facingMode: { ideal: "environment" },
        };

        const previewElem = document.getElementById("video-preview");
        if (!previewElem || !isMounted) return;

        await codeReader.decodeFromVideoDevice(
          null,
          previewElem,
          (result, err) => {
            if (result && isMounted && canScan) {
              onScan(result.getText());
            }
          },
          videoConstraints
        );

        if (isMounted) {
          setReady(true);
        }
      } catch (err) {
        console.error("Camera error:", err);
      }
    };

    setReady(false); // Reset ready state
    startScanner();

    // Cleanup function
    return () => {
      isMounted = false;
      canScan = false;
      clearTimeout(enableScanDelay);

      if (codeReader && typeof codeReader.reset === "function") {
        codeReader.reset();
      }

      const previewElem = document.getElementById("video-preview");
      if (previewElem && previewElem.srcObject) {
        const stream = previewElem.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach((track) => track.stop());
        previewElem.srcObject = null;
      }
    };
  }, [isStart, onScan]);

  return (
    <div className="flex flex-col items-center justify-center px-6 w-full h-auto text-black">
      {isReady ? null : (
        <div className="h-20 flex flex-col items-center justify-center gap-4">
          <p className="">Mengaktifkan kamera...</p>
          <SyncLoader />
        </div>
      )}

      <video id="video-preview" className="rounded-lg w-full" />
    </div>
  );
}
