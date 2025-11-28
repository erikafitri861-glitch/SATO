"use client";

import BarcodeScanner from "./components/BarcodeScanner";
import Footer from "./components/Footer";
import PrintPage from "./components/PrintPage Ori";

import { useState } from "react";

export default function Home() {
  const [isStart, setIsStart] = useState(true);
  const [hasilScan, setHasilScan] = useState("");

  const handleScan = (value) => {
    setHasilScan(value);
    if (value !== "") {
      setIsStart(false);
    }
  };

  const handleButton = () => {
    setHasilScan("");
    setIsStart(true);
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-top bg-zinc-50 font-sans">
      <div id="Header" className="flex justify-center top-0 p-4 w-full">
        <p className="text-black text-3xl font-semibold">PRODUCTION VOUCHER</p>
      </div>

      <div id="content" className="w-full max-w-[40em] mt-6">
        {isStart ? (
          <div className="flex flex-col items-center justify-center text-black gap-4">
            <BarcodeScanner onScan={handleScan} isStart={isStart} />
            <div className="border-1 border-zinc-200 bg-zinc-100 w-90 max-w-[40em] mx-auto h-auto rounded-lg py-2 px-6">
              <ul className="list-decimal px-2">
                <li>Berikan izin akses Kamera untuk menggunakan scanner</li>
                <li>
                  Arahkan kamera ke barcode, pastikan kamera jelas tidak
                  terhalang
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <PrintPage hasilScan={hasilScan} handleButton={handleButton} />
        )}
      </div>

      <div id="footer" className="w-full absolute bottom-0">
        <Footer />
      </div>
    </div>
  );
}
