"use client";
import React, { useState } from "react";
import {
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
} from "@material-tailwind/react";
import BarcodeScanner from "./BarcodeScanner";

export default function DialogBarcodeScanner({
  open,
  handler,
  scanType,
  handleScan,
  isStart,
  scanResultDisplay,
}) {
  return (
    <div className="my-auto h-screen flex flex-col items-center justify-center">
      {open && (
        <div
          onClick={handler}
          className="
            fixed inset-0 
            bg-black/40 
            backdrop-blur-sm 
            z-40 
          "
        />
      )}
      <Dialog
        open={open}
        handler={handler}
        className="bg-zinc-100 shadow-xl mx-4 w-90 text-black place-self-center"
      >
        <DialogHeader>
          <p className="text-black font-semiblack font-2xl">
            Scan {scanType} number
          </p>
        </DialogHeader>
        <DialogBody>
          {isStart ? (
            <BarcodeScanner onScan={handleScan} isStart={isStart} />
          ) : (
            <div>{scanResultDisplay}</div>
          )}
        </DialogBody>
        <DialogFooter>
          {isStart ? (
            <Button
              onClick={handler}
              className=" w-full text-white py-3 bg-red-400"
            >
              <span>Batal</span>
            </Button>
          ) : (
            <Button
              onClick={handler}
              className=" w-full text-white py-3 bg-blue-400"
            >
              <span>Oke</span>
            </Button>
          )}
        </DialogFooter>
      </Dialog>
    </div>
  );
}
