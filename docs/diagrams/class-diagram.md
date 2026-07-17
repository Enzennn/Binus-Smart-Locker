# Class Diagram - BINUS Smart Locker Backend

## PlantUML Code

```plantuml
@startuml BINUS_Smart_Locker_Class_Diagram

' Models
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

    class RfidRequest {
        + string? tag
        + string? lantai
        + string? loker
    }
}

' Data Layer
package "Data" {
    class AppDbContext {
        + DbSet<Dosen> Dosens
        + DbSet<LogAkses> LogAkses
        + DbSet<Loker> Lokers
        + AppDbContext(DbContextOptions)
    }
}

' Controllers
package "Controllers" {
    class DosensController {
        - AppDbContext _context
        + DosensController(AppDbContext)
        + Task<ActionResult<IEnumerable<Dosen>>> GetDosens()
        + Task<ActionResult<Dosen>> PostDosen(Dosen)
        + Task<IActionResult> PutDosen(int, Dosen)
        + Task<IActionResult> DeleteDosen(int)
        - bool DosenExists(int)
    }

    class LokersController {
        - AppDbContext _context
        + LokersController(AppDbContext)
        + Task<ActionResult<IEnumerable<Loker>>> GetLokers()
        + Task<ActionResult<Loker>> PostLoker(Loker)
        + Task<IActionResult> UpdateLoker(int, Loker)
        + Task<IActionResult> DeleteLoker(int)
    }

    class LogAksesController {
        - AppDbContext _context
        + LogAksesController(AppDbContext)
        + Task<ActionResult<IEnumerable<LogAksesDto>>> GetLogs()
        + Task<IActionResult> ExportCsv(string?, string?, DateTime?, DateTime?, string?)
    }

    class CheckRfidController {
        - AppDbContext _context
        - IHubContext<LogHub> _hubContext
        - ILogger<CheckRfidController> _logger
        + CheckRfidController(AppDbContext, IHubContext, ILogger)
        + Task<IActionResult> CheckRfid(RfidRequest)
    }
}

' Services
package "Services" {
    class MqttBackgroundService {
        - IConfiguration _configuration
        - IServiceProvider _serviceProvider
        - IHubContext<LogHub> _hubContext
        - ILogger<MqttBackgroundService> _logger
        - IManagedMqttClient? _mqttClient
        + MqttBackgroundService(IConfiguration, IServiceProvider, IHubContext, ILogger)
        # Task ExecuteAsync(CancellationToken)
        - Task HandleLokerRequest(string)
    }
}

' Hubs
package "Hubs" {
    class LogHub {
    }
}

' Relationships - Models
LogAkses "0..*" --> "0..1" Dosen : DosenId
LogAkses "0..*" --> "0..1" Loker : LokerId
LogAksesDto ..> LogAkses : <<converts>>

' Relationships - Data
AppDbContext "1" *-- "many" Dosen
AppDbContext "1" *-- "many" Loker
AppDbContext "1" *-- "many" LogAkses

' Relationships - Controllers
DosensController --> AppDbContext : uses
LokersController --> AppDbContext : uses
LogAksesController --> AppDbContext : uses
CheckRfidController --> AppDbContext : uses
CheckRfidController --> LogHub : uses via IHubContext
CheckRfidController ..> RfidRequest : receives
CheckRfidController ..> LogAksesDto : returns

' Relationships - Services
MqttBackgroundService --> AppDbContext : uses via IServiceProvider
MqttBackgroundService --> LogHub : uses via IHubContext
MqttBackgroundService ..> RfidRequest : processes (JSON)
MqttBackgroundService ..> LogAksesDto : creates

' Return Types
LogAksesController ..> LogAksesDto : returns
DosensController ..> Dosen : CRUD
LokersController ..> Loker : CRUD

@enduml
```

## Deskripsi Class Diagram

### Package Models
Berisi entitas domain dan DTO:
- **Dosen**: Menyimpan data dosen (nama, kode, UID kartu)
- **Loker**: Menyimpan data loker (lantai, nomor, status)
- **LogAkses**: Mencatat riwayat akses dengan relasi ke Dosen dan Loker
- **LogAksesDto**: DTO untuk transfer data log ke frontend
- **RfidRequest**: DTO untuk menerima request dari ESP32/MQTT

### Package Data
- **AppDbContext**: DbContext Entity Framework yang mengelola koneksi PostgreSQL dan DbSet untuk semua entitas

### Package Controllers
REST API Controllers:
- **DosensController**: CRUD operations untuk data dosen
- **LokersController**: CRUD operations untuk data loker
- **LogAksesController**: Read logs dan export CSV
- **CheckRfidController**: Endpoint HTTP untuk validasi RFID

### Package Services
- **MqttBackgroundService**: Background service yang subscribe ke MQTT broker HiveMQ, memproses request dari ESP32, dan mengirim response

### Package Hubs
- **LogHub**: SignalR Hub untuk real-time push notifications ke dashboard frontend

### Relasi Utama
1. LogAkses berelasiMany-to-One dengan Dosen dan Loker (foreign key nullable)
2. Semua Controller bergantung pada AppDbContext untuk akses database
3. CheckRfidController dan MqttBackgroundService menggunakan LogHub untuk push real-time
4. MqttBackgroundService menggunakan IServiceProvider untuk scoped DbContext injection
