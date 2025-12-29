"use client";

import React, { useState } from "react";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import Link from "next/link";
import {
  styleMenu,
  styleTextMenu,
  styleContent,
} from "@/app/_utils/styleUtils";
import { ToastContainer, toast } from "react-toastify";
import { styleToastError } from "@/app/_utils/BasicFunction";
import UserID from "@/app/components/UserID";
import Request from "@/app/_service/Request";
import { useRouter } from "next/navigation";

export default function page() {
  const router = useRouter();
  const formLogin = {
    USERID: "",
    PASSWORD: "",
  };
  const [{ USERID, PASSWORD }, setState] = useState(formLogin);
  const handleInput = (e) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleButtonLogin = async () => {
    let dataLogin = {
      USERID: USERID,
      PASSWORD: PASSWORD,
    };
    try {
      const req = await Request.login(dataLogin);
      if (req) {
        localStorage.setItem("NAMEUSER", req.NAMEUSER);
        localStorage.setItem("USERID", req.USERID);
        localStorage.setItem("ROLE", req.ROLE);
        router.push("/dashboard");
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

  return (
    <div className="bg-white min-h-screen relative">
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
      <Navbar />
      <div
        id="content"
        className={`${styleContent} flex items-center justify-center min-h-[30em]`}
      >
        <div id="Menu" className="flex flex-col gap-3 w-[20em] min-h-[10em]">
          {/* <Link href="/production">
            <div className={styleMenu}>
              <p className={styleTextMenu}>PRODUCTION VOUCHER</p>
            </div>
          </Link>
          <div className={styleMenu}>
            <p className={styleTextMenu}>EXIT</p>
          </div> */}
          <div className="flex flex-col">
            <p>USER ID :</p>
            <input
              className="border-1 border-gray-800 bg-gray-100 py-1 px-2"
              id="USERID"
              onChange={(e) => handleInput(e)}
              value={USERID}
            ></input>
          </div>
          <div className="flex flex-col">
            <p>PASSWORD :</p>
            <input
              className="border-1 border-gray-800 bg-gray-100  py-1 px-2"
              id="PASSWORD"
              onChange={(e) => handleInput(e)}
              value={PASSWORD}
            ></input>
          </div>

          <button
            className="bg-gray-100 border-1 border-gray-800 h-[3em] mt-2"
            onClick={() => handleButtonLogin()}
          >
            Login
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
