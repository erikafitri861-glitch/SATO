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
    noWo: "",
    Lot: "-",
    Color: "-",
    Bag: "-",
    NGBag: "-",
    OKBag: "-",
    palletNo: "",
    ScanQR: null,
    buttonScan: emptyButttonScan,
  };
  const [
    {
      noWo,
      LastBag,
      colorCode,
      lotNo,
      Lot,
      Color,
      Bag,
      NGBag,
      OKBag,
      palletNo,
      ScanQR,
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
    { value: "Label Broken", label: "Reprint, Label Broken" },
    { value: "Label Return", label: "Reprint, Label Return" },
  ];

  useEffect(() => {
    if (numberStart !== null && numberEnd !== null) {
      setState((prev) => ({ ...prev, isDisabledPrint: false }));
    }

    let getPIC = localStorage.getItem("NAMEUSER");

    if (getPIC && PIC === "") {
      setState((prev) => ({ ...prev, PIC: getPIC }));
    }

    //*buat test
    //*hardcode WO 
    getDataWO("2510021336");
    getDataWO("2602022831");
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
    }
  };

  const getDataWO = async (WO) => {
    try {
      const trialData = {
      WO: "2602022831",
      Color: "8K-X5051",
      Lot: "A62TS061",
      Bag: "241-280",
      palletNo: 7,
      NGBag: 0,
      OKBag: 40,
      TotalWeight: 1000,
    };
      console.log("TRIAL MODE DATA", trialData);
      
      setState((prev) => ({
      ...prev,
      ScanQR: trialData.WO,
      Color: trialData.Color,
      Lot: trialData.Lot,
      Bag: trialData.Bag,
      palletNo: trialData.palletNo,
      NGBag: trialData.NGBag,
      OKBag: trialData.OKBag,
      TotalWeight: trialData.TotalWeight,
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
        WO: getDatabyWo,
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
          getDatabyWo: null,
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
            <p className={styleTextHeaderPage}>TRIAL MODE</p>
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
                  <p className="text-xl">Reason</p>
                </div>

                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  <Select
                    value={selectedReason}
                    onChange={setSelectedReason}
                    options={reasonOption}
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">Scan QR</p>
                </div>

                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {ScanQR ? (
                    <p className="text-xl font-semibold bg-yellow-300 rounded-lg px-3 w-fit">
                      {ScanQR}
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
                  <p className="text-xl">Lot</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  <p className="text-xl text-black font-semibold px-3">{Lot}</p>
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">Bag</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {Bag !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {Bag}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">Pallet No</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {palletNo !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {palletNo}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">NG Bag</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {NGBag !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {NGBag}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">OK Bag</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {OKBag !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {OKBag}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                  </div>
              </div>
              <div className="grid grid-cols-12 w-full">
                <div className="col-span-5">
                  <p className="text-xl">Total W</p>
                </div>
                <div className="col-span-1">
                  <p className="text-xl">:</p>
                </div>
                <div className="col-span-6">
                  {OKBag !== "-" ? (
                    <p className="text-xl text-black font-semibold px-3">
                      {TotalWeight}
                    </p>
                  ) : (
                    <p className="text-xl text-black font-semibold px-3">-</p>
                  )}
                </div>
              </div>
            </div>
            <div className="w-full">
              <ThermalPrinterClient
                postData={postDataProd}
                getDataByWo={noWo}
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
