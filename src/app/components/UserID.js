"use client";
import React, { useState, useEffect } from "react";

export default function UserID() {
  const [userID, setUserID] = useState();
  useEffect(() => {
    setUserID(localStorage.getItem("USERID"));
  }, []);
  return (
    <div className="bg-green-400 rounded-md mb-3 w-fit flex gap-2">
      <p className="m-2 font-lg text-white font-medium">USER ID</p>
      <div className="bg-green-300 w-fit min-w-[3em] rounded-r-md flex justify-center">
        <p className="m-2 font-lg font-medium">{userID}</p>
      </div>
    </div>
  );
}
