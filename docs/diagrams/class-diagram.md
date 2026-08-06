# Class Diagram - BINUS Smart Locker Backend

Dokumen ini memuat dua versi diagram:
- PlantUML untuk dokumentasi class diagram yang detail
- Mermaid untuk preview cepat di Markdown viewer

## 1. PlantUML

```plantuml
@startuml BINUS_Smart_Locker_Class_Diagram
skinparam classAttributeIconSize 0
left to right direction

package "Models" {
    class Dosen {
        + int id
        + string nama
        + string kodeDosen
        + string? uid
        + DateTime createdAt
    }

    class Loker {
        + int id
        + int lantai
        + string loker
        + string status
        + DateTime createdAt
    }

    class LogAkses {
        + int Id
        + int? DosenId
        + int? LokerId
        + string Status
        + DateTime AccessAt
        + Dosen? Dosen
        + Loker? Loker
    }

    class LogAksesDto {
        + int Id
        + string Lantai
        + string Loker
        + string? KodeDosen
        + string? NamaDosen
        + string? Uid
        + string Status
        + DateTime AccessAt
        + {static} LogAksesDto FromEntity(LogAkses)
    }
}

package "API Contracts" {
    class RfidRequest {
        + string? tag
        + string? lantai
        + string? loker
    }
}

package "Data" {
    class AppDbContext {
        + DbSet<Dosen> Dosens
        + DbSet<LogAkses> LogAkses
        + DbSet<Loker> Lokers
        + AppDbContext(DbContextOptions)
    }
}

package "Controllers" {
    class DosensController
    class LokersController
    class LogAksesController
    class CheckRfidController
}

package "Services" {
    class MqttBackgroundService {
        - IConfiguration _configuration
        - IServiceProvider _serviceProvider
        - IHubContext<LogHub> _hubContext
        - ILogger<MqttBackgroundService> _logger
        - IManagedMqttClient? _mqttClient
        + ExecuteAsync(CancellationToken)
        - HandleLokerRequest(string)
    }
}

package "Hubs" {
    class LogHub
}

LogAkses "0..*" --> "0..1" Dosen : DosenId
LogAkses "0..*" --> "0..1" Loker : LokerId
LogAksesDto ..> LogAkses : maps from

AppDbContext o-- Dosen
AppDbContext o-- Loker
AppDbContext o-- LogAkses

DosensController --> AppDbContext
LokersController --> AppDbContext
LogAksesController --> AppDbContext
CheckRfidController --> AppDbContext
CheckRfidController --> LogHub
MqttBackgroundService --> AppDbContext
MqttBackgroundService --> LogHub

LogAksesController ..> LogAksesDto
CheckRfidController ..> RfidRequest
CheckRfidController ..> LogAksesDto
MqttBackgroundService ..> LogAksesDto
@enduml
```

## 2. Mermaid

```mermaid
classDiagram
    class Dosen {
        +int id
        +string nama
        +string kodeDosen
        +string? uid
        +DateTime createdAt
    }

    class Loker {
        +int id
        +int lantai
        +string loker
        +string status
        +DateTime createdAt
    }

    class LogAkses {
        +int Id
        +int? DosenId
        +int? LokerId
        +string Status
        +DateTime AccessAt
        +Dosen? Dosen
        +Loker? Loker
    }

    class LogAksesDto {
        +int Id
        +string Lantai
        +string Loker
        +string? KodeDosen
        +string? NamaDosen
        +string? Uid
        +string Status
        +DateTime AccessAt
        +FromEntity(LogAkses) LogAksesDto
    }

    class RfidRequest {
        +string? tag
        +string? lantai
        +string? loker
    }

    class AppDbContext {
        +DbSet~Dosen~ Dosens
        +DbSet~LogAkses~ LogAkses
        +DbSet~Loker~ Lokers
        +AppDbContext(DbContextOptions)
    }

    class DosensController
    class LokersController
    class LogAksesController
    class CheckRfidController
    class MqttBackgroundService
    class LogHub

    LogAkses "0..*" --> "0..1" Dosen : DosenId
    LogAkses "0..*" --> "0..1" Loker : LokerId
    LogAksesDto ..> LogAkses : maps from

    AppDbContext o-- Dosen
    AppDbContext o-- Loker
    AppDbContext o-- LogAkses

    DosensController --> AppDbContext
    LokersController --> AppDbContext
    LogAksesController --> AppDbContext
    CheckRfidController --> AppDbContext
    CheckRfidController --> LogHub
    MqttBackgroundService --> AppDbContext
    MqttBackgroundService --> LogHub

    LogAksesController ..> LogAksesDto
    CheckRfidController ..> RfidRequest
    CheckRfidController ..> LogAksesDto
    MqttBackgroundService ..> LogAksesDto
```

## 3. Ringkasan Konsep Backend

### Entitas domain
- **Dosen**: data pemilik akses kartu RFID
- **Loker**: data loker fisik per lantai
- **LogAkses**: audit trail setiap percobaan akses

### DTO / contract
- **LogAksesDto**: format data log untuk frontend
- **RfidRequest**: payload request dari HTTP/MQTT

### Lapisan data
- **AppDbContext**: pusat akses Entity Framework ke `Dosens`, `Lokers`, dan `LogAkses`

### Lapisan API
- **DosensController**: CRUD dosen
- **LokersController**: CRUD loker
- **LogAksesController**: baca log dan export CSV
- **CheckRfidController**: validasi RFID via HTTP

### Lapisan service
- **MqttBackgroundService**: proses request MQTT, simpan log, kirim response, dan push update real-time

### Real-time
- **LogHub**: SignalR hub untuk notifikasi update log ke frontend

## 4. Relasi Utama
1. `LogAkses` berelasi many-to-one ke `Dosen` dan `Loker`.
2. Semua controller bergantung ke `AppDbContext`.
3. `CheckRfidController` dan `MqttBackgroundService` sama-sama mengirim update ke `LogHub`.
4. `MqttBackgroundService` memakai `IServiceProvider` untuk mengambil scoped `AppDbContext`.

## 5. Cara Melihat Secara Visual
- PlantUML: buka di renderer PlantUML atau plugin editor
- Mermaid: buka di Markdown preview yang mendukung Mermaid, atau di https://mermaid.live/
