// import { useRef } from "react";

// const toast = useRef("");

// const toastError = (message) => {
//   if (typeof message == "object") {
//     toast.current.show({
//       severity: "error",
//       summary: "Rejected",
//       detail: message[0].msg,
//       life: 3000,
//     });
//   } else {
//     toast.current.show({
//       severity: "error",
//       summary: "Rejected",
//       detail: message,
//       life: 3000,
//     });
//   }
// };

// const errorFunction = (error) => {
//   if (error.response && error.response.data && error.response.data.message) {
//     toastError(error.response.data.message);
//   } else if (error.message) {
//     toastError(error.message);
//   } else if (error.errors) {
//     toastError(error.errors);
//   } else {
//     toastError("Terjadi kesalahan dalam permintaan.");
//   }
// };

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
