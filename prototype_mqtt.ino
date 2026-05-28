#include <WiFi.h>
#include <WiFiMulti.h>
#include <PubSubClient.h> // Ganti HTTPClient dengan PubSubClient
#include <SPI.h>
#include <LiquidCrystal_I2C.h> 
#include <Adafruit_PN532.h>
#include <Wire.h>

WiFiMulti wifiMulti;
WiFiClient espClient;
PubSubClient client(espClient);

// --- 1. Konfigurasi WIFI ---
const char* ssid1 = "izn";
const char* pass1 = "628628628";
const char* ssid2 = "BackupWiFi";
const char* pass2 = "BackupPass";

// --- 2. Konfigurasi MQTT ---
const char* mqtt_server = "broker.emqx.io"; // Ganti dengan IP/Host Broker MQTT Anda
const int mqtt_port = 1883;
const char* topic_request = "binus/locker/request";
const char* topic_response = "binus/locker/response";

// --- 3. Konfigurasi Backup UID (Offline Mode) ---
const String backupUid = "ABC123DE"; 

// --- 4. Konfigurasi PIN ---
#define BUZZER 27
#define SOLENOID_PIN 26 
#define PN532_BAUD 115200

// Konfigurasi Lokasi Alat
String idLantai = "1";
String idLoker = "Loker-01";

String rfidTag = "";

Adafruit_PN532 nfc(PN532_IRQ, PN532_RESET);  
LiquidCrystal_I2C lcd(0x27, 16, 2); 

void setup_mqtt() {
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
}

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Pesan diterima [");
  Serial.print(topic);
  Serial.print("] ");
  
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);

  // Logika untuk membuka locker berdasarkan respon dari MQTT
  // Contoh format pesan: {"status":"success", "uid":"..."}
  if (message.indexOf("\"status\":\"success\"") != -1) {
    openLocker();
  } else {
    denyAccess();
  }
}

void reconnect() {
  // Loop sampai terhubung kembali
  while (!client.connected()) {
    Serial.print("Mencoba koneksi MQTT...");
    // Attempt to connect
    String clientId = "ESP32Client-";
    clientId += String(random(0xffff), HEX);
    if (client.connect(clientId.c_str())) {
      Serial.println("terhubung");
      // Subscribe ke topik respon
      client.subscribe(topic_response);
    } else {
      Serial.print("gagal, rc=");
      Serial.print(client.state());
      Serial.println(" coba lagi dalam 5 detik");
      delay(5000);
    }
  }
}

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
  
  Serial.println("Locker Dosen - Sistem Keamanan RFID (MQTT)");
  
  wifiMulti.addAP(ssid1, pass1);
  wifiMulti.addAP(ssid2, pass2);

  lcd.setCursor(0, 0);
  lcd.print("Mencari WiFi...");
  
  int retry = 0;
  while (wifiMulti.run() != WL_CONNECTED && retry < 20) {
    delay(500);
    Serial.print(".");
    retry++;
  }
  
  lcd.clear();
  if (WiFi.status() == WL_CONNECTED) {
    lcd.setCursor(0, 0);
    lcd.print("WiFi Terhubung!");
    Serial.println("\nWiFi Terhubung");
    setup_mqtt();
  } else {
    lcd.setCursor(0, 0);
    lcd.print("Mode Offline");
    Serial.println("\nGagal terhubung WiFi.");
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
  if (WiFi.status() == WL_CONNECTED) {
    if (!client.connected()) {
      reconnect();
    }
    client.loop();
  }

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

    validateRFID(rfidTag);

    delay(500); 
  }
}

void openLocker() {
  Serial.println("✅ AKSES DITERIMA!");
  lcd.clear();
  lcd.setCursor(5, 0);
  lcd.print("Access");
  lcd.setCursor(4, 1);
  lcd.print("Granted!");
  
  digitalWrite(BUZZER, HIGH);
  digitalWrite(SOLENOID_PIN, LOW);
  delay(1000);
  digitalWrite(BUZZER, LOW);
  digitalWrite(SOLENOID_PIN, HIGH);
}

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
  }
}

void validateRFID(String tag) {
  if (WiFi.status() == WL_CONNECTED && client.connected()) {
    Serial.println("Mode: Online (MQTT)");
    
    // Kirim data ke MQTT broker
    // Format JSON sederhana
    String payload = "{\"tag\":\"" + tag + "\",\"lantai\":\"" + idLantai + "\",\"loker\":\"" + idLoker + "\"}";
    client.publish(topic_request, payload.c_str());
    
    Serial.println("Mempublikasikan ke " + String(topic_request));
    
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("Menunggu Respon...");
  } else {
    Serial.println("Mode: Offline");
    if (tag.equalsIgnoreCase(backupUid)) {
      Serial.println("✅ Backup UID Terdeteksi.");
      openLocker();
    } else {
      Serial.println("❌ Mode Offline: Kartu Tidak Dikenali.");
      denyAccess();
    }
  }
  // Tidak ada delay panjang di sini agar client.loop() bisa tetap berjalan
}
