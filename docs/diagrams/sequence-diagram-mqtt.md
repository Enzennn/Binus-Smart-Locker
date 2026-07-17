# Sequence Diagram - MQTT Flow (ESP32 → Backend → ESP32)

## PlantUML Code

```plantuml
@startuml BINUS_Smart_Locker_Sequence_MQTT

actor "ESP32\nDevice" as ESP32
participant "HiveMQ\nBroker" as MQTT
participant "MqttBackground\nService" as MqttService
participant "AppDbContext" as DbContext
database "PostgreSQL" as DB
participant "LogHub\n(SignalR)" as SignalR
participant "React\nDashboard" as Frontend

title MQTT Flow: ESP32 Tap Kartu → Validasi → Response

== Initialization ==
MqttService -> MQTT : Connect (TLS 8883)
activate MqttService
MqttService -> MQTT : Subscribe("loker/request")
Frontend -> SignalR : Connect WebSocket
activate Frontend

== RFID Card Tapped ==
ESP32 -> ESP32 : Read UID via PN532
ESP32 -> MQTT : Publish "loker/request"\n{tag, lantai, loker}
activate ESP32

MQTT -> MqttService : ReceiveMessage\n{tag, lantai, loker}
activate MqttService

== Validation Process ==
MqttService -> MqttService : Parse JSON payload
MqttService -> DbContext : CreateScope()
activate DbContext

MqttService -> DbContext : Lokers.FirstOrDefaultAsync\n(lantai, loker)
DbContext -> DB : SELECT * FROM Lokers\nWHERE lantai=? AND loker=?
DB --> DbContext : Loker | null
DbContext --> MqttService : matchedLoker

MqttService -> DbContext : Dosens.FirstOrDefaultAsync\n(uid=tag)
DbContext -> DB : SELECT * FROM Dosens\nWHERE uid=?
DB --> DbContext : Dosen | null
DbContext --> MqttService : dosen

== Decision Logic ==
alt Dosen == null
    MqttService -> MqttService : status = "denied"\nmessage = "Kartu tidak terdaftar"
else Loker == null
    MqttService -> MqttService : status = "denied"\nmessage = "Loker tidak terdaftar"
else Loker.status == "maintenance"
    MqttService -> MqttService : status = "denied"\nmessage = "Loker dalam perbaikan"
else Valid Access
    MqttService -> MqttService : status = "success"\nmessage = "Akses Diterima"
end

== Save Log to Database ==
MqttService -> DbContext : LogAkses.Add(new LogAkses)
MqttService -> DbContext : SaveChangesAsync()
DbContext -> DB : INSERT INTO LogAkses\n(DosenId, LokerId, Status, AccessAt)
DB --> DbContext : Success
DbContext --> MqttService : Log saved

== Real-time Update to Dashboard ==
MqttService -> MqttService : LogAksesDto.FromEntity(log)
MqttService -> SignalR : Clients.All.SendAsync\n("ReceiveLogUpdate", dto)
SignalR -> Frontend : Push LogAksesDto
Frontend -> Frontend : Update logList state
deactivate DbContext

== Send Response to ESP32 ==
MqttService -> MQTT : Publish "loker/response/{loker}"\n{status, message}
MQTT -> ESP32 : Receive response\n{status, message}

alt status == "success"
    ESP32 -> ESP32 : openLocker()\n- Buzzer beep 1x\n- Solenoid unlock 3s
    ESP32 -> ESP32 : LCD: "Access Granted"
else status == "denied"
    ESP32 -> ESP32 : denyAccess()\n- Buzzer beep 2x\n- Solenoid locked
    ESP32 -> ESP32 : LCD: "Access Denied"
end

deactivate ESP32
deactivate MqttService
deactivate Frontend

@enduml
```

## Deskripsi Sequence Diagram (MQTT Flow)

### Fase 1: Initialization
1. **MqttBackgroundService** terhubung ke HiveMQ Cloud broker (TLS port 8883)
2. Subscribe ke topic `loker/request`
3. Frontend React terhubung ke SignalR Hub via WebSocket

### Fase 2: RFID Card Tapped
1. **ESP32** membaca UID kartu melalui modul PN532
2. ESP32 publish JSON payload `{tag, lantai, loker}` ke topic `loker/request`
3. MQTT broker meneruskan message ke **MqttBackgroundService**

### Fase 3: Validation Process
1. **MqttBackgroundService** parse JSON payload
2. Query database untuk mencari **Loker** berdasarkan `lantai` dan `loker`
3. Query database untuk mencari **Dosen** berdasarkan `uid` (tag)

### Fase 4: Decision Logic
- **Denied** jika:
  - Dosen tidak ditemukan (kartu tidak terdaftar)
  - Loker tidak ditemukan
  - Loker dalam status "maintenance"
- **Success** jika semua validasi terpenuhi

### Fase 5: Save Log to Database
1. Buat entitas **LogAkses** baru dengan status (granted/denied)
2. Simpan ke database PostgreSQL

### Fase 6: Real-time Update to Dashboard
1. Convert **LogAkses** entity menjadi **LogAksesDto**
2. Kirim via **SignalR** ke semua client yang terkoneksi
3. Frontend React update state `logList` secara real-time

### Fase 7: Send Response to ESP32
1. Publish response ke topic `loker/response/{loker}` dengan payload `{status, message}`
2. ESP32 menerima response
3. ESP32 eksekusi:
   - **Success**: Buzzer 1x, buka solenoid 3 detik, LCD "Access Granted"
   - **Denied**: Buzzer 2x, solenoid tetap terkunci, LCD "Access Denied"

### Komponen yang Terlibat
- **MqttBackgroundService**: Core business logic untuk validasi RFID
- **AppDbContext**: Data access layer ke PostgreSQL
- **LogHub (SignalR)**: Real-time communication ke dashboard
- **HiveMQ Broker**: MQTT message broker (cloud)
- **ESP32**: IoT device dengan PN532 NFC reader
