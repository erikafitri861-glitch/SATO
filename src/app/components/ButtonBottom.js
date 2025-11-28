"use client";
import React from "react";
import { useRouter } from "next/navigation";

export default function ButtonBottom({ linkBack, linkNext }) {
  const router = useRouter();
  return (
    <div className="bottom-0 text-black w-full flex justify-center p-2">
      {linkBack !== "" && linkBack !== undefined && linkBack !== null ? (
        <button
          onClick={() => router.push(linkBack)}
          className="bg-red-500 text-white font-medium px-6 py-3 rounded-sm font-semibold"
        >
          BACK
        </button>
      ) : null}
      {linkNext !== "" && linkNext !== undefined && linkNext !== null ? (
        <button
          onClick={() => router.push(linkNext)}
          className="bg-yellow-500 text-white font-medium px-6 py-2 rounded-sm font-semibold"
        >
          NEXT
        </button>
      ) : null}
    </div>
  );
}
