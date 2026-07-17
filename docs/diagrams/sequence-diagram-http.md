# Sequence Diagram - HTTP CRUD Operations

## PlantUML Code

```plantuml
@startuml BINUS_Smart_Locker_Sequence_HTTP

actor "React\nFrontend" as Frontend
participant "ASP.NET Core\nController" as Controller
participant "AppDbContext" as DbContext
database "PostgreSQL" as DB

title HTTP CRUD Flow: Frontend → Backend → Database

== Scenario 1: Tambah Dosen Baru ==

Frontend -> Frontend : User klik "Tambah Dosen"\nisi form {nama, kodeDosen, uid}
Frontend -> Controller : POST /api/Dosens\n{JSON payload}
activate Frontend

Controller -> Controller : Validate model binding
Controller -> DbContext : Dosens.FirstOrDefaultAsync\n(kodeDosen OR uid OR nama)
activate Controller

DbContext -> DB : SELECT * FROM Dosens\nWHERE kodeDosen=? OR uid=? OR nama=?
DB --> DbContext : duplicate | null

alt Duplicate Found
    DbContext --> Controller : Conflict\n{message, field}
    Controller --> Frontend : HTTP 409 Conflict\n{message, field}
    Frontend -> Frontend : Show error toast
    deactivate Controller
    return
end

Controller -> DbContext : Dosens.Add(dosen)\nSaveChangesAsync()
DbContext -> DB : INSERT INTO Dosens\n(nama, kodeDosen, uid, createdAt)
DB --> DbContext : Success with ID
DbContext --> Controller : Dosen created

Controller --> Frontend : HTTP 201 Created\n{Dosen entity}
deactivate Controller
Frontend -> Frontend : Close modal, refresh dosen list

deactivate Frontend

== Scenario 2: Edit Status Loker ==

Frontend -> Frontend : User klik "Edit Loker"\nganti status: "available"
Frontend -> Controller : PUT /api/Lokers/{id}\n{lantai, loker, status}
activate Frontend

Controller -> DbContext : Lokers.FindAsync(id)
activate Controller

DbContext -> DB : SELECT * FROM Lokers WHERE id=?
DB --> DbContext : existingLoker | null

alt Not Found
    DbContext --> Controller : null
    Controller --> Frontend : HTTP 404 NotFound
    deactivate Controller
    return
end

Controller -> Controller : Update existingLoker properties
Controller -> DbContext : SaveChangesAsync()
DbContext -> DB : UPDATE Lokers SET\nlantai=?, loker=?, status=?\nWHERE id=?
DB --> DbContext : Success
DbContext --> Controller : Updated

Controller --> Frontend : HTTP 204 No Content
deactivate Controller
Frontend -> Frontend : Refresh loker list, show success toast

deactivate Frontend

== Scenario 3: Get Logs dengan Filter ==

Frontend -> Frontend : User filter logs\n{search, floor, startDate, endDate}
Frontend -> Controller : GET /api/LogAkses\n?search=...&floor=...&...
activate Frontend

Controller -> DbContext : LogAkses.Include(Dosen, Loker)\n.AsQueryable()
activate Controller

alt Search not empty
    Controller -> Controller : .Where(dosen.nama.Contains)\n.Or(kodeDosen.Contains)\n.Or(uid.Contains)
end

alt Floor not empty
    Controller -> Controller : .Where(loker.lantai.ToString() == floor)
end

alt StartDate exists
    Controller -> Controller : .Where(AccessAt >= startDate)
end

alt EndDate exists
    Controller -> Controller : .Where(AccessAt <= endDate.EndOfDay)
end

Controller -> Controller : .OrderByDescending(AccessAt)\n.Select(LogAksesDto.FromEntity)
Controller -> DbContext : ToListAsync()
DbContext -> DB : SELECT * FROM LogAkses\nJOIN Dosens ON DosenId\nJOIN Lokers ON LokerId\nWHERE conditions\nORDER BY AccessAt DESC
DB --> DbContext : List<LogAkses>
DbContext --> Controller : List<LogAkses>

Controller -> Controller : Convert to List<LogAksesDto>
Controller --> Frontend : HTTP 200 OK\n[List<LogAksesDto>]
deactivate Controller
Frontend -> Frontend : Update logList state, render tabel

deactivate Frontend

@enduml
```

## Deskripsi Sequence Diagram (HTTP CRUD)

### Scenario 1: Tambah Dosen Baru
**Flow:**
1. Frontend mengirim JSON payload ke `POST /api/Dosens`
2. Controller validasi duplikasi (kodeDosen, UID, atau nama)
3. Jika ada duplikat → HTTP 409 Conflict
4. Jika valid → INSERT ke database
5. Return HTTP 201 Created dengan entity baru

**Business Logic:**
- Validasi ketat untuk mencegah duplikasi data dosen
- Auto-generate `createdAt` timestamp

### Scenario 2: Edit Status Loker
**Flow:**
1. Frontend mengirim update request ke `PUT /api/Lokers/{id}`
2. Controller cek keberadaan loker dengan `FindAsync(id)`
3. Jika tidak ditemukan → HTTP 404 NotFound
4. Jika ditemukan → UPDATE field di database
5. Return HTTP 204 No Content

**Business Logic:**
- Hanya update field yang diperbolehkan (lantai, loker, status)
- Status bisa: "available", "occupied", "maintenance"

### Scenario 3: Get Logs dengan Filter
**Flow:**
1. Frontend mengirim GET dengan query parameters
2. Controller build query dengan LINQ
3. Join LogAkses dengan Dosen dan Loker
4. Apply filter conditions secara dinamis
5. Convert entity ke DTO untuk frontend

**Filter Operations:**
- Search: fuzzy match pada namaDosen, kodeDosen, atau UID
- Floor: filter berdasarkan lantai loker
- Date Range: filter berdasarkan range tanggal
- Sorting: default descending (newest first)

### Controller-Entity Mapping
- **DosensController** ↔ **Dosen** entity
- **LokersController** ↔ **Loker** entity  
- **LogAksesController** ↔ **LogAksesDto** (bukan entity langsung)
- **CheckRfidController** ↔ **RfidRequest** (DTO) + **LogAkses** entity

### Error Handling
- **400 Bad Request**: Model validation failed
- **404 Not Found**: Resource tidak ditemukan
- **409 Conflict**: Duplicate data (kodeDosen/UID/nama)
- **500 Internal Error**: Database/connection issues

### DTO Pattern
**LogAksesDto** digunakan untuk:
1. Menghindari circular references (Dosen ↔ LogAkses ↔ Loker)
2. Format data yang konsisten untuk frontend
3. Menggabungkan data dari multiple entities (Dosen + Loker + LogAkses)
