#include <WiFi.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <LiquidCrystal_I2C.h> 
#include <Adafruit_PN532.h>
#include <Wire.h>

// Konfigurasi WIFI
const char* ssid = "izn";
const char* password = "628628628";

// Gunakan IP laptop/server Anda yang menjalankan backend .NET
// Pastikan ESP32 dan Backend berada di jaringan yang sama.
const char* serverUrl = "http://10.253.45.3:5122/api/CheckRfid";

// --- 3. Konfigurasi PIN RC522 (Ganti sesuai wiring) ---
#define BUZZER 27
#define SOLENOID_PIN 26 
#define PN532_BAUD 115200

String rfidTag = "";

Adafruit_PN532 nfc(PN532_IRQ, PN532_RESET);  
LiquidCrystal_I2C lcd(0x27, 16, 2); // Membuat instance LCD

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  SPI.begin(); // Inisialisasi SPI bus
  nfc.begin(); // Inisialisasi PN532
  lcd.init();
  lcd.clear();
  lcd.backlight();

  pinMode(BUZZER, OUTPUT);
  pinMode(SOLENOID_PIN, OUTPUT);

  digitalWrite(BUZZER, LOW);
  digitalWrite(SOLENOID_PIN, HIGH);
  Serial.println("Locker Dosen - Sistem Keamanan RFID");
  Serial.println("---");
  
  // Koneksi ke WiFi
  WiFi.begin(ssid, password);
  lcd.setCursor(0, 0);
  lcd.print("Menghubungkan");
  lcd.setCursor(0, 1);
  lcd.print("ke WiFi...");
  Serial.print("Menghubungkan ke WiFi...");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
    lcd.print(".");
  }
  
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("WiFi Terhubung!");
  delay(500);
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Alamat IP: ");
  lcd.setCursor(0, 1);
  lcd.print(WiFi.localIP());
  delay(500);
  lcd.clear();

  Serial.println("\nWiFi Terhubung!");
  Serial.print("Alamat IP: ");
  Serial.println(WiFi.localIP());

  uint32_t versiondata = nfc.getFirmwareVersion();
  if (! versiondata) {
    Serial.print("Tidak menemukan pembaca PN532. Pastikan wiring sudah benar! ");
    Serial.println("Pastikan modul diatur ke mode I2C.");
    while (1); // Hentikan jika gagal
  }
  
  // Menampilkan versi firmware yang terdeteksi
  Serial.print("Pembaca PN532 ditemukan. Chip: 0x"); 
  Serial.print((versiondata >> 24) & 0xFF, HEX);
  Serial.print(", Versi Firmware: "); 
  Serial.print((versiondata >> 16) & 0xFF, DEC);
  Serial.print('.'); 
  Serial.println((versiondata >> 8) & 0xFF, DEC);
  
  // Mengatur LED agar menyala saat kartu terdeteksi (opsional)
  nfc.SAMConfig();
}

void loop() {
  lcd.setCursor(2, 0);
  lcd.print("Silakan Tap");
  lcd.setCursor(0,1);
  lcd.print("Kartu Flazz Anda");
  
  uint8_t success;
  uint8_t uid[] = { 0, 0, 0, 0, 0, 0, 0 };  // Buffer untuk menyimpan UID
  uint8_t uidLength;                       // Panjang UID (biasanya 4 atau 7 byte)

  // Mencoba membaca UID dari kartu
  success = nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, // Tipe kartu
                                    uid,                    // Buffer UID
                                    &uidLength,             // Variabel panjang UID
                                    1000);            

  if (success) {
    // 1. Reset rfidTag
    rfidTag = ""; 
    
    // 2. Isi rfidTag dengan nilai UID yang baru dibaca
    for (uint8_t i = 0; i < uidLength; i++) {
      // Mengubah byte ke format Hex (dua digit) dan menambahkannya ke String
      if(uid[i] < 0x10) {
        rfidTag += "0"; 
      }
      rfidTag += String(uid[i], HEX); 
    }
    
    rfidTag.toUpperCase();
    // 3. Menampilkan hasil ke Serial Monitor
    Serial.println("-------------------------------------");
    Serial.println("✅ Kartu Ditemukan!");
    Serial.print("UID tersimpan di 'rfidTag': ");
    // Menampilkan nilai dari variabel String rfidTag
    Serial.println(rfidTag); 
    Serial.println("-------------------------------------");

    // Validasi PHP
    validateRFID(rfidTag);

    // Contoh Penggunaan:
    // Anda bisa membandingkan rfidTag dengan nilai yang tersimpan di database
    // if (rfidTag.equalsIgnoreCase("4a8c3e2d")) {
    //   // Lakukan Aksi Tertentu
    // }

    // Tunggu sebentar sebelum mengizinkan pembacaan kartu berikutnya
    delay(500); 
  }
}

