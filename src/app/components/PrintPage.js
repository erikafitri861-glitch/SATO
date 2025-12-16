"use client";
import React, { useState, useEffect, useRef } from "react";
import ThermalPrinterClient from "./ThermalPrinterClient";
import DialogBarcodeScanner from "./DialogBarcodeScanner";
import { FaRegCheckCircle } from "react-icons/fa";
import { FaCheck } from "react-icons/fa";
import { FaRegTimesCircle } from "react-icons/fa";
import { FaTimes } from "react-icons/fa";
import Request from "../_service/Request";
import { ToastContainer, toast } from "react-toastify";
import { styleToastError } from "../_utils/BasicFunction";

export default function PrintPage(handleButton) {
  // const sfxGagal = new Audio("../../assets/gagal1.mp3");
  // const sfxBerhasil = new Audio("../../assets/berhasil.mp3");

  // const toastError = (message) => {
  //   if (typeof message == "object") {
  //     toast.current.show({
  //       severity: "error",
  //       summary: "Rejected",
  //       detail: message[0].msg,
  //       life: 3000,
  //     });
  //   } else {
  //     toast.current.show({
  //       severity: "error",
  //       summary: "Rejected",
  //       detail: message,
  //       life: 3000,
  //     });
  //   }
  // };

  // const errorFunction = (error) => {
  //   if (error.response && error.response.data && error.response.data.message) {
  //     toastError(error.response.data.message);
  //   } else if (error.message) {
  //     toastError(error.message);
  //   } else if (error.errors) {
  //     toastError(error.errors);
  //   } else {
  //     toastError("Terjadi kesalahan dalam permintaan.");
  //   }
  // };

  const emptyButttonScan = {
    isOpen: false,
    scanType: "",
  };
  const initialState = {
    noWo: null,
    colorCode: "-",
    lotNo: "-",
    buttonScan: emptyButttonScan,
    isStart: false,
    isDisabledPrint: true,
    hasilScanNumber: "",
    numberStart: null,
    numberEnd: null,
    nextBag: "",
    statusNumberBag: "",
    scanResult: null,
  };
  const [
    {
      noWo,
      colorCode,
      lotNo,
      buttonScan,
      isStart,
      isDisabledPrint,
      hasilScanNumber,
      numberStart,
      numberEnd,
      nextBag,
      statusNumberBag,
      scanResult,
    },
    setState,
  ] = useState(initialState);

  useEffect(() => {
    if (numberStart !== null && numberEnd !== null) {
      setState((prev) => ({ ...prev, isDisabledPrint: false }));
    }

    // getDataWO("2511022000");
    getStartBag("2511022000001");
    getEndBag("2511022000040");
  }, [hasilScanNumber, noWo, isStart, scanResult]);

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
    if (buttonScan.scanType === "WO") {
      console.log("handleScan buttonScan.scanType", buttonScan.scanType);
      console.log("handleScan buttonScan.scanType", value);
      getDataWO(value);
      //*nonaktifkan checking
      setState((prev) => ({
        ...prev,
        buttonScan: {
          ...prev.buttonScan,
          isOpen: !prev.buttonScan.isOpen,
        },
        scanResult: "success",
        isStart: value === "" ? prev.isStart : false,
      }));
    } else {
      // if (noWo === value) {
      //*nonaktifkan checking
      setState((prev) => {
        const updates = {
          ...prev,
          buttonScan: {
            ...prev.buttonScan,
            isOpen: !prev.buttonScan.isOpen,
          },
          scanResult: "success",
          isStart: value === "" ? prev.isStart : false,
        };

        if (buttonScan.scanType === "start") {
          updates.numberStart = getStartBag(value);
        } else if (buttonScan.scanType === "end") {
          updates.numberEnd = getEndBag(value);
        }

        return updates;
      });
      // } else {
      //   setState((prev) => ({
      //     ...prev,
      //     scanResult: "error",
      //     isStart: value === "" ? prev.isStart : false,
      //   }));
      // }
    }
  };

  // const getScanResultDisplay = () => {
  //   if (scanResult === "success") {
  //     sfxBerhasil.play();
  //     return (
  //       <div className="flex flex-col items-center justify-center gap-2">
  //         <div className="p-4 w-fit bg-green-100 border-2 border-green-700 rounded-full">
  //           <FaCheck color="oklch(52.7% 0.154 150.069)" size={80} />
  //         </div>
  //         <div className="bg-green-100 flex justify-center w-full border-2 border-green-700 rounded-lg">
  //           <p className="text-green-700 font-semibold text-2xl">
  //             Scan berhasil!
  //           </p>
  //         </div>
  //       </div>
  //     );
  //   } else if (scanResult === "error") {
  //     sfxGagal.play();
  //     return (
  //       <div className="flex flex-col items-center justify-center gap-2">
  //         <div className="p-4 w-fit bg-red-100 border-2 border-red-700 rounded-full">
  //           <FaTimes color="oklch(50.5% 0.213 27.518)" size={80} />
  //         </div>
  //         <div className="bg-red-100 flex flex-col justify-center items-center w-full border-2 border-red-700 rounded-lg">
  //           <p className="text-red-700 font-semibold text-2xl">Scan gagal!</p>
  //           <p className="text-red-700 font-semibold text-lg">
  //             Tidak sesuai dengan WO
  //           </p>
  //         </div>
  //       </div>
  //     );
  //   }
  //   return null;
  // };

  const getDataWO = async (WO) => {
    try {
      const req = await Request.getDataByWO(WO);
      console.log("getDataByWO", req);
      setState((prev) => ({
        ...prev,
        noWo: WO,
        colorCode: req.I_ITEM_CD,
        lotNo: req.I_SCH_LOT_NO,
        kelipatanBag: req.Kelipatan_Bag,
      }));
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        toast.error(error.response.data.message, styleToastError);
      } else if (error.message) {
        toast.error(error.message, styleToastError);
      } else if (error.errors) {
        toast.error(error.errors, styleToastError);
      } else {
        toast.error("Terjadi kesalahan dalam permintaan.", styleToastError);
      }
    }
  };

  const getStartBag = async (data) => {
    try {
      const req = await Request.getStartBagByWO(data);
      setState((prev) => ({
        ...prev,
        numberStart: req.numberBag,
        statusNumberBag: req.status,
      }));
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        toast.error(error.response.data.message, styleToastError);
      } else if (error.message) {
        toast.error(error.message, styleToastError);
      } else if (error.errors) {
        toast.error(error.errors, styleToastError);
      } else {
        toast.error("Terjadi kesalahan dalam permintaan.", styleToastError);
      }
    }
  };
  const getEndBag = async (data) => {
    try {
      const req = await Request.getEndBagByWO(data);
      if (req.status === "OK") {
        setState((prev) => ({
          ...prev,
          numberEnd: req.numberBag,
          statusNumberBag: req.status,
          nextBag: req.nextBag,
        }));
      } else {
      }
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        toast.error(error.response.data.message, styleToastError);
      } else if (error.message) {
        toast.error(error.message, styleToastError);
      } else if (error.errors) {
        toast.error(error.errors, styleToastError);
      } else {
        toast.error("Terjadi kesalahan dalam permintaan.", styleToastError);
      }
    }
  };

  //*cheking kelipatan di endBag
  //*cheking

  return (
    <div className="flex flex-col items-center justify-center text-black px-2 gap-3">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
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
            {noWo ? (
              <p className="text-xl font-semibold bg-yellow-300 rounded-lg px-3 w-fit">
                {noWo}
              </p>
            ) : (
              <button
                className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full"
                onClick={() => handleButtonScan(true, "WO")}
              >
                Scan WO Number
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Color</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            {colorCode !== "-" ? (
              <p className="text-xl text-black font-semibold px-3">
                {colorCode}
              </p>
            ) : (
              <p className="text-xl text-black font-semibold px-3">-</p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Lot</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            <p className="text-xl text-black font-semibold px-3">{lotNo}</p>
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Start Bag</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            {numberStart ? (
              <p className="text-xl font-semibold px-3"> {numberStart}</p>
            ) : (
              <button
                className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full disabled:bg-zinc-200"
                onClick={() => handleButtonScan(true, "start")}
                disabled={noWo === null ? true : false}
              >
                Scan Start Number
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">End Bag</p>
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
                Scan End Number
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-12 w-full">
          <div className="col-span-5">
            <p className="text-xl">Next Bag</p>
          </div>
          <div className="col-span-1">
            <p className="text-xl">:</p>
          </div>
          <div className="col-span-6">
            {nextBag ? (
              <p className="text-xl font-semibold px-3">{nextBag}</p>
            ) : (
              <p className="text-xl font-semibold px-3"> - </p>
            )}
          </div>
        </div>
      </div>

      <div className="w-full">
        <ThermalPrinterClient
          noWo={noWo}
          numberStart={numberStart}
          numberEnd={numberEnd}
          handleButton={handleButton}
          isDisabledPrint={isDisabledPrint}
        />
      </div>
      {buttonScan.isOpen ? (
        <DialogBarcodeScanner
          open={buttonScan.isOpen}
          handler={handleOpen}
          scanType={buttonScan.scanType}
          handleScan={handleScan}
          isStart={isStart}
          // scanResultDisplay={getScanResultDisplay()}
        />
      ) : null}
    </div>
  );
}
