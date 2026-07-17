# DBML Schema for BINUS Smart Locker (dbdiagram.io)

```dbml
Table dosens {
  id int [pk, increment]
  nama varchar(255) [not null]
  kode_dosen varchar(50) [not null]
  uid varchar(100)
  created_at timestamp [default: `now()`]
  
  indexes {
    kode_dosen [unique]
    uid [unique]
    nama [unique]
  }
}

Table lokers {
  id int [pk, increment]
  lantai int [not null]
  loker varchar(20) [not null]
  status varchar(20) [default: 'maintenance']
  created_at timestamp [default: `now()`]
  
  indexes {
    (lantai, loker) [unique]
  }
}

Table log_akses {
  id int [pk, increment]
  dosen_id int [ref: > dosens.id]
  loker_id int [ref: > lokers.id]
  status varchar(20) [not null] // 'granted' or 'denied'
  access_at timestamp [default: `now()`]
  
  indexes {
    access_at [desc]
    dosen_id
    loker_id
    status
  }
}

Enum status_values {
  maintenance
  available
  occupied
}

Enum log_status_values {
  granted
  denied
}

// Business Rules
Ref: log_akses.dosen_id > dosens.id [delete: cascade]
Ref: log_akses.loker_id > lokers.id [delete: cascade]

// Notes
Note: 'Table dosens menyimpan data dosen yang memiliki akses ke smart locker'
Note: 'Table lokers menyimpan data fisik loker di setiap lantai'
Note: 'Table log_akses mencatat setiap upaya akses (berhasil/gagal)'
Note: 'UID adalah hex string dari kartu Flazz yang dibaca oleh ESP32'
```

## Cara Penggunaan di dbdiagram.io

1. Buka https://dbdiagram.io/
2. Pilih "Create New Diagram"
3. Copy seluruh kode di atas (dari `Table dosens` sampai akhir)
4. Paste ke editor dbdiagram.io
5. Diagram akan otomatis dirender

## Visual Database Schema

### 1. **Table: dosens**
- Menyimpan data dosen yang memiliki akses
- **uid**: ID kartu Flazz (unique, dapat null jika belum ada kartu)
- **kode_dosen**: Kode unik dosen (MKS001, etc.)
- Unique constraints untuk mencegah duplikasi data

### 2. **Table: lokers**  
- Menyimpan data fisik loker
- **status**: 'maintenance', 'available', atau 'occupied'
- Composite unique constraint pada (lantai, loker)

### 3. **Table: log_akses**
- Audit log untuk setiap upaya akses
- Foreign keys ke dosens.id dan lokers.id
- **status**: 'granted' (berhasil) atau 'denied' (gagal)
- Index descending pada access_at untuk query terbaru

## Relasi Database

```mermaid
erDiagram
    dosens ||--o{ log_akses : "has"
    lokers ||--o{ log_akses : "has"
    
    dosens {
        int id PK
        string nama
        string kode_dosen
        string uid
        timestamp created_at
    }
    
    lokers {
        int id PK
        int lantai
        string loker
        string status
        timestamp created_at
    }
    
    log_akses {
        int id PK
        int dosen_id FK
        int loker_id FK
        string status
        timestamp access_at
    }
```

## Enumerasi Status

### Status Loker:
- **maintenance**: Loker dalam perbaikan (default saat dibuat)
- **available**: Loker tersedia dan berfungsi
- **occupied**: Loker sedang digunakan

### Status Log Akses:
- **granted**: Akses berhasil, solenoid terbuka
- **denied**: Akses ditolak (kartu tidak valid/loker maintenance)

## Migration Notes

Skema ini sudah sesuai dengan:
1. Entity Framework Core migrations yang ada (`20260713081236_EditLokerSchema.cs`)
2. Model classes di `backend/Models/`
3. Foreign key relationships yang ada di database production

## Export Options

Setelah diagram dibuat, Anda bisa:
1. **Export as PNG/SVG**: Untuk dokumentasi
2. **Generate SQL**: Untuk deployment ke PostgreSQL
3. **Share link**: Untuk kolaborasi dengan tim
