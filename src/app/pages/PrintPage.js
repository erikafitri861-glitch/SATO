"use client";
import React, { useState, useEffect, useRef } from "react";
import ThermalPrinterClient from "../components/ThermalPrinterClient";
import DialogBarcodeScanner from "../components/DialogBarcodeScanner";
import { FaRegCheckCircle } from "react-icons/fa";
import { FaCheck } from "react-icons/fa";
import { FaRegTimesCircle } from "react-icons/fa";
import { FaTimes } from "react-icons/fa";

export default function PrintPage({ hasilScan, handleButton }) {
  const sfxGagal = new Audio("/assets/gagal1.mp3");
  const sfxBerhasil = new Audio("/assets/berhasil.mp3");

  const emptyButttonScan = {
    isOpen: false,
    scanType: "",
  };
  const initialState = {
    buttonScan: emptyButttonScan,
    isStart: false,
    isDisabledPrint: true,
    hasilScanNumber: "",
    numberStart: null,
    numberEnd: null,
    scanResult: null,
  };
  const [
    {
      buttonScan,
      isStart,
      isDisabledPrint,
      hasilScanNumber,
      numberStart,
      numberEnd,
      scanResult,
    },
    setState,
  ] = useState(initialState);

  useEffect(() => {
    if (hasilScanNumber !== "" && !isStart && scanResult === null) {
      if (hasilScan === hasilScanNumber) {
        setState((prev) => {
          const updates = {
            ...prev,
            scanResult: "success",
          };

          if (prev.buttonScan.scanType === "start") {
            updates.numberStart = 1;
          } else if (prev.buttonScan.scanType === "end") {
            updates.numberEnd = 40;
          }

          return updates;
        });
      } else {
        setState((prev) => ({
          ...prev,
          scanResult: "error",
        }));
      }
    }

    if (numberStart !== null && numberEnd !== null) {
      setState((prev) => ({ ...prev, isDisabledPrint: false }));
    }
  }, [hasilScanNumber, hasilScan, isStart, scanResult]);

  const handleButtonScan = (status, attribute) => {
    setState((prev) => ({
      ...prev,
      buttonScan: { isOpen: status, scanType: attribute },
      isStart: status,
      hasilScanNumber: "",
      scanResult: null,
    }));
  };

  const handleOpen = () => {
    // sfxBerhasil.pause();
    // sfxGagal.pause();
    setState((prev) => ({
      ...prev,
      buttonScan: {
        ...prev.buttonScan,
        isOpen: !prev.buttonScan.isOpen,
      },
      isStart: !prev.isStart,
      hasilScanNumber: "",
      scanResult: null,
    }));
  };

  const handleScan = (value) => {
    setState((prev) => ({
      ...prev,
      hasilScanNumber: value,
      isStart: value === "" ? prev.isStart : false,
    }));
  };

  const getScanResultDisplay = () => {
    if (scanResult === "success") {
      sfxBerhasil.play();
      return (
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="p-4 w-fit bg-green-100 border-2 border-green-700 rounded-full">
            <FaCheck color="oklch(52.7% 0.154 150.069)" size={80} />
          </div>
          <div className="bg-green-100 flex justify-center w-full border-2 border-green-700 rounded-lg">
            <p className="text-green-700 font-semibold text-2xl">
              Scan berhasil!
            </p>
          </div>
        </div>
      );
    } else if (scanResult === "error") {
      sfxGagal.play();
      return (
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="p-4 w-fit bg-red-100 border-2 border-red-700 rounded-full">
            <FaTimes color="oklch(50.5% 0.213 27.518)" size={80} />
          </div>
          <div className="bg-red-100 flex flex-col justify-center items-center w-full border-2 border-red-700 rounded-lg">
            <p className="text-red-700 font-semibold text-2xl">Scan gagal!</p>
            <p className="text-red-700 font-semibold text-lg">
              Tidak sesuai dengan WO
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  console.log("hasilScanNumber:", hasilScanNumber);
  return (
    <div className="flex flex-col items-center justify-center text-black px-6 gap-3">
      {/* <audio ref={sfxBerhasil} src={soundBerhasil} />
      <audio ref={sfxGagal} src={soundGagal} /> */}
      <div
        id="form"
        className="w-full h-auto rounded-lg flex flex-col items-start justify-center gap-2"
      >
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">WO</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            <p className="text-xl font-semibold bg-yellow-300 rounded-lg px-3 w-fit">
              {hasilScan}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Item Code</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            <p className="text-xl font-semibold px-3">TA50-X02</p>
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Qty KG</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            <p className="text-xl font-semibold px-3">1.500</p>
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Start</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            {numberStart ? (
              <p className="text-xl font-semibold px-3"> {numberStart}</p>
            ) : (
              <button
                className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full"
                onClick={() => handleButtonScan(true, "start")}
              >
                Scan start number
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">End</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            {numberEnd ? (
              <p className="text-xl font-semibold px-3">{numberEnd}</p>
            ) : (
              <button
                className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-sm w-full disabled:bg-zinc-200"
                onClick={() => handleButtonScan(true, "end")}
                disabled={numberStart === null ? true : false}
              >
                Scan end number
              </button>
            )}
          </div>
        </div>
      </div>

      <DialogBarcodeScanner
        open={buttonScan.isOpen}
        handler={handleOpen}
        scanType={buttonScan.scanType}
        handleScan={handleScan}
        isStart={isStart}
        scanResultDisplay={getScanResultDisplay()}
      />

      <div className="w-full absolute bottom-20 px-4">
        <ThermalPrinterClient
          hasilScan={hasilScan}
          numberStart={numberStart}
          numberEnd={numberEnd}
          handleButton={handleButton}
          isDisabledPrint={isDisabledPrint}
        />
      </div>
    </div>
  );
}
