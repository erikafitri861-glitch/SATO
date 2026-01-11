"use client";

import { useState, useRef, useEffect } from "react";
import { MdLocalPrintshop } from "react-icons/md";
import QRCode from "react-qr-code";

export default function ThermalPrinterClient({
  serviceUuid = 0x1101,
  characteristicUuid = "0000ffe1-0000-1000-8000-00805f9b34fb",
  hasilScan,
  dataPrint,
  numberStart,
  numberEnd,
  handleButtonNext,
  isDisabledPrint,
}) {
  const [deviceName, setDeviceName] = useState(null);
  const [connected, setConnected] = useState(false);
  const [dataBarcodePrint, setDataBarcodePrint] = useState(null);
  const deviceRef = useRef(null);
  const characteristicRef = useRef(null);

  useEffect(() => {
    console.log(numberStart, toString(numberStart));
    setDataBarcodePrint(hasilScan);
  }, [numberStart]);

  //* Konfigurasi koneksi ke printer dengan blutut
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
      await setupPrinter(characteristic);
      setConnected(true);

      // handle disconnect
      device.addEventListener("gattserverdisconnected", onDisconnected);

      //   alert(`Terhubung ke printer: ${device.name || device.id}`);
    } catch (err) {
      console.error("connectPrinter:", err);
      //   alert("Gagal terhubung: " + (err.message || err));
    }
  }
  async function setupPrinter(characteristic) {
    try {
      // Setup command tanpa kalibrasi yang feed kertas
      const setupCommands = `SIZE 50 mm,154 mm
GAP 3 mm,0 mm
DIRECTION 0
REFERENCE 0,0
SET TEAR OFF 0
SPEED 4
DENSITY 8
`;

      const encoder = new TextEncoder();
      const data = encoder.encode(setupCommands);

      await characteristic.writeValue(data);
      await new Promise((resolve) => setTimeout(resolve, 500));

      console.log("Printer setup berhasil");
    } catch (err) {
      console.error("Gagal setup printer:", err);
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

  //* Konfigurasi proses printing
  function chunkTspl(buffer, size = 180) {
    const u = new Uint8Array(buffer);
    const out = [];
    for (let i = 0; i < u.length; i += size) out.push(u.slice(i, i + size));
    return out;
  }
  async function writeRawTspl(buf) {
    const char = characteristicRef.current;
    if (!char) return;

    for (const c of chunkTspl(buf, 160)) {
      await char.writeValue(c);
      await new Promise((r) => setTimeout(r, 10));
    }
  }

  //* Hanlde onCLick klo mau print Barcode
  async function onPrintBarcodeQr() {
    handleButtonNext;

    const printLabel = `
    SIZE 50 mm,154 mm
GAP 3 mm,0 mm
DIRECTION 0
REFERENCE 0,0
SET TEAR OFF 0
SPEED 4
DENSITY 8
CLS

    QRCODE 20,24,"L",5,"A",0,"${hasilScan}"
    TEXT 224,24,"0",0,1,1,"${dataPrint.Color}"
    TEXT 224,48,"0",0,1,1,"${dataPrint.Lot}"
    TEXT 224,74,"0",0,1,1,"${dataPrint.PalletNo}"
    TEXT 224,98,"0",0,1,1,"${dataPrint.Shift}"
  
    BOX 20, 208, 224, 700, 1
    TEXT 20,616,"0",270,1,1, "Production Voucher"
    TEXT 20,208,"0",0,1,1,"Label 2"

    TEXT 20,768,"0",0,1,1,"Label 3"

    PRINT 1
    `;

    const encoder = new TextEncoder();
    await writeRawTspl(encoder.encode(printLabel));
  }

  return (
    <div className="w-full border-t-1 py-2">
      <div className="flex flex-row items-center gap-2">
        <p className="text-lg">Printer : </p>
        <div
          className={`${
            connected ? "bg-green-500" : "bg-red-500"
          } px-2 py-1 rounded-sm`}
        >
          <p className="font-medium text-white">
            {connected ? "Connected" : "Disconnected"}
          </p>
        </div>
      </div>

      {!connected ? (
        <button
          className="rounded-sm px-2 py-1 w-full mt-2 bg-blue-400 shadow-sm text-white font-semibold"
          onClick={connectPrinter}
        >
          Connect to Printer
        </button>
      ) : (
        <button
          className="rounded-sm px-2 py-1 w-full mt-2 bg-red-500 text-white"
          onClick={disconnectPrinter}
        >
          Disconnect Printer
        </button>
      )}

      <div className="mt-2">
        <div className="flex flex-col gap-2">
          <button
            className="rounded-sm p-2 bg-yellow-400 text-black text-2xl font-bold h-15 flex flex-row items-center justify-center shadow-sm gap-4 disabled:bg-zinc-200 disabled:shadow-none"
            onClick={() => onPrintBarcodeQr()}
            disabled={isDisabledPrint || !connected}
          >
            <MdLocalPrintshop size={30} />
            Print
          </button>
        </div>
      </div>
    </div>
  );
}
