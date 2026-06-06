#include <WiFi.h>
#include <WiFiMulti.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <LiquidCrystal_I2C.h> 
#include <Adafruit_PN532.h>
#include <Wire.h>

WiFiMulti wifiMulti;

// --- 1. Konfigurasi WIFI (Simpan 2 SSID) ---
const char* ssid1 = "izn";
const char* pass1 = "628628628";
const char* ssid2 = "kips";
const char* pass2 = "123456789";
const char* ssid3 = "ZANIRSYA";
const char* pass3 = "628628Er";

// --- 2. Konfigurasi Backup UID (Offline Mode) ---
// Ganti dengan UID kartu yang ingin Anda jadikan kunci cadangan
const String backupUid = "0A93C7CD"; 

// Gunakan IP laptop/server Anda yang menjalankan backend .NET
const char* serverUrl = "http://192.168.18.8:5122/api/CheckRfid";

// --- 3. Konfigurasi PIN ---
#define BUZZER 27
#define SOLENOID_PIN 26 
#define PN532_BAUD 115200
#define PN532_IRQ   (4) 
#define PN532_RESET (5)

// Konfigurasi Lokasi Alat
String idLantai = "1";
String idLoker = "LK01";

String rfidTag = "";

Adafruit_PN532 nfc(PN532_IRQ, PN532_RESET);  
LiquidCrystal_I2C lcd(0x27, 16, 2); 

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  SPI.begin(); 
  nfc.begin(); 
  lcd.init();
  lcd.clear();
  lcd.backlight();

  pinMode(BUZZER, OUTPUT);
  pinMode(SOLENOID_PIN, OUTPUT);

  digitalWrite(BUZZER, LOW);
  digitalWrite(SOLENOID_PIN, HIGH);
  
  Serial.println("Locker Dosen - Sistem Keamanan RFID");
  
  // Daftarkan SSID ke WiFiMulti
  wifiMulti.addAP("izn", "628628628");
  wifiMulti.addAP("kips", "123456789");
  wifiMulti.addAP("ZANIRSYA", "628628Er");


  lcd.setCursor(0, 0);
  lcd.print("Mencari WiFi...");
  Serial.print("Menghubungkan ke WiFi...");

  // Tunggu maksimal 10 detik untuk koneksi awal
  int retry = 0;
  while (wifiMulti.run() != WL_CONNECTED && retry < 10) {
    delay(500);
    Serial.print(".");
    retry++;
  }
  
  lcd.clear();
  if (WiFi.status() == WL_CONNECTED) {
    lcd.setCursor(0, 0);
    lcd.print("WiFi Terhubung!");
    lcd.setCursor(0, 1);
    lcd.print(WiFi.SSID());
    Serial.println("\nWiFi Terhubung ke: " + WiFi.SSID());
    Serial.print("Alamat IP: ");
    Serial.println(WiFi.localIP());
  } else {
    lcd.setCursor(0, 0);
    lcd.print("Mode Offline");
    lcd.setCursor(0, 1);
    lcd.print("WiFi Tdk Ada");
    Serial.println("\nGagal terhubung. Berjalan dalam Mode Offline.");
  }
  
  delay(2000);
  lcd.clear();

  uint32_t versiondata = nfc.getFirmwareVersion();
  if (! versiondata) {
    Serial.print("Tidak menemukan pembaca PN532.");
    while (1); 
  }
  
  nfc.SAMConfig();
}

void loop() {
  lcd.setCursor(2, 0);
  lcd.print("Silakan Tap");
  lcd.setCursor(0,1);
  lcd.print("Kartu Flazz Anda");
  
  uint8_t success;
  uint8_t uid[] = { 0, 0, 0, 0, 0, 0, 0 }; 
  uint8_t uidLength; 

  success = nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &uidLength, 1000);            

  if (success) {
    rfidTag = ""; 
    for (uint8_t i = 0; i < uidLength; i++) {
      if(uid[i] < 0x10) rfidTag += "0"; 
      rfidTag += String(uid[i], HEX); 
    }
    rfidTag.toUpperCase();
    
    Serial.println("-------------------------------------");
    Serial.println("✅ Kartu Ditemukan: " + rfidTag);

    // Jalankan validasi
    validateRFID(rfidTag);

    delay(500); 
  }
}

// Fungsi untuk membuka kunci
void openLocker() {
  Serial.println("✅ AKSES DITERIMA!");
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
  lcd.clear();
}

// Fungsi untuk menolak akses
void denyAccess() {
  Serial.println("❌ AKSES DITOLAK!");
  lcd.clear();
  lcd.setCursor(5, 0);
  lcd.print("Access");
  lcd.setCursor(5, 1);
  lcd.print("Denied!");
  
  for(int i=0; i<2; i++) {
    digitalWrite(BUZZER, HIGH);
    delay(250);
    digitalWrite(BUZZER, LOW);
    delay(250);
    lcd.clear();
  }
}

void validateRFID(String tag) {
  // Cek koneksi WiFi terlebih dahulu
  if (wifiMulti.run() == WL_CONNECTED) {
    // --- MODE ONLINE ---
    Serial.println("Mode: Online");
    HTTPClient http;
    String postData = "tag=" + tag + "&lantai=" + idLantai + "&loker=" + idLoker;
    
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/x-www-form-urlencoded");
    
    int httpResponseCode = http.POST(postData);
    
    if (httpResponseCode > 0) { 
      String payload = http.getString();
      Serial.print("Respon Server: ");
      Serial.println(payload);

      if (payload.indexOf("\"status\":\"success\"") != -1) {
        openLocker();
      } else {
        denyAccess();
      }
    } else {
      Serial.print("Error HTTP Request: ");
      Serial.println(httpResponseCode);
      // Jika error server tapi tag adalah backupUid, izinkan masuk sebagai fail-safe
      if (tag.equalsIgnoreCase(backupUid)) {
        Serial.println("Server Error. Menggunakan Backup UID.");
        openLocker();
      } else {
        denyAccess();
      }
    }
    http.end();
  } else {
    // --- MODE OFFLINE ---
    Serial.println("Mode: Offline");
    if (tag.equalsIgnoreCase(backupUid)) {
      Serial.println("✅ Backup UID Terdeteksi.");
      openLocker();
    } else {
      Serial.println("❌ Mode Offline: Kartu Tidak Dikenali.");
      denyAccess();
    }
  }
  delay(1000);
  lcd.clear();
}
