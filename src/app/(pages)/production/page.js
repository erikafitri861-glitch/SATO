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
            <p className={styleTextHeaderPage}>PRODUCTION VOUCHER</p>
          </div>

          <Link href="/production/check-wo-bag">
            <div className={styleMenu}>
              <p className={styleTextMenu}>CHECK WO BAG</p>
            </div>
          </Link>
          <Link href="/production/production-voucher">
            <div className={styleMenu}>
              <p className={styleTextMenu}>ISSUE PRODUCTION VOUCHER</p>
            </div>
          </Link>
          <Link href="/production/trial-mode">
            <div className={styleMenu}>
              <p className={styleTextMenu}>TRIAL MODE</p>
            </div>
          </Link>
          <Link href="/dashboard">
            <div className={styleMenu}>
              <p className={styleTextMenu}>BACK</p>
            </div>
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
