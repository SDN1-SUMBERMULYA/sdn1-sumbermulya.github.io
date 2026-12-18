
let html5QrCode = null;
let modeAbsensi = null;
let scannerAktif = false;
let sedangMemproses = false;

function pilihMode(mode) {
  if (scannerAktif) {
    tampilkanPesan("Hentikan scanner terlebih dahulu.");
    return;
  }

  modeAbsensi = mode;

  document.getElementById("btnMasuk").className =
    mode === "masuk"
      ? "bg-blue-600 text-white py-3 rounded-lg font-semibold"
      : "bg-slate-200 text-slate-700 py-3 rounded-lg font-semibold";

  document.getElementById("btnPulang").className =
    mode === "pulang"
      ? "bg-blue-600 text-white py-3 rounded-lg font-semibold"
      : "bg-slate-200 text-slate-700 py-3 rounded-lg font-semibold";

  tampilkanPesan(
    mode === "masuk"
      ? "Mode absen masuk dipilih."
      : "Mode absen pulang dipilih."
  );
}

async function mulaiScanner() {
  if (!modeAbsensi) {
    tampilkanPesan("Pilih absen masuk atau pulang terlebih dahulu.");
    return;
  }

  if (scannerAktif) return;

  try {
    html5QrCode = new Html5Qrcode("reader");

    await html5QrCode.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: {
          width: 250,
          height: 250
        }
      },
      onScanSuccess,
      () => {}
    );

    scannerAktif = true;

    document.getElementById("btnMulai").disabled = true;
    document.getElementById("btnBerhenti").disabled = false;

    tampilkanPesan("Scanner aktif. Arahkan kamera ke QR di TV sekolah.");

  } catch (error) {
    tampilkanPesan("Gagal membuka kamera: " + error.message);
  }
}

async function berhentiScanner() {
  if (!html5QrCode || !scannerAktif) return;

  try {
    await html5QrCode.stop();
    await html5QrCode.clear();
  } catch (error) {
    console.error(error);
  }

  scannerAktif = false;

  document.getElementById("btnMulai").disabled = false;
  document.getElementById("btnBerhenti").disabled = true;

  tampilkanPesan("Scanner dihentikan.");
}

async function onScanSuccess(decodedText) {
  if (sedangMemproses) return;

  sedangMemproses = true;

  await berhentiScanner();

  tampilkanPesan("QR terbaca. Memeriksa lokasi GPS...");

  try {
    const qrToken = ambilTokenQR(decodedText);

    if (!qrToken) {
      throw new Error("Format QR tidak valid.");
    }

    const location = await ambilLokasiGPS();

    tampilkanPesan("Mengirim data absensi...");

    const result = await apiRequest("submitAttendance", {
      token,
      qrToken,
      mode: modeAbsensi,
      location
    });

    tampilkanHasil(result);

    if (result.success) {
      await muatDashboard();
    }

  } catch (error) {
    tampilkanHasil({
      success: false,
      message: error.message
    });
  }

  sedangMemproses = false;
}

function ambilTokenQR(text) {
  try {
    const parsed = JSON.parse(text);

    if (typeof parsed === "string") return parsed;

    return parsed.qrToken || parsed.token || "";
  } catch (error) {
    return text.trim();
  }
}

function ambilLokasiGPS() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Browser tidak mendukung GPS."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      error => {
        let pesan = "Gagal mendapatkan lokasi GPS.";

        if (error.code === 1) {
          pesan = "Izin lokasi ditolak. Aktifkan izin lokasi.";
        } else if (error.code === 2) {
          pesan = "Lokasi tidak tersedia.";
        } else if (error.code === 3) {
          pesan = "Waktu pengambilan lokasi habis.";
        }

        reject(new Error(pesan));
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  });
}

function tampilkanHasil(result) {
  const box = document.getElementById("hasilAbsensi");

  box.classList.remove("hidden");

  box.className = result.success
    ? "mt-4 rounded-lg p-4 text-sm bg-green-100 text-green-800"
    : "mt-4 rounded-lg p-4 text-sm bg-red-100 text-red-800";

  box.textContent = result.message || (
    result.success ? "Absensi berhasil." : "Absensi gagal."
  );

  tampilkanPesan(result.message || "");
}
