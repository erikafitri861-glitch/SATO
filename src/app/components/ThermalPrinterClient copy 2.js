"use client";

import { useState, useRef, useEffect } from "react";
import { MdLocalPrintshop } from "react-icons/md";
import QRCode from "react-qr-code";

export default function ThermalPrinterClient({
  serviceUuid = 0x1101,
  characteristicUuid = "0000ffe1-0000-1000-8000-00805f9b34fb",
  hasilScan,
  handleButton,
  isDisabledPrint,
}) {
  const [deviceName, setDeviceName] = useState(null);
  const [connected, setConnected] = useState(false);
  const svgQR = useRef();
  const deviceRef = useRef(null);
  const characteristicRef = useRef(null);

  useEffect(() => {
    svgQR.current &&
      svgQR.current
        .querySelector("svg")
        ?.setAttribute("shape-rendering", "crispEdges");
  }, [hasilScan]);

  /* -------------------------- CONNECT PRINTER -------------------------- */

  async function connectPrinter() {
    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [serviceUuid],
      });

      deviceRef.current = device;
      setDeviceName(device.name || device.id);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(serviceUuid);
      const char = await service.getCharacteristic(characteristicUuid);

      characteristicRef.current = char;
      setConnected(true);

      device.addEventListener("gattserverdisconnected", onDisconnected);
    } catch (err) {
      console.error(err);
    }
  }

  function onDisconnected() {
    setConnected(false);
    deviceRef.current = null;
    characteristicRef.current = null;
    setDeviceName(null);
  }

  function disconnectPrinter() {
    const dev = deviceRef.current;
    if (dev && dev.gatt.connected) dev.gatt.disconnect();
    onDisconnected();
  }

  /* -------------------------- RAW WRITE (TSPL) -------------------------- */

  function chunk(buffer, size = 180) {
    const u = new Uint8Array(buffer);
    const out = [];
    for (let i = 0; i < u.length; i += size) out.push(u.slice(i, i + size));
    return out;
  }

  async function writeRaw(buf) {
    const char = characteristicRef.current;
    if (!char) return;

    for (const c of chunk(buf, 160)) {
      await char.writeValue(c);
      await new Promise((r) => setTimeout(r, 10));
    }
  }

  /* -------------------------- SVG → PNG → IMAGE TSPL -------------------------- */

  async function svgToPng(svgEl, size = 300) {
    const xml = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([xml], { type: "image/svg+xml" });

    const url = URL.createObjectURL(blob);
    const img = new Image();

    await new Promise((res) => {
      img.onload = () => res();
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);

    return await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b.arrayBuffer()), "image/png")
    );
  }

  /* -------------------------- PRINT USING TSPL -------------------------- */

  async function printNow() {
    const el = svgQR.current.querySelector("svg");
    const pngBuffer = await svgToPng(el, 300);

    // convert PNG to BASE64 (TSPL IMAGE BASE64 ONLY)
    const base64 = btoa(
      new Uint8Array(pngBuffer).reduce((d, b) => d + String.fromCharCode(b), "")
    );

    // === TSPL job ===
    const tspl = `
SIZE 70 mm,50 mm
GAP 3 mm,0
DIRECTION 1
REFERENCE 0,0
CLS

QRCODE 200,100,"L",8,"A",0,"${hasilScan}"

PRINT 1
`;

    const encoder = new TextEncoder();
    await writeRaw(encoder.encode(tspl));
  }

  /* ---------------------------- RENDER (tetap sama) ---------------------------- */

  return (
    <div className="border p-3 rounded-lg bg-gray-50">
      <div className="flex items-center gap-2">
        <p className="text-lg">Printer:</p>
        <p className="font-semibold">{deviceName ?? "-"}</p>
      </div>

      <div className="flex items-center gap-2">
        <p className="text-lg">Status:</p>
        <span
          className={`px-2 py-1 rounded text-white ${
            connected ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>

      {!connected ? (
        <button
          className="w-full mt-3 bg-blue-500 text-white p-2 rounded"
          onClick={connectPrinter}
        >
          Connect Printer
        </button>
      ) : (
        <button
          className="w-full mt-3 bg-red-500 text-white p-2 rounded"
          onClick={disconnectPrinter}
        >
          Disconnect
        </button>
      )}

      <div className="hidden" ref={svgQR}>
        <QRCode value={hasilScan || ""} size={300} />
      </div>

      <button
        disabled={!connected}
        className="mt-4 w-full bg-yellow-400 text-black font-bold flex items-center justify-center p-3 rounded"
        onClick={printNow}
      >
        <MdLocalPrintshop size={32} />
        &nbsp;Print
      </button>

      <button
        onClick={handleButton}
        className="mt-2 w-full border p-2 text-red-500 rounded"
      >
        Kembali
      </button>
    </div>
  );
}
