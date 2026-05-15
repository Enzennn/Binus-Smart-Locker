<?php
header('Content-Type: application/json'); // Mengirim respons dalam format JSON

// --- 1. Konfigurasi Database ---
$servername = "localhost"; // Ganti jika database ada di server lain
$username = "root";        // Ganti dengan username MySQL Anda
$password = "";            // Ganti dengan password MySQL Anda
$dbname = "rfid_data";     // Ganti dengan nama database Anda

// --- 2. Cek apakah request mengandung RFID tag ---
if (isset($_POST['tag'])) {
    $received_rfid = $_POST['tag'];

    // Membuat koneksi ke database
    $conn = new mysqli($servername, $username, $password, $dbname);

    // Cek koneksi
    if ($conn->connect_error) {
        // Kirim respons error jika koneksi gagal
        echo json_encode(["status" => "error", "message" => "Connection failed: " . $conn->connect_error]);
        exit();
    }

    // Menggunakan Prepared Statement untuk menghindari SQL Injection
    $sql = "SELECT nama FROM dosen WHERE tag LIKE ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $received_rfid); // "s" menunjukkan tipe data string
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        // Dosen ditemukan (Akses Diterima)
        $row = $result->fetch_assoc();
        echo json_encode([
            "status" => "success",
            "message" => "Akses Diterima",
            "nama_dosen" => $row['nama']
        ]);
    } else {
        // Dosen tidak ditemukan (Akses Ditolak)
        echo json_encode([
            "status" => "denied",
            "message" => "Akses Ditolak. Kartu bukan milik dosen terdaftar."
        ]);
    }

    $stmt->close();
    $conn->close();

} else {
    // Jika tidak ada data yang dikirimkan
    echo json_encode(["status" => "error", "message" => "No RFID tag received."]);
}

?>