// GANTI DENGAN URL MODEL ANDA DARI TEACHABLE MACHINE!
const URL = "https://teachablemachine.withgoogle.com/models/toYR-NbFI/"; // PASTE URL MODEL ANDA DI SINI!

let model, webcam, maxPredictions;

// Ambil elemen dari HTML
const heroSection = document.querySelector('.hero');
const appContainer = document.querySelector('.app-container');
const startWebcamButton = document.getElementById('start-webcam-button');
const uploadImageInput = document.getElementById('upload-image-input');
const webcamContainer = document.getElementById('webcam-container');
const uploadedImage = document.getElementById('uploaded-image');
const labelContainer = document.getElementById('label-container');
const statusMessage = document.getElementById('status-message');

// Tambahkan event listener ke tombol dan input file
startWebcamButton.addEventListener('click', initWebcam);
uploadImageInput.addEventListener('change', handleImageUpload);

// --- Fungsi Inisialisasi Model ---
async function loadModel() {
    // Tidak perlu menampilkan status di sini, karena masih di halaman awal
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();
    console.log("Model AI berhasil dimuat!"); // Pesan untuk developer
}

// Muat model saat halaman pertama kali dibuka
loadModel();

function showAppInterface() {
    heroSection.style.display = 'none';
    appContainer.style.display = 'flex';
}

// --- Fungsi untuk Webcam ---
async function initWebcam() {
    if (!model) { alert("Model AI belum siap. Tunggu beberapa saat dan coba lagi."); return; }
    
    showAppInterface(); // Tampilkan antarmuka AI
    webcamContainer.style.display = 'block';

    const flip = true;
    webcam = new tmImage.Webcam(400, 400, flip);
    await webcam.setup();
    await webcam.play();
    window.requestAnimationFrame(loop);

    webcamContainer.appendChild(webcam.canvas);
    statusMessage.textContent = "Webcam aktif, mulai identifikasi...";
}

async function loop() {
    webcam.update();
    await predict(webcam.canvas);
    window.requestAnimationFrame(loop);
}

// --- Fungsi untuk Upload Gambar ---
async function handleImageUpload(event) {
    if (!model) { alert("Model AI belum siap. Tunggu beberapa saat dan coba lagi."); return; }

    const file = event.target.files[0];
    if (!file) return;

    showAppInterface(); // Tampilkan antarmuka AI
    statusMessage.textContent = "Menganalisis gambar...";
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        uploadedImage.src = e.target.result;
        uploadedImage.style.display = 'block';

        await new Promise(resolve => uploadedImage.onload = resolve);
        
        await predict(uploadedImage);
        statusMessage.textContent = "Identifikasi selesai.";
    };
    reader.readAsDataURL(file);
}

// --- Fungsi Prediksi Utama ---
async function predict(imageElement) {
    if (!model || !imageElement) return;

    const prediction = await model.predict(imageElement);
    let highestProbability = 0;
    let bestPrediction = "Tidak Dikenali";

    for (let i = 0; i < maxPredictions; i++) {
        if (prediction[i].probability > highestProbability) {
            highestProbability = prediction[i].probability;
            bestPrediction = prediction[i].className;
        }
    }
    
    if (highestProbability > 0.6) {
        labelContainer.innerHTML = `${bestPrediction} (${(highestProbability * 100).toFixed(0)}%)`;
    } else {
        labelContainer.innerHTML = "Tidak Dikenali / Kurang Jelas";
    }
}