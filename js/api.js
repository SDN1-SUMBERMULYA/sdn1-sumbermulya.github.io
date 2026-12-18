
const API_URL = "https://absensi-guru-api.sd1-sumbermulya.workers.dev";

async function apiRequest(action, data = {}) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        action,
        ...data
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Permintaan gagal.");
    }

    return result;

  } catch (error) {
    console.error("API Error:", error);

    return {
      success: false,
      message: error.message || "Tidak dapat menghubungi server."
    };
  }
}
