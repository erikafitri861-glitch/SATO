"use client";

import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import UserID from "@/app/components/UserID";
import BarcodeScanner from "@/app/components/BarcodeScanner";
import ButtonBottom from "@/app/components/ButtonBottom";
import PrintPage from "@/app/components/PrintPage";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  styleContent,
  styleHeaderPage,
  styleTextHeaderPage,
} from "@/app/_utils/styleUtils";
import { FaCheck } from "react-icons/fa";
import { FaTimes } from "react-icons/fa";
import { useProtectPage } from "@/app/_utils/BasicFunction";

export default function page() {
  useProtectPage();
  let sfxGagal = useRef(null);
  let sfxBerhasil = useRef(null);
  // let sfxGagal = new Audio("../../../../../public/assets/gagal1.mp3");
  // let sfxBerhasil = new Audio("../../../../../public/assets/berhasil.mp3");
  const initialState = {
    noWo: null,
    noBag: null,
    isStart: true,
    scanResult: "",
  };

  useEffect(() => {
    sfxGagal.current = new Audio("../../../../../public/assets/gagal1.mp3");
    sfxBerhasil.current = new Audio(
      "../../../../../public/assets/berhasil.mp3"
    );
  }, []);
  const [{ noWo, noBag, isStart, scanResult }, setState] =
    useState(initialState);

  const handleScan = (value) => {
    if (noWo) {
      let hasilScan;
      if (value === noWo) {
        hasilScan = "OK";
      } else {
        hasilScan = "ERROR";
      }

      setState((prev) => ({
        ...prev,
        noBag: value,
        isStart: value === "" ? prev.isStart : false,
        scanResult: hasilScan,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        noWo: value,
        isStart: value === "" ? prev.isStart : false,
      }));

      const startScan = () => {
        return setState((prev) => ({ ...prev, isStart: true }));
      };
      setTimeout(() => startScan(), 1000);
    }
  };

  const getScanResultDisplay = () => {
    if (scanResult === "OK") {
      sfxBerhasil.play();
      return (
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="p-4 w-fit bg-green-100 border-2 border-green-700 rounded-full">
            <FaCheck color="oklch(52.7% 0.154 150.069)" size={80} />
          </div>
          <div className="bg-green-100 flex flex-col justify-center items-center w-full border-2 border-green-700 rounded-lg py-1 px-2">
            {/* <p className="text-green-700 font-semibold text-2xl">
              Scan Berhasil!
            </p> */}
            <p className="text-green-700 font-semibold text-2xl">
              WO Number dan Type Bag sama
            </p>
          </div>
        </div>
      );
    } else if (scanResult === "ERROR") {
      sfxGagal.play();
      return (
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="p-4 w-fit bg-red-100 border-2 border-red-700 rounded-full">
            <FaTimes color="oklch(50.5% 0.213 27.518)" size={80} />
          </div>
          <div className="bg-red-100 flex flex-col justify-center items-center w-full border-2 border-red-700 rounded-lg py-1 px-2">
            {/* <p className="text-red-700 font-semibold text-2xl">Scan Gagal!</p> */}
            <p className="text-red-700 font-semibold text-lg">
              WO Number dan Type Bag berbeda!
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white min-h-screen relative">
      <Navbar />
      <div id="content" className={styleContent}>
        {/* <UserID /> */}

        <div className={styleHeaderPage}>
          <p className={styleTextHeaderPage}>CHECK WO BAG</p>
        </div>

        <div className="flex flex-col items-center justify-center text-black px-2 gap-3">
          <div
            id="form"
            className="w-full h-auto rounded-lg flex flex-col items-start justify-center gap-2"
          >
            <div className="grid grid-cols-12 w-full">
              <div className="col-span-5">
                <p className="text-xl">WO Number</p>
              </div>
              <div className="col-span-1">
                <p className="text-xl">:</p>
              </div>
              <div className="col-span-6">
                {noWo ? (
                  <p className="text-xl font-semibold px-3">{noWo}</p>
                ) : (
                  <p className="text-xl font-semibold px-3"> - </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-12 w-full">
              <div className="col-span-5">
                <p className="text-xl">Type Bag</p>
              </div>
              <div className="col-span-1">
                <p className="text-xl">:</p>
              </div>
              <div className="col-span-6">
                {noBag ? (
                  <p className="text-xl font-semibold px-3">{noBag}</p>
                ) : (
                  <p className="text-xl font-semibold px-3"> - </p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t-1 border-black flex flex-col justify-center gap-2 grow">
          {scanResult === "" ? (
            <>
              <div className="flex justify-center">
                <p className={styleTextHeaderPage}>
                  {noWo ? "2. SCAN BAG NUMBER" : "1. SCAN WO NUMBER"}
                </p>
              </div>
              <BarcodeScanner onScan={handleScan} isStart={isStart} />
            </>
          ) : (
            <div className="h-[20em] flex items-center justify-center">
              {getScanResultDisplay()}
            </div>
          )}
        </div>

        <ButtonBottom linkBack={"/production"} reprint={""} linkNext={""} />
      </div>
      <Footer />
    </div>
  );
}
