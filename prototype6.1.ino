#include <WiFi.h>
#include <WiFiMulti.h>
#include <WiFiClientSecure.h> // Tambahkan ini untuk koneksi SSL
#include <PubSubClient.h>
#include <SPI.h>
#include <LiquidCrystal_I2C.h> 
#include <Adafruit_PN532.h>
#include <Wire.h>
#include <ArduinoJson.h>

WiFiMulti wifiMulti;
WiFiClientSecure espClient; // Gunakan WiFiClientSecure
PubSubClient mqttClient(espClient);

// --- 1. Konfigurasi WIFI ---
const char* ssid1 = "izn";
const char* pass1 = "628628628";
const char* ssid2 = "kips";
const char* pass2 = "123456789";
const char* ssid3 = "ZANIRSYA";
const char* pass3 = "628628Er";
const char* ssid4 = "Binus-Access";
const char* pass4 = "";

// --- 2. Konfigurasi MQTT Broker (Cloud - HiveMQ) ---
const char* mqttServer = "aef1d96ed2344f5f8f5aaa145c792fd2.s1.eu.hivemq.cloud";
const int mqttPort = 8883;
const char* mqttUser = "binussmartlocker";
const char* mqttPass = "Brokerbsl123";

// --- 3. Konfigurasi Topik ---
const char* topicRequest = "loker/request";
String topicResponse = "loker/response/LK01"; 

// --- 4. Konfigurasi Backup UID (Offline Mode) ---
const String backupUid = "0A93C7CD"; 

// --- 5. Konfigurasi PIN ---
#define BUZZER 27
#define SOLENOID_PIN 25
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
  
  Serial.println("Locker Dosen - MQTT System");
  
  wifiMulti.addAP("izn", "628628628");
  wifiMulti.addAP("kips", "123456789");
  wifiMulti.addAP("ZANIRSYA", "628628Er");
  wifiMulti.addAP("Binus-IoT", "alsut#iot2026");
  

  lcd.setCursor(0, 0);
  lcd.print("Mencari WiFi...");
  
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
  
  // MQTT Setup with SSL/TLS
  espClient.setInsecure(); // Mengabaikan verifikasi sertifikat (untuk HiveMQ Cloud)
  mqttClient.setServer(mqttServer, mqttPort);
  mqttClient.setCallback(callback);
  
  delay(2000);
  lcd.clear();

  uint32_t versiondata = nfc.getFirmwareVersion();
  if (! versiondata) {
    Serial.print("PN532 not found.");
    while (1); 
  }
  nfc.SAMConfig();
}

void loop() {
  if (wifiMulti.run() == WL_CONNECTED) {
    if (!mqttClient.connected()) {
      reconnect();
    }
    mqttClient.loop();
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
    Serial.println("✅ Card Detected: " + rfidTag);
    delay(500);

    validateRFID(rfidTag);
    delay(500); 
  }
}

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message arrived [");
  Serial.print(topic);
  Serial.print("] ");
  
  String message;
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);

  StaticJsonDocument<200> doc;
  DeserializationError error = deserializeJson(doc, message);

  if (error) {
    Serial.print("deserializeJson() failed: ");
    Serial.println(error.c_str());
    return;
  }

  const char* status = doc["status"];
  if (String(status) == "success") {
    openLocker();
  } else {
    denyAccess();
  }
}

void reconnect() {
  while (!mqttClient.connected()) {
    Serial.print("Attempting MQTT connection...");
    lcd.setCursor(0,0);
    lcd.print("Connecting to");
    lcd.setCursor(0,1);
    lcd.print("HiveMQ...");
    delay(2000);
    String clientId = "ESP32Client-" + String(random(0xffff), HEX);
    if (mqttClient.connect(clientId.c_str(), mqttUser, mqttPass)) {
      lcd.clear();
      Serial.println("connected");
      lcd.setCursor(0,0);
      lcd.print("Connected to ");
      lcd.setCursor(0,1);
      lcd.print("HiveMQ");
      delay(1000);
      lcd.clear();
      mqttClient.subscribe(topicResponse.c_str());
    } else {
      lcd.clear();
      lcd.setCursor(0,0);
      lcd.print("Connection Failed");
      Serial.print("failed, rc=");
      Serial.print(mqttClient.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
      if (wifiMulti.run() != WL_CONNECTED) break;
      lcd.clear();
    }
  }
}

void openLocker() {
  Serial.println("✅ ACCESS GRANTED!");
  lcd.clear();
  lcd.setCursor(5, 0);
  lcd.print("Access");
  lcd.setCursor(4, 1);
  lcd.print("Granted!");
  
  digitalWrite(BUZZER, HIGH);
  delay(1000);
  digitalWrite(BUZZER, LOW);
  digitalWrite(SOLENOID_PIN, LOW);
  Serial.println("Solenoid Terbuka");
  delay(3000);
  digitalWrite(SOLENOID_PIN, HIGH);
  Serial.println("Solenoid Terkunci");
  delay(500);
}

void denyAccess() {
  Serial.println("❌ ACCESS DENIED!");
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
  delay(500);
}

void validateRFID(String tag) {
  // 1. Cek secara lokal terlebih dahulu (Online maupun Offline)
  if (tag.equalsIgnoreCase(backupUid)) {
    Serial.println("Mode: Backup UID Terdeteksi (Bypass Database)");
    openLocker();
  } 
  // 2. Jika bukan kartu backup, baru cek koneksi internet untuk validasi ke database
  else if (WiFi.status() == WL_CONNECTED && mqttClient.connected()) {
    Serial.println("Mode: Online (MQTT)");
    
    StaticJsonDocument<200> doc;
    doc["tag"] = tag;
    doc["lantai"] = idLantai;
    doc["loker"] = idLoker;
    
    char buffer[256];
    serializeJson(doc, buffer);
    
    mqttClient.publish(topicRequest, buffer);
    Serial.println("Published to " + String(topicRequest));
  } 
  // 3. Jika bukan kartu backup dan kondisi offline
  else {
    Serial.println("Mode: Offline & Kartu Tidak Dikenal");
    denyAccess();
  }
  
  lcd.clear();
}
