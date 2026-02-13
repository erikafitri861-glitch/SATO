"use client";
import React from "react";
import { useRouter } from "next/navigation";

export default function ButtonBottom({
  linkBack,
  reprint,
  linkNext,
  handleButton,
}) {
  const router = useRouter();
  return (
    <div className="bottom-0 text-black w-full flex justify-between p-2">
      {linkBack !== "" && linkBack !== undefined && linkBack !== null ? (
        <button
          onClick={() => router.push(linkBack)}
          className="bg-red-500 text-white font-medium px-6 py-2 rounded-sm font-semibold"
        >
          BACK
        </button>
      ) : null}
      {reprint !== "" && reprint !== undefined && reprint !== null ? (
        <button
          onClick={() => router.push(linkBack)}
          className="bg-sky-500 text-white font-medium px-6 py-2 rounded-sm font-semibold disabled:bg-zinc-200 disabled:text-zinc-400"
          disabled
        >
          REPRINT
        </button>
      ) : null}
      {linkNext !== undefined && linkNext !== null ? (
        <button
          onClick={linkNext === "" ? handleButton : () => router.push(linkNext)}
          className="bg-lime-500 text-white font-medium px-6 py-2 rounded-sm font-semibold disabled:bg-zinc-200 disabled:text-zinc-400"
          disabled={linkNext === "" ? true : false}
        >
          {linkNext === "" ? "FINNISH" : "NEXT"}
        </button>
      ) : null}
    </div>
  );
}

// export function ButtonBottomCheckWoBag({ linkBack, reset }) {}
