"use client";

import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import UserID from "@/app/components/UserID";
import BarcodeScanner from "@/app/components/BarcodeScanner";
import ButtonBottom from "@/app/components/ButtonBottom";
import PrintPage from "@/app/components/PrintPage";
import React, { useState, useEffect } from "react";
import ThermalPrinterClient from "@/app/components/ThermalPrinterClient";
import DialogBarcodeScanner from "@/app/components/DialogBarcodeScanner";
import Request from "@/app/_service/Request";
import { ToastContainer, toast } from "react-toastify";
import { styleToastError } from "@/app/_utils/BasicFunction";
import Link from "next/link";
import {
  styleContent,
  styleHeaderPage,
  styleTextHeaderPage,
} from "@/app/_utils/styleUtils";
import {
  useProtectPage,
  fullDateToday,
  fullDateDayMonthNameYear,
  fullDateHourMinutes,
} from "@/app/_utils/BasicFunction";
import Select from "react-select";

export default function page() {
  useProtectPage();
  const emptyButttonScan = {
    isOpen: false,
    scanType: "",
  };
  const emptyDataPrint = {
    WO: "",
    Color: "",
    Lot: "",
    Date: "",
    Time: "",
    BagNo: "",
    TotBags: "",
    BagQty: "",
    LastBags: "",
    TotalWeight: "",
    PalletNo: "",
    Reason: "",
    PIC: "",
    Shift: "",
  };
  const initialState = {
    noWo: null,
    noWoLastBag: null,
    colorCode: "-",
    lotNo: "-",
    palletNo: "",
    buttonScan: emptyButttonScan,
    isStart: false,
    isDisabledPrint: true,
    hasilScanNumber: "",
    numberStart: null,
    numberEnd: null,
    nextBag: "",
    statusNumberBag: "",
    scanResult: null,
    linkNext: "",
    QtyBag: "",
    LastBagQty: "",
    TotalWeight: "",
    PIC: "",
    dataPrint: emptyDataPrint,
    WO: null,
    lot: "-",
    Color: "-",
    LastBag: "-",
    TotalBefore: "-",
    TotalAfter: "-",
    ScanBag: "-",
  };
  const [
    {
      noWo,
      WO,
      lot,
      Color,
      LastBag,
      TotalBefore,
      TotalAfter,
      ScanBag,
      noWoLastBag,
      colorCode,
      lotNo,
      palletNo,
      buttonScan,
      isStart,
      isDisabledPrint,
      hasilScanNumber,
      numberStart,
      numberEnd,
      nextBag,
      statusNumberBag,
      linkNext,
      scanResult,
      QtyBag,
      LastBagQty,
      TotalWeight,
      PIC,
      dataPrint,
    },
    setState,
  ] = useState(initialState);

  const [selectedReason, setSelectedReason] = useState(null);
  const reasonOption = [
    { value: "New Product", label: "Trial, New Product" },
    { value: "Label Broken", label: "Reprint, Label Broken" },
    { value: "Label Return", label: "Reprint, Label Return" },
    { value: "Qty Change ", label: "Reprint, Qty Change" },
    { value: "Revise Production", label: "Revise Production" },
  ];

  useEffect(() => {
    if (numberStart !== null && numberEnd !== null) {
      setState((prev) => ({ ...prev, isDisabledPrint: false }));
    }

    let getPIC = localStorage.getItem("NAMEUSER");

    if (getPIC && PIC === "") {
      setState((prev) => ({ ...prev, PIC: getPIC }));
    }
    // getDataWO("2511022000");
    // getStartBag("2511022000040");
    // //getEndBag("2511022000041");
    // setSelectedReason("Label Broken");
    // getEndBag("25110220000450007");
  }, [hasilScanNumber, isStart, scanResult]);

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
    }
  };

  const getDataWO = async (WO) => {
    try {
      const req = await Request.getDataByWO(WO, "trial");
      console.log("getDataByWO", req);
      setState((prev) => ({
        ...prev,
        noWo: WO,
        colorCode: req.I_ITEM_CD,
        lotNo: req.I_SCH_LOT_NO,
        kelipatanBag: req.Kelipatan_Bag,
        QtyBag: req.LOT_QTY,
        TotalWeight: req.I_PO_QTY,
        LastBagQty: req.LOT_QTY,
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
      const req = await Request.getStartBagByWO(data, "trial");
      setState((prev) => ({
        ...prev,
        numberStart: req.numberBag,
        statusNumberBag: req.status,
        palletNo: req.palletNo,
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
      const req = await Request.getEndBagByWO(data, "trial");
      console.log("getEndBag req", req);
      if (req.status === "OK") {
        setState((prev) => ({
          ...prev,
          numberEnd: req.numberBag,
          statusNumberBag: req.status,
          nextBag: req.nextBag,
          linkNext: "/next",
        }));
      } else {
        //*klo lastbag ubah tombol next menjadi finish
        //*true itu lastbag
        setState((prev) => ({
          ...prev,
          noWoLastBag: req.WO,
          numberEnd: req.numberBag,
          statusNumberBag: req.status,
          nextBag: "-",
          LastBagQty: req.lastBagQty,
          TotalWeight: req.totalWeight,
          linkNext: "/production",
        }));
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

  const postDataProd = async () => {
    try {
      let _dataPrint = { ...dataPrint };
      const fullDateStr = fullDateToday();
      let shift;

      let tanggal = new Date(fullDateStr);
      let jamTimeScan = tanggal.getHours();
      if (Number(jamTimeScan) >= 8 && Number(jamTimeScan) < 17) {
        shift = "1";
      } else if (Number(jamTimeScan) >= 17 && Number(jamTimeScan) < 24) {
        shift = "2";
      } else if (Number(jamTimeScan) >= 0 && Number(jamTimeScan) < 8) {
        shift = "3";
      }

      _dataPrint.PalletNo = palletNo;
      _dataPrint.BagNo = `${String(numberStart).padStart(3, "0")} - ${String(
        numberEnd,
      ).padStart(3, "0")}`;
      _dataPrint.Date = fullDateDayMonthNameYear();
      _dataPrint.Time = fullDateHourMinutes();
      _dataPrint.Shift = shift;
      _dataPrint.Reason = selectedReason;

      let dataPost = {
        WO: noWo,
        PalletNo: palletNo,
        StartBag: numberStart,
        EndBag: numberEnd,
        DateScan: _dataPrint.Date,
        TimeScan: _dataPrint.Time,
        QtyBag: QtyBag,
        TotalWeight: TotalWeight,
        Reprint: null,
        PIC: PIC,
        Reason: selectedReason,
        LastBagQty: LastBagQty,
        Shift: _dataPrint.Shift,
      };
      console.log("postDataProd", dataPost);
      const req = await Request.postDataProdTrial(dataPost);
      setState((prev) => ({
        ...prev,
        isDisabledPrint: true,
        dataPrint: _dataPrint,
      }));
      if (req.status === "NEXT") {
        setState((prevState) => ({
          ...prevState,
          numberStart: null,
          numberEnd: null,
          nextBag: "",
        }));
        //   // () => router.push(linkNext)
      } else {
        setState((prevState) => ({
          ...prevState,
          noWo: null,
          colorCode: "-",
          lotNo: "-",
          numberStart: null,
          numberEnd: null,
          nextBag: "",
        }));
      }

      //*data yang akan diprint dipassing lewat return dataPost sekalian post data ke DB
      return _dataPrint;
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

  return (
    <div className="bg-white min-h-screen relative">
      <Navbar />
      <div id="content" className={styleContent}>
        {/* <UserID /> */}
        <div id="Menu" className="flex flex-col gap-1">
          <div className={styleHeaderPage}>
            <p className={styleTextHeaderPage}>ADJUST OUT</p>
          </div>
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
                  <p className="text-xl">Scan QR</p>
                </div>

                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  
                    <div className="text-xl font-semibold bg-yellow-300 rounded-lg px-3 w-fit">
                    
                    </div>
                    
                    <button
                      className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full disable:bg-zinc-200"
                      onClick={() => handleButtonScan(true,"Scan QR")}
                      disabled={selectedReason === null ? true : false}
                    >
                      Scan QR Number
                    </button>
                  
                  
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">WO</p>
                </div>

                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {WO ? (
                    <p className="text-xl font-semibold bg-yellow-300 rounded-lg px-3 w-fit">
                      {WO}
                    </p>
                  ) : (
                    <button
                      className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full  disabled:bg-zinc-200"
                      onClick={() => handleButtonScan(true, "WO")}
                      disabled={selectedReason === null ? true : false}
                    >
                      Scan WO Number
                    </button>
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
                  <p className="text-xl text-black font-semibold px-3">
                    {Lot}
                  </p>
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
                  {Color !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {Color}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">Last Bag</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {LastBag !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {LastBag}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="grid col-span-6 w-full">
                  <div className="col-span-5">
                    <p className="text-xl">Total Before</p>
                  </div>
                  <div className="col-span-1">
                    <p className="text-xl">:</p>
                  </div>
                  <div className="col-span-6">
                    {TotalBefore !== "-" ? (
                      <p className="text-xl text-black font-semibold px-3">
                        {TotalBefore}
                      </p>
                    ) : (
                      <div className="grid grid-cols-12">
                        <p className="col-span-6 text-xl text-black font-semibold px-3">
                          -
                        </p>
                        <p className="text-xl text-black font-semibold px-3">
                          kg
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid col-span-6 w-full">
                  <div className="col-span-5">
                    <p className="text-xl">Total After</p>
                  </div>
                  <div className="col-span-1">
                    <p className="text-xl">:</p>
                  </div>
                  <div className="col-span-6">
                    {TotalAfter !== "-" ? (
                      <p className="text-xl text-black font-semibold px-3">
                        {TotalAfter}
                      </p>
                    ) : (
                      <div className="grid grid-cols-12">
                        <p className="col-span-6 text-xl text-black font-semibold px-3">
                          -
                        </p>
                        <p className="text-xl text-black font-semibold px-3">
                          kg
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-12 w-full">
              <div className="col-span-5">
                <p className="text-xl">Scan Bag</p>
              </div>
              <div className="col-span-1">
                <p className="text-xl">:</p>
              </div>
              <div className="col-span-6">
                {ScanBag !== "-" ? (
                  <p className="text-xl text-black font-semibold px-3">
                    {ScanBag}
                  </p>
                ) : (
                  <button
                    className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full  disabled:bg-zinc-200"
                    onClick={() => handleButtonScan(true, "WO")}
                    disabled={selectedReason === null ? true : false}
                  >
                    Scan Bag 
                  </button>
                )}
              </div>
            </div>
            <div className="w-full">
              <ThermalPrinterClient
                postData={postDataProd}
                noWo={noWo}
                numberStart={numberStart}
                numberEnd={numberEnd}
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

          <ButtonBottom
            linkBack={"/qc"}
            reprint={"/reprint"}
            linkNext={linkNext}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
}
