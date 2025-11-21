"use client";

import { useState, useRef } from "react";
import { MdLocalPrintshop } from "react-icons/md";
import Barcode from "react-barcode";
import { BrowserQRCodeSvgWriter } from "@zxing/library";
import QRCode from "react-qr-code";

export default function ThermalPrinterClient({
  // optional overrides if you know exact service/characteristic
  serviceUuid = 0x1101, // try 0x1101 (SPP) or acceptAllDevices below
  characteristicUuid = "0000ffe1-0000-1000-8000-00805f9b34fb",
  hasilScan,
  handleButton,
}) {
  const [deviceName, setDeviceName] = useState(null);
  const [connected, setConnected] = useState(false);
  const deviceRef = useRef(null);
  const characteristicRef = useRef(null);
  const svgQR = useRef();

  // Helper: split arraybuffer into chunks (default 512 bytes)
  function chunkArrayBuffer(buffer, chunkSize = 512) {
    const bytes = new Uint8Array(buffer);
    const chunks = [];
    for (let i = 0; i < bytes.length; i += chunkSize) {
      chunks.push(bytes.slice(i, i + chunkSize));
    }
    return chunks;
  }
  // Connect to Bluetooth device
  async function connectPrinter() {
    try {
      if (!navigator.bluetooth) {
        alert(
          "Web Bluetooth API tidak tersedia di browser ini (Chrome Android diperlukan)."
        );
        return;
      }

      // Request device - acceptAllDevices agar printer muncul; optionalServices bisa diubah
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [serviceUuid],
      });

      deviceRef.current = device;
      setDeviceName(device.name || device.id);

      // connect to GATT
      const server = await device.gatt.connect();

      // Try to find the service & characteristic.
      // Some printers expose custom service/characteristic (FFE0/FFE1), others may support RFCOMM (not BLE).
      let service;
      try {
        service = await server.getPrimaryService(serviceUuid);
      } catch (err) {
        // fallback: try common custom service UUIDs
        const fallbacks = [
          "0000ffe0-0000-1000-8000-00805f9b34fb", // common vendor service
          "0000fff0-0000-1000-8000-00805f9b34fb",
        ];
        for (const fb of fallbacks) {
          try {
            service = await server.getPrimaryService(fb);
            break;
          } catch (e) {
            // continue
          }
        }
      }

      if (!service) {
        // If no service found, try to get any service and then characteristic
        const services = await server.getPrimaryServices();
        if (services.length > 0) {
          service = services[0];
        } else {
          throw new Error(
            "Tidak menemukan service di perangkat. Mungkin printer bukan BLE atau tidak expose service yang kompatibel."
          );
        }
      }

      // Try to get the characteristic
      let characteristic;
      try {
        characteristic = await service.getCharacteristic(characteristicUuid);
      } catch (err) {
        // try common write characteristic UUIDs
        const charFallbacks = [
          "0000ffe1-0000-1000-8000-00805f9b34fb",
          "0000fff1-0000-1000-8000-00805f9b34fb",
          "0000fff2-0000-1000-8000-00805f9b34fb",
        ];
        for (const fb of charFallbacks) {
          try {
            characteristic = await service.getCharacteristic(fb);
            break;
          } catch (e) {
            // continue
          }
        }
      }

      if (!characteristic) {
        // As a last resort, attempt to find any writable characteristic
        const chars = await service.getCharacteristics();
        for (const c of chars) {
          // very naive check: writable properties
          if (c.properties && c.properties.write) {
            characteristic = c;
            break;
          }
        }
      }

      if (!characteristic) {
        throw new Error(
          "Tidak menemukan characteristic write di service printer. Periksa apakah printer mendukung BLE dan expose write characteristic."
        );
      }

      characteristicRef.current = characteristic;
      setConnected(true);

      // handle disconnect
      device.addEventListener("gattserverdisconnected", onDisconnected);

      //   alert(`Terhubung ke printer: ${device.name || device.id}`);
    } catch (err) {
      console.error("connectPrinter:", err);
      //   alert("Gagal terhubung: " + (err.message || err));
    }
  }
  function onDisconnected() {
    setConnected(false);
    characteristicRef.current = null;
    deviceRef.current = null;
    setDeviceName(null);
    // alert("Printer terputus");
  }
  async function disconnectPrinter() {
    try {
      const device = deviceRef.current;
      if (device) {
        device.removeEventListener("gattserverdisconnected", onDisconnected);
        if (device.gatt.connected) {
          await device.gatt.disconnect();
        }
      }
    } catch (err) {
      console.error("disconnect:", err);
    } finally {
      onDisconnected();
    }
  }
  // Low-level write helper with chunking
  async function writeRaw(dataBuffer) {
    console.log("writeRaw", dataBuffer);
    const char = characteristicRef.current;
    if (!char) throw new Error("Printer belum terhubung");

    const chunks = chunkArrayBuffer(dataBuffer, 128); // conservative chunk size
    for (const chunk of chunks) {
      // writeValue accepts ArrayBuffer or TypedArra
      console.log("chunk", chunk);
      await char.writeValue(chunk);
      // small delay can help with some printers
      await new Promise((res) => setTimeout(res, 20));
    }
  }

  // Send text as ESC/POS (UTF-8). Many printers expect CP437 or legacy codepages; UTF-8 support varies.
  async function printText(text) {
    try {
      // ESC @ -> initialize
      const ESC = "\x1B";
      const init = ESC + "@";

      // add line feed at end
      const content = init + text + "\n\n\n";

      const encoder = new TextEncoder(); // UTF-8
      const data = encoder.encode(content);
      await writeRaw(data.buffer);
    } catch (err) {
      console.error("printText:", err);
      alert("Gagal print: " + err.message);
    }
  }

  function resizeImageData(imgBitmap, targetWidth) {
    const scale = targetWidth / imgBitmap.width;
    const canvas = new OffscreenCanvas(targetWidth, imgBitmap.height * scale);
    const ctx = canvas.getContext("2d");

    ctx.drawImage(
      imgBitmap,
      0,
      0,
      imgBitmap.width,
      imgBitmap.height,
      0,
      0,
      targetWidth,
      imgBitmap.height * scale
    );

    return canvas;
  }

  async function pngToEscPos(pngBuffer, printWidth = 128) {
    // --- Decode PNG ---
    const blob = new Blob([pngBuffer], { type: "image/png" });
    const imgBitmap = await createImageBitmap(blob);

    // --- Resize supaya pas print area ---
    const canvas = resizeImageData(imgBitmap, printWidth);
    const ctx = canvas.getContext("2d");

    const width = canvas.width / 4;
    const height = canvas.height / 4;

    const imgData = ctx.getImageData(0, 0, width, height);
    const pixels = imgData.data;

    const bytesPerRow = Math.ceil(width / 8);
    const totalSize = bytesPerRow * height;

    const raster = new Uint8Array(totalSize);
    let offset = 0;

    // --- Convert bitmap ke 1-bit ---
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        const v = (r + g + b) / 3;
        const bit = v < 128 ? 1 : 0;

        if (bit) {
          raster[offset + (x >> 3)] |= 0x80 >> (x & 7);
        }
      }
      offset += bytesPerRow;
    }

    // --- ESC/POS header GS v 0 ---
    const header = new Uint8Array([
      0x1d,
      0x76,
      0x30,
      0x00,
      bytesPerRow & 0xff,
      (bytesPerRow >> 8) & 0xff,
      height & 0xff,
      (height >> 8) & 0xff,
    ]);

    // gabungkan
    const final = new Uint8Array(header.length + raster.length);
    final.set(header, 0);
    final.set(raster, header.length);

    return final;
  }

  const svgToArrayBuffer = async (svgElement) => {
    // 1. Serialize SVG ke string
    const svgString = new XMLSerializer().serializeToString(svgElement);
    // 2. SVG string → Blob
    const blob = new Blob([svgString], { type: "image/svg+xml" });
    // 3. Blob → Object URL
    const url = URL.createObjectURL(blob);
    // 4. Load menjadi Image
    const img = await new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.src = url;
    });
    // 5. Render ke Canvas
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");

    ctx.drawImage(img, 0, 0);
    // 6. Canvas → PNG ArrayBuffer
    const arrayBuffer = await new Promise((resolve) =>
      canvas.toBlob(async (blob) => {
        const buffer = await blob.arrayBuffer();
        resolve(buffer);
      }, "image/png")
    );

    return arrayBuffer;
  };
  async function printBarcodeQr() {
    const svgElement = svgQR.current.querySelector("svg");
    const buf = await svgToArrayBuffer(svgElement);

    //await writeRaw(buf);
    const dataQRBuffer = await pngToEscPos(buf, 128);
    await writeRaw(dataQRBuffer);
  }
  // // Print Code128 barcode using common ESC/POS sequences
  // async function printBarcodeCode128(value) {
  //   try {
  //     const ESC = "\x1B";
  //     const GS = "\x1D";
  //     const LF = "\x0A";

  //     // Set HRI position (below barcode)
  //     // GS H n -> n = 0 none, 1 above, 2 below, 3 both
  //     const setHri = GS + "H" + "\x02";
  //     // Set barcode height
  //     const setHeight = GS + "h" + String.fromCharCode(100); // height 100
  //     // Set barcode width
  //     const setWidth = GS + "w" + "\x02"; // module width
  //     // Print Code128: GS k 73 n data
  //     // Some printers accept GS k 73 + length + data
  //     const prefix = GS + "k" + "\x49"; // 0x49 = 'I' for Code128 in some firmwares

  //     // Many printers require special wrapper for Code128. We'll use a generic approach:
  //     const init = ESC + "@";
  //     let body = init + setHri + setHeight + setWidth;

  //     // For this generic attempt, use GS k m n data where m=73 (I)
  //     // Prepend length byte (n)
  //     const encoder = new TextEncoder();
  //     const dataBytes = encoder.encode(value);
  //     const n = String.fromCharCode(dataBytes.length);
  //     body += GS + "k" + "\x49" + n + value + LF + "\n\n";

  //     console.log("print arcode", new TextEncoder().encode(body).buffer);
  //     await writeRaw(new TextEncoder().encode(body).buffer);
  //   } catch (err) {
  //     console.error("printBarcode:", err);
  //     alert("Gagal print barcode: " + err.message);
  //   }
  // }

  return (
    <div className="w-full border-1 border-gray-400 bg-gray-50 p-2 rounded-lg">
      <div className="flex flex-row items-center gap-2">
        <p className="text-lg">Printer : </p>
        <p className="text-lg font-medium">{deviceName ?? "-"}</p>
      </div>
      <div className="flex flex-row items-center gap-2">
        <p className="text-lg">Status : </p>
        <div
          className={`${
            connected ? "bg-green-500" : "bg-red-500"
          } px-2 py-1 rounded-lg`}
        >
          <p className="font-medium text-white">
            {connected ? "Connected" : "Disconnected"}
          </p>
        </div>
      </div>

      {!connected ? (
        <button
          className="rounded-lg px-2 py-1 w-full mt-2 mb-4 bg-blue-400 shadow-sm text-white font-semibold"
          onClick={connectPrinter}
        >
          Connect to Printer
        </button>
      ) : (
        <button
          className="rounded-lg px-2 py-1 w-full mt-2 mb-4 bg-red-500 text-white"
          onClick={disconnectPrinter}
        >
          Disconnect Printer
        </button>
      )}

      <hr />

      <PrintControls
        onPrintText={async (text) => {
          if (!connected) return alert("Printer belum terhubung");
          await printText(text);
        }}
        onPrintBarcode={async (value) => {
          if (!connected) return alert("Printer belum terhubung");
          await printBarcodeCode128(value);
        }}
        svgQR={svgQR}
        hasilScan={hasilScan}
        printBarcodeQr={printBarcodeQr}
        handleButton={handleButton}
        connected={connected}
      />
    </div>
  );
}

// Small child component for UI controls
function PrintControls({
  hasilScan,
  svgQR,
  handleButton,
  onPrintText,
  onPrintBarcode,
  printBarcodeQr,
  connected,
}) {
  return (
    <div className="mt-4">
      <div className="hidden" ref={svgQR}>
        <QRCode value={hasilScan} size={128} />
      </div>
      <div className="flex flex-col gap-2">
        <button
          className="rounded-lg p-2 bg-yellow-400 text-black text-2xl font-bold h-20 flex flex-row items-center justify-center shadow-sm gap-4"
          //onClick={() => onPrintText(hasilScan)}
          //onClick={() => onPrintBarcode(hasilScan)}
          onClick={() => printBarcodeQr(hasilScan)}
          disabled={!connected}
        >
          <MdLocalPrintshop size={40} />
          Print
        </button>
        <button
          className="border-1 rounded-lg p-2 text-red-500 border-red-500"
          onClick={() => handleButton()}
        >
          Kembali
        </button>
      </div>

      {/* <div>
        <br />
        <input value={barcode} onChange={(e) => setBarcode(e.target.value)} />
        <button onClick={() => onPrintBarcode(barcode)}>Print Barcode</button>
      </div> */}
    </div>
  );
}
<ThermalPrinterClient />;
