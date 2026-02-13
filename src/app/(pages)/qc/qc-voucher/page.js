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
import {
  fullDateDayMonthNameYear,
  fullDateHourMinutes,
  fullDateToday,
  styleToastError,
} from "@/app/_utils/BasicFunction";
import Link from "next/link";
import {
  styleContent,
  styleHeaderPage,
  styleTextHeaderPage,
} from "@/app/_utils/styleUtils";
import { useProtectPage } from "@/app/_utils/BasicFunction";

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
    palletNo: "-",
    buttonScan: emptyButttonScan,
    isStart: false,
    isDisabledPrint: true,
    hasilScanNumber: "",
    numberStart: null,
    numberEnd: null,
    bag: "-",
    OKBag: "-",
    NGBag: "-",
    statusNumberBag: "",
    scanResult: null,
    linkNext: null,
    QtyBag: "",
    LastBagQty: "",
    TotalWeight: "",
    TotalW: "-",
    PIC: "",
    dataPrint: emptyDataPrint,
  };
  const [
    {
      noWo,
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
      OKBag,
      bag,
      statusNumberBag,
      linkNext,
      scanResult,
      QtyBag,
      NGBag,
      LastBagQty,
      TotalWeight,
      TotalW,
      PIC,
      dataPrint,
    },
    setState,
  ] = useState(initialState);

  useEffect(() => {
    if (numberStart !== null && numberEnd !== null) {
      setState((prev) => ({ ...prev, isDisabledPrint: false }));
    }

    let getPIC = localStorage.getItem("NAMEUSER");

    if (getPIC && PIC === "") {
      let _dataPrint = { ...dataPrint };
      _dataPrint.PIC = getPIC;
      setState((prev) => ({ ...prev, PIC: getPIC, dataPrint: _dataPrint }));
    }

    //*Reqeust untuk test
    getDataWO("2510021336");
    //getStartBag("2511022000001");
    // getEndBag("2511022000040");
    //getEndBag("25110220000870018");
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
    console.log("handleScan buttonScan.scanType", buttonScan.scanType);
    console.log("handleScan buttonScan.scanType", value);
    if (buttonScan.scanType === "WO") {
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
      const req = await Request.getDataQcVoucherByWo(WO, "issue");
      console.log("req datawo", req);
      let _dataPrint = { ...dataPrint };
      _dataPrint.WO = WO;
      _dataPrint.Color = req.COLOR;
      _dataPrint.Lot = req.LOT;
      // _dataPrint.TotBags = req.Kelipatan_Bag;
      // _dataPrint.QtyBag = req.BagQty;
      _dataPrint.TotalWeight = req.totalNetW;
      // _dataPrint.LastBags = req.LOT_QTY;

      const nextUrl = `/qc/qc-voucher/qc-voucher-location?wo=${encodeURIComponent(
        WO
      )}&color=${encodeURIComponent(req.COLOR)}&lot=${encodeURIComponent(
        req.LOT
      )}`;

      setState((prev) => ({
        ...prev,
        noWo: WO,
        colorCode: req.COLOR,
        lotNo: req.LOT,
        palletNo: req.PalletNo,
        bag: req.BagQty,
        NGBag: req.BagNG,
        OKBag: req.BagOK,
        TotalW: req.TotalNetW,
        linkNext: nextUrl,
        dataPrint: _dataPrint,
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
      const req = await Request.getStartBagByWO(data, "issue");
      setState((prev) => ({
        ...prev,
        numberStart: req.numberBag,
        statusNumberBag: req.status,
        palletNo: req.palletNo,
        dataPrint: _dataPrint,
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
      const req = await Request.getEndBagByWO(data, "issue");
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

      let dataPost = {
        WO: noWoLastBag ?? noWo,
        PalletNo: palletNo,
        StartBag: numberStart,
        EndBag: numberEnd,
        DateScan: _dataPrint.Date,
        TimeScan: _dataPrint.Time,
        QtyBag: QtyBag,
        TotalWeight: TotalWeight,
        Reprint: null,
        PIC: PIC,
        Reason: "-",
        LastBagQty: LastBagQty,
        Shift: _dataPrint.Shift,
      };

      const req = await Request.postDataProdNext(dataPost);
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
  console.log(typeof numberStart, typeof numberEnd);
  return (
    <div className="bg-white min-h-screen relative">
      <Navbar />
      <div id="content" className={styleContent}>
        {/* <UserID /> */}
        <div id="Menu" className="flex flex-col gap-1">
          <div className={styleHeaderPage}>
            <p className={styleTextHeaderPage}>ISSUE QC VOUCHER</p>
          </div>
          <div className="flex flex-col items-center justify-center text-black px-2 gap-3 border-b-1 py-2">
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
                  {noWo ? (
                    <p className="text-xl font-semibold bg-yellow-300 rounded-lg px-3 w-fit">
                      {noWo}
                    </p>
                  ) : (
                    <button
                      className="rounded-lg bg-blue-400 text-white font-semibold px-3 py-1 shadow-md w-full"
                      onClick={() => handleButtonScan(true, "WO")}
                    >
                      Scan QR Number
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
                  <p className="text-xl text-black font-semibold px-3">
                    {lotNo}
                  </p>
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
                  {bag !== null || bag === "-" ? (
                    <p className="text-xl font-semibold px-3">{bag}</p>
                  ) : (
                    <p className="text-xl font-semibold px-3"> - </p>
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
                  {palletNo !== null && palletNo !== "-" ? (
                    <p className="text-xl font-semibold px-3">{palletNo}</p>
                  ) : (
                    <p className="text-xl font-semibold px-3"> - </p>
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
                  {NGBag !== null && OKBag !== "-" ? (
                    <p className="text-xl font-semibold px-3">{NGBag}</p>
                  ) : (
                    <p className="text-xl font-semibold px-3"> - </p>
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
                  {OKBag !== null && OKBag !== "-" ? (
                    <p className="text-xl font-semibold px-3">{OKBag}</p>
                  ) : (
                    <p className="text-xl font-semibold px-3"> - </p>
                  )}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-12 w-full">
              <div className="col-span-5">
                <p className="text-xl">Total W</p>
              </div>
              <div className="col-span-1">
                <p className="text-xl">:</p>
              </div>
              <div className="col-span-5">
                {TotalW !== "-" ? (
                  <p className="text-xl text-black font-semibold px-3">
                    {TotalW}
                  </p>
                ) : (
                  <p className="text-xl text-black font-semibold px-3">-</p>
                )}
              </div>
              <div className="col-span-1">
                <p className="text-xl">KG</p>
              </div>
            </div>

            {/* <div className="w-full">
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
            ) : null} */}
          </div>

          <ButtonBottom
            linkBack={"/qc"}
            reprint={null}
            linkNext={linkNext}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
}
