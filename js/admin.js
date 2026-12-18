
const adminToken = localStorage.getItem("token");

document.addEventListener("DOMContentLoaded", async () => {
  if (!adminToken) {
    window.location.href = "index.html";
    return;
  }

  const auth = await apiRequest("requireAdmin", {
    token: adminToken
  });

  if (!auth.success || !auth.isAdmin) {
    localStorage.removeItem("token");
    window.location.href = "index.html";
    return;
  }

  document.getElementById("tanggalDashboard").textContent =
    new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  document.getElementById("filterTanggal").value =
    new Date().toLocaleDateString("en-CA");

  await muatDashboard();
});

function bukaMenu(menu) {
  document.querySelectorAll(".menu-content").forEach(el => {
    el.classList.add("hidden");
  });

  document.getElementById(menu).classList.remove("hidden");
}

async function muatDashboard() {
  const result = await apiRequest("adminDashboard", {
    token: adminToken
  });

  if (!result.success) {
    alert(result.message);
    return;
  }

  const data = result.data || {};

  document.getElementById("totalGuru").textContent =
    data.totalGuru || 0;

  document.getElementById("totalHadir").textContent =
    data.hadir || 0;

  document.getElementById("totalTerlambat").textContent =
    data.terlambat || 0;

  document.getElementById("totalBelum").textContent =
    data.belumAbsen || 0;
}

async function muatGuru() {
  const result = await apiRequest("adminGetGuru", {
    token: adminToken
  });

  if (!result.success) {
    alert(result.message);
    return;
  }

  const tbody = document.getElementById("guruBody");
  tbody.innerHTML = "";

  (result.data || []).forEach((guru, index) => {
    const tr = document.createElement("tr");
    tr.className = "border-b";

    const values = [
      index + 1,
      guru.NIP || "",
      guru.Nama || "",
      guru.Jabatan || "",
      guru.Status || ""
    ];

    values.forEach(value => {
      const td = document.createElement("td");
      td.className = "p-3";
      td.textContent = value;
      tr.appendChild(td);
    });

    const action = document.createElement("td");
    action.className = "p-3";
    action.textContent = "Belum tersedia";
    tr.appendChild(action);

    tbody.appendChild(tr);
  });
}

async function muatRekap() {
  const tanggal = document.getElementById("filterTanggal").value;
  const guruID = document.getElementById("filterGuru").value;

  const result = await apiRequest("adminGetRekap", {
    token: adminToken,
    tanggal,
    guruID
  });

  if (!result.success) {
    alert(result.message);
    return;
  }

  const tbody = document.getElementById("rekapBody");
  tbody.innerHTML = "";

  (result.data || []).forEach(row => {
    const tr = document.createElement("tr");
    tr.className = "border-b";

    const values = [
      row.Nama || "",
      row.Tanggal || "",
      row.JamMasuk || "-",
      row.JamPulang || "-",
      row.StatusMasuk || "-"
    ];

    values.forEach(value => {
      const td = document.createElement("td");
      td.className = "p-3";
      td.textContent = value;
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
}

function formGuru() {
  alert("Form tambah guru akan diaktifkan setelah Admin.gs selesai dibuat.");
}

function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}
