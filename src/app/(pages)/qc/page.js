"use client";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import UserID from "@/app/components/UserID";
import React from "react";
import Link from "next/link";
import {
  styleContent,
  styleMenu,
  styleTextMenu,
  styleHeaderPage,
  styleTextHeaderPage,
} from "@/app/_utils/styleUtils";
import { useProtectPage } from "@/app/_utils/BasicFunction";

export default function page() {
  useProtectPage();
  return (
    <div className="bg-white min-h-screen relative">
      <Navbar />
      <div id="content" className={styleContent}>
        <UserID />

        <div id="Menu" className="flex flex-col gap-3">
          <div className={styleHeaderPage}>
            <p className={styleTextHeaderPage}>QC Voucher</p>
          </div>
          <Link href="/qc/qc-voucher">
            <div className={styleMenu}>
              <p className={styleTextMenu}>Issue QC Voucher</p>
            </div>
          </Link>
          <Link href="/qc/trial-mode">
            <div className={styleMenu}>
              <p className={styleTextMenu}>Trial Mode</p>
            </div>
          </Link>
          <Link href="/qc/qc-adjustIN">
            <div className={styleMenu}>
              <p className={styleTextMenu}>Adjust IN</p>
            </div>
          </Link>
          <Link href="/qc/qc-adjustOUT">
            <div className={styleMenu}>
              <p className={styleTextMenu}>Adjust OUT</p>
            </div>
          </Link>
          <Link href="/dashboard">
            <div className={styleMenu}>
              <p className={styleTextMenu}>Back</p>
            </div>
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
