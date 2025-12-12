"use client";

import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import UserID from "@/app/components/UserID";
import BarcodeScanner from "@/app/components/BarcodeScanner";
import ButtonBottom from "@/app/components/ButtonBottom";
import PrintPage from "@/app/components/PrintPage";
import React, { useState } from "react";
import Link from "next/link";
import {
  styleContent,
  styleHeaderPage,
  styleTextHeaderPage,
} from "@/app/_utils/styleUtils";

export default function page() {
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
    <div className="bg-white min-h-screen relative">
      <Navbar />
      <div id="content" className={styleContent}>
        {/* <UserID /> */}
        <div id="Menu" className="flex flex-col gap-1">
          <div className={styleHeaderPage}>
            <p className={styleTextHeaderPage}>ISSUE PRODUCTION VOUCHER</p>
          </div>

          <PrintPage />
          <ButtonBottom
            linkBack={"/production"}
            reprint={"/reprint"}
            linkNext={"/print"}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
}
