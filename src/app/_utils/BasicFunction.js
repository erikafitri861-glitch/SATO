import { useEffect } from "react";
import { useRouter } from "next/navigation";

export const styleToastError = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: false,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: "light",
};

export const useProtectPage = () => {
  const router = useRouter();

  useEffect(() => {
    const UserIDLogin = localStorage.getItem("USERID");

    if (!UserIDLogin) {
      router.push("/login");
    }
  }, [router]);
};

export const fullDateToday = () => {
  const value = new Date();
  let month = String(value.getMonth() + 1).padStart(2, "0"), //* Menambahkan leading zero jika bulan kurang dari 10
    day = String(value.getDate()).padStart(2, "0"), //* Menambahkan leading zero jika hari kurang dari 10
    year = value.getFullYear(),
    hours = String(value.getHours()).padStart(2, "0"), //* Menambahkan leading zero jika jam kurang dari 10
    minutes = String(value.getMinutes()).padStart(2, "0"), //* Menambahkan leading zero jika menit kurang dari 10
    seconds = String(value.getSeconds()).padStart(2, "0"); //* Menambahkan leading zero jika detik kurang dari 10

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

export const fullDateHourMinutes = () => {
  const value = new Date();

  let hours = String(value.getHours()).padStart(2, "0"); //* Menambahkan leading zero jika jam kurang dari 10
  let minutes = String(value.getMinutes()).padStart(2, "0"); //* Menambahkan leading zero jika menit kurang dari 10
  let seconds = String(value.getSeconds()).padStart(2, "0"); //* Menambahkan leading zero jika detik kurang dari 10

  return `${hours}:${minutes}`;
};

export const fullDateDayMonthNameYear = () => {
  const value = new Date();
  let month = String(value.getMonth());
  let day = String(value.getDate()).padStart(2, "0"); //* Menambahkan leading zero jika hari kurang dari 10
  let year = value.getFullYear();
  let hours = String(value.getHours()).padStart(2, "0"); //* Menambahkan leading zero jika jam kurang dari 10
  let minutes = String(value.getMinutes()).padStart(2, "0"); //* Menambahkan leading zero jika menit kurang dari 10
  let seconds = String(value.getSeconds()).padStart(2, "0"); //* Menambahkan leading zero jika detik kurang dari 10

  let namaBulan = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Des",
  ];

  return `${day} ${namaBulan[month]} ${year}`;
};
