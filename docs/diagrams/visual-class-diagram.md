# BINUS Smart Locker - Visual Class Diagram (Mermaid.js)

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    DOSEN ||--o{ LOG_AKSES : "memiliki akses"
    LOKER ||--o{ LOG_AKSES : "menerima akses"
    
    DOSEN {
        int id PK
        string nama
        string kodeDosen
        string uid
        datetime createdAt
    }
    
    LOKER {
        int id PK
        int lantai
        string loker
        string status
        datetime createdAt
    }
    
    LOG_AKSES {
        int id PK
        int dosenId FK "nullable"
        int lokerId FK "nullable"
        string status "granted/denied"
        datetime accessAt
    }
    
    LOG_AKSES_DTO {
        int id
        string lantai
        string loker
        string kodeDosen
        string namaDosen
        string uid
        string status
        datetime accessAt
    }
```

## 2. Class Diagram (UML Style)

```mermaid
classDiagram
    class Program {
        +Main()
        -ConfigureServices()
        -ConfigurePipeline()
    }
    
    class AppDbContext {
        +DbSet~Dosen~ Dosens
        +DbSet~Loker~ Lokers
        +DbSet~LogAkses~ LogAkses
        +OnModelCreating()
    }
    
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
    
    class CheckRfidController {
        -AppDbContext _context
        -IHubContext _hubContext
        -ILogger _logger
        +CheckRfid(RfidRequest) IActionResult
    }
    
    class DosensController {
        -AppDbContext _context
        +GetDosens() IEnumerable~Dosen~
        +PostDosen(Dosen) IActionResult
        +PutDosen(int, Dosen) IActionResult
        +DeleteDosen(int) IActionResult
    }
    
    class LokersController {
        -AppDbContext _context
        +GetLokers() IEnumerable~Loker~
        +PostLoker(Loker) IActionResult
        +UpdateLoker(int, Loker) IActionResult
        +DeleteLoker(int) IActionResult
    }
    
    class LogAksesController {
        -AppDbContext _context
        +GetLogs() IEnumerable~LogAksesDto~
        +ExportCsv() FileResult
    }
    
    class MqttBackgroundService {
        -IConfiguration _configuration
        -IServiceProvider _serviceProvider
        -IHubContext _hubContext
        -ILogger _logger
        -IManagedMqttClient _mqttClient
        +ExecuteAsync(CancellationToken) Task
        -HandleLokerRequest(string) Task
    }
    
    class LogHub {
        +Hub()
    }
    
    AppDbContext "1" *-- "many" Dosen : contains
    AppDbContext "1" *-- "many" Loker : contains
    AppDbContext "1" *-- "many" LogAkses : contains
    
    LogAkses "0..*" --> "0..1" Dosen : DosenId
    LogAkses "0..*" --> "0..1" Loker : LokerId
    
    CheckRfidController --> AppDbContext : uses
    CheckRfidController --> LogHub : uses
    
    DosensController --> AppDbContext : uses
    LokersController --> AppDbContext : uses
    LogAksesController --> AppDbContext : uses
    
    MqttBackgroundService --> AppDbContext : uses
    MqttBackgroundService --> LogHub : uses
    
    LogAksesController ..> LogAksesDto : returns
    MqttBackgroundService ..> LogAksesDto : creates
    CheckRfidController ..> RfidRequest : receives
    CheckRfidController ..> LogAksesDto : returns
```

## 3. Package Diagram

```mermaid
graph TB
    subgraph "Backend Architecture"
        subgraph "Domain Layer"
            Models[Dosen, Loker, LogAkses]
            DTOs[LogAksesDto, RfidRequest]
        end
        
        subgraph "Data Layer"
            DBContext[AppDbContext]
            Migrations[EF Core Migrations]
        end
        
        subgraph "API Layer"
            Controllers[4 REST Controllers]
            Hubs[SignalR LogHub]
        end
        
        subgraph "Service Layer"
            Services[MqttBackgroundService]
            Configuration[App Settings]
        end
        
        subgraph "Infrastructure"
            PostgreSQL[(PostgreSQL)]
            MQTT[HiveMQ Cloud]
            SignalR[SignalR Server]
        end
    end
    
    Models --> DBContext
    DTOs --> Controllers
    DBContext --> PostgreSQL
    Controllers --> DBContext
    Services --> MQTT
    Services --> SignalR
    Services --> DBContext
    Hubs --> SignalR
```

## 4. Cara Melihat Diagram Secara Visual

### **Option 1: Mermaid.js Live Editor**
1. Buka https://mermaid.live/
2. Copy salah satu diagram di atas
3. Paste ke editor
4. Diagram akan otomatis dirender

### **Option 2: VS Code dengan Extension**
1. Install "Mermaid Markdown Preview" di VS Code
2. Buka file markdown dengan diagram
3. Klik "Open Preview" untuk melihat diagram

### **Option 3: GitHub/GitLab**
- Diagram akan otomatis dirender di repository
- Bisa dilihat langsung di file `.md`

### **Option 4: Convert ke PNG/SVG**
1. Buka https://mermaid.ink/
2. Paste kode diagram
3. Hasilkan link gambar
4. Download sebagai PNG/SVG

## 5. Key Relationships yang Ditampilkan

### **1. Entity Relationships**
- **Dosen → LogAkses** (one-to-many, optional)
- **Loker → LogAkses** (one-to-many, optional)
- **LogAkses** sebagai join table dengan status

### **2. Dependency Relationships**
- **Controllers → AppDbContext** (data access)
- **Services → Infrastructure** (MQTT, SignalR)
- **DTOs → Entities** (data transformation)

### **3. Pattern Implementations**
- **Repository Pattern**: via AppDbContext
- **DTO Pattern**: LogAksesDto untuk frontend
- **Service Layer**: MqttBackgroundService untuk async processing
- **Real-time Pattern**: SignalR Hub untuk push notifications

## 6. Component Mapping ke Sequence Diagram

| Class | Sequence Diagram | Role |
|-------|-----------------|------|
| MqttBackgroundService | MQTT Flow | Async message processor |
| CheckRfidController | HTTP Flow | Synchronous RFID validation |
| LogAksesDto | Both | Data transfer object |
| AppDbContext | Both | Database access layer |
| LogHub | MQTT Flow | Real-time push channel |

Semua diagram di atas bisa langsung di-copy ke tools visualisasi untuk melihat representasi visual dari arsitektur backend BINUS Smart Locker.
