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

export default function page() {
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
          <div className={styleMenu}>
            <p className={styleTextMenu}>EXIT</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