// Fungsi untuk mengirim UID ke server
void validateRFID(String tag) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    // Data yang akan dikirim (POST Request)
    // Sesuaikan lantai dan loker dengan lokasi alat ini berada
    String postData = "tag=" + tag + "&lantai=1&loker=Loker-01";
    Serial.println(postData);
    
    http.begin(serverUrl);
    // Tentukan Content Type sebagai application/x-www-form-urlencoded
    http.addHeader("Content-Type", "application/x-www-form-urlencoded");
    
    Serial.print("Mengirim data ke server: ");
    Serial.println(serverUrl);
    
    // Kirim POST Request
    int httpResponseCode = http.POST(postData);
    
    if (httpResponseCode > 0) { 
      // HTTP Response Code berhasil (e.g., 200)
      String payload = http.getString();
      Serial.print("Kode Respon HTTP: ");
      Serial.println(httpResponseCode);
      Serial.print("Payload (JSON) Server: ");
      Serial.println(payload);

      // --- Logika Validasi Berdasarkan Respon Server ---
      
      // Di sini Anda perlu parsing JSON, tapi untuk sederhana, kita cek stringnya saja
      // Jika server merespon dengan status "success"
      if (payload.indexOf("\"status\":\"success\"") != -1) {
        Serial.println("✅ VALIDASI BERHASIL! Akses Dosen Diterima.");
        lcd.clear();
        lcd.setCursor(5, 0);
        lcd.print("Access");
        lcd.setCursor(4, 1);
        lcd.print("Granted!");
        digitalWrite(BUZZER, HIGH);
        Serial.println("Solenoid Terbuka");
        digitalWrite(SOLENOID_PIN, LOW);
        delay(1000);
        digitalWrite(BUZZER, LOW);
        digitalWrite(SOLENOID_PIN, HIGH);
        Serial.println("Solenoid Terkunci");
        delay(500);
        // TODO: Tambahkan kode untuk membuka kunci/relay locker
      } else if (payload.indexOf("\"status\":\"denied\"") != -1) {
        Serial.println("❌ VALIDASI DITOLAK! Kartu Bukan Dosen.");
        lcd.clear();
        lcd.setCursor(5, 0);
        lcd.print("Access");
        lcd.setCursor(5, 1);
        lcd.print("Denied!");
        digitalWrite(BUZZER, HIGH);
        delay(250);
        digitalWrite(BUZZER, LOW);
        delay(250);
        digitalWrite(BUZZER, HIGH);
        delay(250);
        digitalWrite(BUZZER, LOW);
        delay(500);
        // TODO: Tambahkan kode untuk indikasi akses ditolak (misalnya, LED Merah)
      } else {
        Serial.println("⚠️ Respon Server Tidak Dikenali.");
      }

    } else {
      // Error pada HTTP Request
      Serial.print("Error saat mengirim HTTP Request. Kode: ");
      Serial.println(httpResponseCode);
    }
    
    http.end(); // Akhiri koneksi HTTP
    
  } else {
    Serial.println("❌ WiFi Terputus. Tidak dapat terhubung ke database.");
  }
  lcd.clear();
}