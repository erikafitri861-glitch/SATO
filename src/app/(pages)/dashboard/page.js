"use client";

import React from "react";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import Link from "next/link";
import {
  styleMenu,
  styleTextMenu,
  styleContent,
} from "@/app/_utils/styleUtils";
import UserID from "@/app/components/UserID";
import { useRouter } from "next/navigation";
import { useProtectPage } from "@/app/_utils/BasicFunction";

export default function page() {
  const router = useRouter();
  useProtectPage();

  const handleExit = () => {
    localStorage.removeItem("USERID");
    localStorage.removeItem("NAMEUSER");
    localStorage.removeItem("ROLE");

    router.push("/login");
  };
  return (
    <div className="bg-white min-h-screen relative">
      <Navbar />
      <div id="content" className={styleContent}>
        <UserID />
        <div id="Menu" className="flex flex-col gap-3">
          <Link href="/production">
            <div className={styleMenu}>
              <p className={styleTextMenu}>PRODUCTION VOUCHER</p>
            </div>
          </Link>
          <Link href="/qc">
            <div className={styleMenu}>
              <p className={styleTextMenu}>QC VOUCHER</p>
            </div>
          </Link>

          <button className={styleMenu} onClick={() => handleExit()}>
            <p className={styleTextMenu}>EXIT</p>
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
