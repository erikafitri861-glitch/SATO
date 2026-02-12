"use client";

import { useState, useRef, useEffect } from "react";
import { MdLocalPrintshop } from "react-icons/md";
import QRCode from "react-qr-code";

export default function ThermalPrinterClient({
  serviceUuid = 0x1101,
  characteristicUuid = "0000ffe1-0000-1000-8000-00805f9b34fb",
  hasilScan,
  numberStart,
  numberEnd,
  postData,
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
      const setupCommands = `SIZE 50 mm,160 mm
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
    const encoder = new TextEncoder();
    await writeRawTspl(encoder.encode("HOME\r\n"));
    await new Promise((resolve) => setTimeout(resolve, 800));

    const updatedDataPrint = await postData();
    const dataPrint = updatedDataPrint;
    const printLabel = `
    SIZE 50 mm,160 mm
    GAP 3 mm,0 mm
    DIRECTION 0
    REFERENCE 0,0
    SET TEAR OFF 0
    SPEED 4
    DENSITY 10
    CLS

    QRCODE 20,8,"L",5,"A",0,"${hasilScan}"
    TEXT 224,8,"2",0,1,1,"${dataPrint.Color}"
    TEXT 224,40,"2",0,1,1,"${dataPrint.Lot}"
    TEXT 224,72,"2",0,1,1,"Pallet No.${dataPrint.PalletNo}"
    TEXT 224,104,"2",0,1,1,"Shift ${dataPrint.Shift}"

    BOX 20, 192, 224, 700, 1
    TEXT 28,600,"1",270,2,2, "Production Voucher"
    BAR 64, 192, 1, 488

    QRCODE 88, 672,"L",5,"A",270,"${hasilScan}"
    BAR 64, 568, 160, 1

    TEXT 72,536,"2",270,1,1,"WO"
    TEXT 72,416,"1",270,2,2,"${dataPrint.WO}"
    BAR 112, 192, 1, 360

    TEXT 120,536,"2",270,1,1,"Color"
    TEXT 120,416,"1",270,2,2,"${dataPrint.Color}"
    BAR 160, 192, 1, 360

    TEXT 168,536,"2",270,1,1,"Lot"
    TEXT 168,416,"1",270,2,2,"${dataPrint.Lot}"
    BAR 64, 448, 160, 1

    TEXT 232,676,"2",270,1,1,"Date"
    TEXT 232,592,"2",270,1,1,"${dataPrint.Date}"
    BAR 258, 448, 1, 240

    TEXT 262,676,"2",270,1,1,"No."
    TEXT 262,592,"2",270,1,1,"${dataPrint.BagNo}"
    BAR 288, 448, 1, 240

    TEXT 292,676,"2",270,1,1,"Qty"
    TEXT 292,592,"2",270,1,1,"${dataPrint.QtyBag} KG"
    BAR 318, 448, 1, 240

    TEXT 322,676,"2",270,1,1,"Total"
    TEXT 322,592,"2",270,1,1,"${dataPrint.TotalWeight} KG"
    BAR 348, 448, 1, 240

    TEXT 352,676,"2",270,1,1,"${dataPrint.Reason}"

    TEXT 232,432,"2",270,1,1,"Time"
    TEXT 232,288,"2",270,1,1,"${dataPrint.Time}"
    BAR 258, 192, 1, 240

    TEXT 262,432,"2",270,1,1,"Tot Bags"
    TEXT 262,288,"2",270,1,1,"${dataPrint.TotBags} Bags"
    BAR 288, 192, 1, 240

    TEXT 292,432,"2",270,1,1,"Last Bags"
    TEXT 292,288,"2",270,1,1,"${dataPrint.LastBags} KG"
    BAR 318, 192, 1, 240

    TEXT 322,432,"2",270,1,1,"Pallet No"
    TEXT 322,288,"2",270,1,1,"${dataPrint.PalletNo}"
    BAR 348, 192, 1, 240

    TEXT 352,432,"2",270,1,1,"PIC"
    TEXT 352,288,"2",270,1,1,"${dataPrint.PIC}"
    BAR 378, 192, 1, 240

    BOX 20, 736, 224, 1260, 1
    TEXT 28,1176,"1",270,2,2, "Production Voucher"
    BAR 64, 736, 1, 488

    QRCODE 88, 1232,"L",5,"A",270,"${hasilScan}"
    BAR 64, 1112, 160, 1

    TEXT 72,1096,"2",270,1,1,"WO"
    TEXT 72,976,"1",270,2,2,"${dataPrint.WO}"
    BAR 112, 736, 1, 360

    TEXT 120,1096,"2",270,1,1,"Color"
    TEXT 120,976,"1",270,2,2,"${dataPrint.Color}"
    BAR 160, 736, 1, 360

    TEXT 168,1096,"2",270,1,1,"Lot"
    TEXT 168,976,"1",270,2,2,"${dataPrint.Lot}"
    BAR 64, 1008, 160, 1

    TEXT 232, 1236,"2",270,1,1,"Date"
    TEXT 232,1152,"2",270,1,1,"${dataPrint.Date}"
    BAR 258, 1008, 1, 240

    TEXT 262, 1236,"2",270,1,1,"No."
    TEXT 262,1152,"2",270,1,1,"${dataPrint.BagNo}"
    BAR 288, 1008, 1, 240

    TEXT 292, 1236,"2",270,1,1,"Qty"
    TEXT 292,1152,"2",270,1,1,"${dataPrint.QtyBag} KG"
    BAR 318, 1008, 1, 240

    TEXT 322, 1236,"2",270,1,1,"Total"
    TEXT 322,1152,"2",270,1,1,"${dataPrint.TotalWeight} KG"
    BAR 348, 1008, 1, 240

    TEXT 352, 1236,"2",270,1,1,"${dataPrint.Reason}"

    TEXT 232,992,"2",270,1,1,"Time"
    TEXT 232,848,"2",270,1,1,"${dataPrint.Time}"
    BAR 258, 736, 1, 240

    TEXT 262,992,"2",270,1,1,"Tot Bags"
    TEXT 262,848,"2",270,1,1,"${dataPrint.TotBags} Bags"
    BAR 288, 736, 1, 240

    TEXT 292,992,"2",270,1,1,"Last Bags"
    TEXT 292,848,"2",270,1,1,"${dataPrint.LastBags} KG"
    BAR 318, 736, 1, 240

    TEXT 322,992,"2",270,1,1,"Pallet No"
    TEXT 322,848,"2",270,1,1,"${dataPrint.PalletNo}"
    BAR 348, 736, 1, 240

    TEXT 352,992,"2",270,1,1,"PIC"
    TEXT 352,848,"2",270,1,1,"${dataPrint.PIC}"
    BAR 378, 736, 1, 240

    PRINT 1,1
    `;

    await writeRawTspl(encoder.encode(printLabel));
    // const printLabelTest = `
    // SIZE 50 mm,160 mm
    // GAP 3 mm,0 mm
    // DIRECTION 0
    // REFERENCE 0,0
    // SET TEAR OFF 0
    // SPEED 4
    // DENSITY 10
    // CLS

    // QRCODE 20,8,"L",5,"A",0,"hasilScan}"
    // TEXT 224,8,"2",0,1,1,"dataPrint.Color}"
    // TEXT 224,40,"2",0,1,1,"dataPrint.Lot}"
    // TEXT 224,72,"2",0,1,1,"Pallet No.dataPrint.PalletNo}"
    // TEXT 224,104,"2",0,1,1,"Shift dataPrint.Shift}"

    // BOX 20, 192, 224, 700, 1
    // TEXT 28,600,"1",270,2,2, "Production Voucher"
    // BAR 64, 192, 1, 488

    // QRCODE 88, 672,"L",5,"A",270,"hasilScan}"
    // BAR 64, 568, 160, 1

    // TEXT 72,536,"2",270,1,1,"WO"
    // TEXT 72,416,"1",270,2,2,"dataPrint.WO}"
    // BAR 112, 192, 1, 360

    // TEXT 120,536,"2",270,1,1,"Color"
    // TEXT 120,416,"1",270,2,2,"dataPrint.Color}"
    // BAR 160, 192, 1, 360

    // TEXT 168,536,"2",270,1,1,"Lot"
    // TEXT 168,416,"1",270,2,2,"dataPrint.Lot}"
    // BAR 64, 448, 160, 1

    // TEXT 232,676,"2",270,1,1,"Date"
    // TEXT 232,592,"2",270,1,1,"dataPrint.Date}"
    // BAR 258, 448, 1, 240

    // TEXT 262,676,"2",270,1,1,"No."
    // TEXT 262,592,"2",270,1,1,"dataPrint.BagNo}"
    // BAR 288, 448, 1, 240

    // TEXT 292,676,"2",270,1,1,"Qty"
    // TEXT 292,592,"2",270,1,1,"dataPrint.QtyBag} KG"
    // BAR 318, 448, 1, 240

    // TEXT 322,676,"2",270,1,1,"Total"
    // TEXT 322,592,"2",270,1,1,"dataPrint.TotalWeight} KG"
    // BAR 348, 448, 1, 240

    // TEXT 352,676,"2",270,1,1,"dataPrint.Reason}"

    // TEXT 232,432,"2",270,1,1,"Time"
    // TEXT 232,288,"2",270,1,1,"dataPrint.Time}"
    // BAR 258, 192, 1, 240

    // TEXT 262,432,"2",270,1,1,"Tot Bags"
    // TEXT 262,288,"2",270,1,1,"dataPrint.TotBags} Bags"
    // BAR 288, 192, 1, 240

    // TEXT 292,432,"2",270,1,1,"Last Bags"
    // TEXT 292,288,"2",270,1,1,"dataPrint.LastBags} KG"
    // BAR 318, 192, 1, 240

    // TEXT 322,432,"2",270,1,1,"Pallet No"
    // TEXT 322,288,"2",270,1,1,"dataPrint.PalletNo}"
    // BAR 348, 192, 1, 240

    // TEXT 352,432,"2",270,1,1,"PIC"
    // TEXT 352,288,"2",270,1,1,"dataPrint.PIC}"
    // BAR 378, 192, 1, 240

    // BOX 20, 736, 224, 1260, 1
    // TEXT 28,1176,"1",270,2,2, "Production Voucher"
    // BAR 64, 736, 1, 488

    // QRCODE 88, 1232,"L",5,"A",270,"hasilScan}"
    // BAR 64, 1112, 160, 1

    // TEXT 72,1096,"2",270,1,1,"WO"
    // TEXT 72,976,"1",270,2,2,"dataPrint.WO}"
    // BAR 112, 736, 1, 360

    // TEXT 120,1096,"2",270,1,1,"Color"
    // TEXT 120,976,"1",270,2,2,"dataPrint.Color}"
    // BAR 160, 736, 1, 360

    // TEXT 168,1096,"2",270,1,1,"Lot"
    // TEXT 168,976,"1",270,2,2,"dataPrint.Lot}"
    // BAR 64, 1008, 160, 1

    // TEXT 232, 1236,"2",270,1,1,"Date"
    // TEXT 232,1152,"2",270,1,1,"dataPrint.Date}"
    // BAR 258, 1008, 1, 240

    // TEXT 262, 1236,"2",270,1,1,"No."
    // TEXT 262,1152,"2",270,1,1,"dataPrint.BagNo}"
    // BAR 288, 1008, 1, 240

    // TEXT 292, 1236,"2",270,1,1,"Qty"
    // TEXT 292,1152,"2",270,1,1,"dataPrint.QtyBag} KG"
    // BAR 318, 1008, 1, 240

    // TEXT 322, 1236,"2",270,1,1,"Total"
    // TEXT 322,1152,"2",270,1,1,"dataPrint.TotalWeight} KG"
    // BAR 348, 1008, 1, 240

    // TEXT 352, 1236,"2",270,1,1,"dataPrint.Reason}"

    // TEXT 232,992,"2",270,1,1,"Time"
    // TEXT 232,848,"2",270,1,1,"dataPrint.Time}"
    // BAR 258, 736, 1, 240

    // TEXT 262,992,"2",270,1,1,"Tot Bags"
    // TEXT 262,848,"2",270,1,1,"dataPrint.TotBags} Bags"
    // BAR 288, 736, 1, 240

    // TEXT 292,992,"2",270,1,1,"Last Bags"
    // TEXT 292,848,"2",270,1,1,"dataPrint.LastBags} KG"
    // BAR 318, 736, 1, 240

    // TEXT 322,992,"2",270,1,1,"Pallet No"
    // TEXT 322,848,"2",270,1,1,"dataPrint.PalletNo}"
    // BAR 348, 736, 1, 240

    // TEXT 352,992,"2",270,1,1,"PIC"
    // TEXT 352,848,"2",270,1,1,"dataPrint.PIC}"
    // BAR 378, 736, 1, 240

    // PRINT 1,1
    // `;
    // await writeRawTspl(encoder.encode(printLabelTest));
  }

  return (
    <div className="w-full border-t-1 py-2">
      <div className="flex flex-row items-center gap-2">
        <p className="text-lg">Printer : </p>
        <div
          className={`${connected ? "bg-green-500" : "bg-red-500"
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
            onClick={() => {
              onPrintBarcodeQr();
            }}
          // disabled={isDisabledPrint || !connected}
          >
            <MdLocalPrintshop size={30} />
            Print
          </button>
        </div>
      </div>
    </div>
  );
}
