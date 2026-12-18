
const token = localStorage.getItem("token");

let dataAbsensiHariIni = null;

document.addEventListener("DOMContentLoaded", async () => {
  if (!token) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("tanggalHariIni").textContent =
    new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  await muatDashboard();
});

async function muatDashboard() {
  const result = await apiRequest("myAttendance", {
    token
  });

  if (!result.success) {
    if (
      result.message &&
      result.message.toLowerCase().includes("sesi")
    ) {
      localStorage.removeItem("token");
      window.location.href = "index.html";
      return;
    }

    tampilkanPesan("Gagal mengambil data absensi: " + result.message);
    return;
  }

  dataAbsensiHariIni = result.data || null;

  // Identitas guru jika tersedia dari backend
  if (result.user) {
    document.getElementById("namaGuru").textContent =
      result.user.nama || "Guru";

    document.getElementById("identitasGuru").textContent =
      result.user.nip || "";
  }

  tampilkanStatusAbsensi(dataAbsensiHariIni);
  await muatRiwayat();
}

function tampilkanStatusAbsensi(data) {
  const statusMasuk = document.getElementById("statusMasuk");
  const statusPulang = document.getElementById("statusPulang");

  if (!data) {
    statusMasuk.textContent = "Belum Absen";
    statusPulang.textContent = "Belum Absen";

    document.getElementById("jamMasuk").textContent = "-";
    document.getElementById("jamPulang").textContent = "-";
    return;
  }

  statusMasuk.textContent = data.StatusMasuk || data.statusMasuk || "Belum Absen";
  statusPulang.textContent = data.StatusPulang || data.statusPulang || "Belum Absen";

  document.getElementById("jamMasuk").textContent =
    data.JamMasuk || data.jamMasuk || "-";

  document.getElementById("jamPulang").textContent =
    data.JamPulang || data.jamPulang || "-";
}

async function muatRiwayat() {
  const result = await apiRequest("myAttendanceHistory", {
    token,
    limit: 10
  });

  const tbody = document.getElementById("riwayatBody");
  tbody.innerHTML = "";

  if (!result.success || !Array.isArray(result.data) || !result.data.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="py-4 text-center text-slate-400">
          Belum ada riwayat absensi.
        </td>
      </tr>
    `;
    return;
  }

  result.data.forEach(row => {
    const tanggal = row.Tanggal || row.tanggal || "-";
    const masuk = row.JamMasuk || row.jamMasuk || "-";
    const pulang = row.JamPulang || row.jamPulang || "-";
    const status = row.StatusMasuk || row.statusMasuk || "-";

    const tr = document.createElement("tr");
    tr.className = "border-b";

    [tanggal, masuk, pulang, status].forEach(value => {
      const td = document.createElement("td");
      td.className = "py-3 pr-3";
      td.textContent = value;
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
}

function tampilkanPesan(pesan) {
  document.getElementById("scannerInfo").textContent = pesan;
}

function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}
