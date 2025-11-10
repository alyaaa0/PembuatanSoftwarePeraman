// Saat tombol "Hitung Peramalan" diklik
document.getElementById("hitungBtn").addEventListener("click", function () {
    // Ambil data dari input textarea dan ubah jadi array angka
    let dataInput = document.getElementById("dataInput").value.trim();
    let data = dataInput.split(",").map(Number);

    // Ambil bobot (untuk WMA)
    let weightsInput = document.getElementById("weightsInput").value.trim();
    let weights = weightsInput.split(",").map(Number);

    // Ambil alpha untuk SES
    let alpha = parseFloat(document.getElementById("alphaInput").value);

    // VALIDASI

    // Cek input kosong
    if (!dataInput) {
        alert("⚠️ Data permintaan tidak boleh kosong!");
        return;
    }

    // Cek apakah semua data berupa angka
    if (data.some(isNaN)) {
        alert(
            "⚠️ Data permintaan harus berupa angka, pisahkan dengan koma (misal: 120,130,125,140)"
        );
        return;
    }

    // Minimal 10 data
    if (data.length < 10) {
        alert("⚠️ Minimal masukkan 10 data permintaan (pisahkan dengan koma).");
        return;
    }

    // Validasi bobot kosong atau bukan angka
    if (!weightsInput || weights.some(isNaN)) {
        alert("⚠️ Masukkan bobot WMA dengan benar (misal: 0.5,0.3,0.2)");
        return;
    }

    // Cek jumlah bobot = 1
    let totalWeights = weights.reduce((a, b) => a + b, 0);
    if (Math.abs(totalWeights - 1) > 0.001) {
        alert("⚠️ Jumlah bobot WMA harus = 1 (contoh: 0.5,0.3,0.2)");
        return;
    }

    // Validasi nilai alpha
    if (isNaN(alpha) || alpha <= 0 || alpha >= 1) {
        alert("⚠️ Nilai alpha harus antara 0 dan 1 (contoh: 0.2)");
        return;
    }

    // ===============
    //  Hitung WMA
    // ===============
    let wmaForecasts = [];
    let n = weights.length;

    for (let i = n; i < data.length; i++) {
        let wma = 0;
        for (let j = 0; j < n; j++) {
            wma += data[i - j - 1] * weights[j];
        }
        wmaForecasts.push(wma);
    }

    // Prediksi periode berikutnya (t+1)
    // Akurasi Formula WMA (Weighted Moving Average)
    let nextWMA = 0;
    for (let j = 0; j < n; j++) {
        nextWMA += data[data.length - j - 1] * weights[j];
    }

    // Hitung MAD & MAPE untuk WMA
    let wmaErrors = [];
    let wmaAbsErrors = [];
    for (let i = n; i < data.length; i++) {
        let err = data[i] - wmaForecasts[i - n];
        wmaErrors.push(err);
        wmaAbsErrors.push(Math.abs(err));
    }

    let wmaMAD = (
        wmaAbsErrors.reduce((a, b) => a + b, 0) / wmaAbsErrors.length
    ).toFixed(2);
    let wmaMAPE = (
        wmaAbsErrors.reduce((a, b, i) => a + (b / data[i + n]) * 100, 0) /
        wmaAbsErrors.length
    ).toFixed(2);

    // ===============
    // Hitung SES
    // ===============
    let sesForecasts = [data[0]]; // nilai awal sama dengan data pertama

    for (let i = 1; i < data.length; i++) {
        let forecast = alpha * data[i - 1] + (1 - alpha) * sesForecasts[i - 1];
        sesForecasts.push(forecast);
    }

    // Prediksi periode berikutnya (t+1)
    let nextSES =
        alpha * data[data.length - 1] +
        (1 - alpha) * sesForecasts[sesForecasts.length - 1];

    // Hitung MAD & MAPE untuk SES
    let sesErrors = [];
    let sesAbsErrors = [];
    for (let i = 1; i < data.length; i++) {
        let err = data[i] - sesForecasts[i];
        sesErrors.push(err);
        sesAbsErrors.push(Math.abs(err));
    }

    let sesMAD = (
        sesAbsErrors.reduce((a, b) => a + b, 0) / sesAbsErrors.length
    ).toFixed(2);
    let sesMAPE = (
        sesAbsErrors.reduce((a, b, i) => a + (b / data[i]) * 100, 0) /
        sesAbsErrors.length
    ).toFixed(2);

    // ==============================
    // Tampilkan hasil ke tabel
    // ==============================
    document.getElementById("hasilSection").style.display = "block";

    document.getElementById("wmaForecast").innerText = nextWMA.toFixed(2);
    document.getElementById("wmaMAD").innerText = wmaMAD;
    document.getElementById("wmaMAPE").innerText = wmaMAPE;

    document.getElementById("sesForecast").innerText = nextSES.toFixed(2);
    document.getElementById("sesMAD").innerText = sesMAD;
    document.getElementById("sesMAPE").innerText = sesMAPE;
});
