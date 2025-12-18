# News Management System

Sistem manajemen berita dengan arsitektur microservices menggunakan RabbitMQ untuk message queue dan Elasticsearch untuk search engine.

## 📋 Deskripsi Project

Project ini adalah sistem backend untuk manajemen berita yang mengimplementasikan:
- RESTful API untuk CRUD berita
- Asynchronous processing menggunakan RabbitMQ
- Full-text search menggunakan Elasticsearch
- Containerization dengan Docker

## 🏗️ Arsitektur Sistem

```
CLIENT → API BACKEND → MySQL → RabbitMQ → Worker → Elasticsearch
```

### Flow Data:
1. **POST /api/news** → Simpan ke MySQL → Publish message ke RabbitMQ
2. **Worker** → Consume queue dari RabbitMQ → Index ke Elasticsearch
3. **GET /api/search** → Query dari Elasticsearch
4. **GET /api/news** → Query dari MySQL dengan pagination

## 🛠️ Tech Stack

- **API Backend**: Node.js + Express.js
- **Database**: MySQL 8.0
- **Message Queue**: RabbitMQ (dengan Management UI)
- **Search Engine**: Elasticsearch 8.12.2
- **Worker**: Node.js + amqplib
- **Containerization**: Docker & Docker Compose

## 📦 Prerequisites

Pastikan sudah terinstall:
- Docker Desktop (Windows/Mac) atau Docker Engine (Linux)
- Docker Compose
- Git

## 🚀 Cara Instalasi & Menjalankan Project

### 1. Clone Repository

```bash
git clone <repository-url>
cd news-management
```

### 2. Jalankan Docker Compose

```bash
docker compose up --build
```

Atau jika ingin running di background:

```bash
docker compose up --build -d
```

### 3. Tunggu Semua Service Ready

Proses pertama kali membutuhkan waktu 1-2 menit untuk:
- Download Docker images
- Build API dan Worker containers
- Initialize MySQL database
- Start RabbitMQ dan Elasticsearch

### 4. Verifikasi Service Berjalan

```bash
docker compose ps
```

Semua service harus berstatus `Up`:
- api (Port 3000)
- mysql_news (Port 3306)
- rabbitmq (Port 5672, 15672)
- elasticsearch (Port 9200)
- worker

## 🔌 API Endpoints

Base URL: `http://localhost:3000`

### 1. POST /api/news
**Deskripsi**: Membuat berita baru

**Request Body**:
```json
{
  "title": "Breaking News: AI Technology Breakthrough",
  "content": "Artificial Intelligence has reached new heights with the latest developments in machine learning.",
  "author": "Putra Ramadhani",
  "source": "tech_news"
}
```

**Response Success (201)**:
```json
{
  "id": 1,
  "title": "Breaking News: AI Technology Breakthrough",
  "content": "Artificial Intelligence has reached new heights...",
  "author": "Putra Ramadhani",
  "source": "tech_news",
  "createdAt": "2025-12-18T18:14:02.585Z",
  "updatedAt": "2025-12-18T18:14:02.585Z"
}
```

**Response Error (400)**:
```json
{
  "status": "error",
  "message": "Validation error"
}
```

### 2. GET /api/search
**Deskripsi**: Search berita dari Elasticsearch

**Query Parameters**:
- `q` (required): Keyword pencarian

**Example**:
```
GET http://localhost:3000/api/search?q=AI
```

**Response (200)**:
```json
[
  {
    "id": 1,
    "title": "Breaking News: AI Technology Breakthrough",
    "content": "Artificial Intelligence has reached new heights...",
    "author": "Putra Ramadhani",
    "source": "tech_news",
    "created_at": "2025-12-18T18:14:02.585Z"
  }
]
```

### 3. GET /api/news
**Deskripsi**: List berita dengan pagination

**Query Parameters**:
- `page` (optional, default: 1): Nomor halaman
- `limit` (optional, default: 10): Jumlah data per halaman

**Example**:
```
GET http://localhost:3000/api/news?page=1&limit=10
```

**Response (200)**:
```json
{
  "page": 1,
  "limit": 10,
  "total": 2,
  "data": [
    {
      "id": 1,
      "title": "Breaking News: AI Technology Breakthrough",
      "content": "Artificial Intelligence has reached new heights...",
      "author": "Putra Ramadhani",
      "source": "tech_news",
      "createdAt": "2025-12-18T18:13:37.000Z",
      "updatedAt": "2025-12-18T18:13:37.000Z"
    }
  ]
}
```

## 🧪 Cara Testing

### Menggunakan Thunder Client (VS Code)

1. Install extension Thunder Client di VS Code
2. Buat request baru sesuai endpoint di atas
3. Test endpoint satu per satu

### Menggunakan Postman

1. Import collection atau buat request manual
2. Set base URL: `http://localhost:3000`
3. Test semua endpoint

### Menggunakan curl

**POST News**:
```bash
curl -X POST http://localhost:3000/api/news \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Breaking News\",\"content\":\"Content here\",\"author\":\"John Doe\",\"source\":\"tech_news\"}"
```

**Search News**:
```bash
curl "http://localhost:3000/api/search?q=AI"
```

**List News**:
```bash
curl "http://localhost:3000/api/news?page=1&limit=10"
```

## 🔍 Monitoring & Debugging

### Cek Logs API
```bash
docker logs api
```

### Cek Logs Worker
```bash
docker logs worker
```

Harusnya muncul:
```
🟢 Worker connected & waiting for messages...
📩 Received: {...}
✅ Saved to Elasticsearch: 1
```

### Cek Logs RabbitMQ
```bash
docker logs rabbitmq
```

### RabbitMQ Management UI
Akses di browser: `http://localhost:15672`
- Username: `guest`
- Password: `guest`

### Elasticsearch
Check health: `http://localhost:9200`

## 🏗️ Struktur Project

```
news-management/
├── api/
│   ├── config/
│   │   ├── database.js       # Sequelize config
│   │   └── rabbitmq.js       # RabbitMQ connection
│   ├── models/
│   │   └── News.js           # News model
│   ├── routes/
│   │   ├── news.js           # News endpoints
│   │   └── search.js         # Search endpoint
│   ├── server.js             # Main server file
│   ├── app.js                # Express app setup
│   ├── package.json
│   ├── Dockerfile
│   └── .dockerignore
├── worker/
│   ├── worker.js             # RabbitMQ consumer
│   ├── package.json
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml        # Docker orchestration
└── README.md
```

## ⚙️ Environment Variables

Semua environment variables sudah dikonfigurasi di `docker-compose.yml`:

### API Service
```yaml
DB_HOST: mysql
DB_PORT: 3306
DB_USER: root
DB_PASSWORD: root
DB_NAME: newsdb
RABBITMQ_URL: amqp://rabbitmq:5672
ELASTICSEARCH_URL: http://elasticsearch:9200
```

### Worker Service
```yaml
RABBITMQ_URL: amqp://rabbitmq:5672
ELASTICSEARCH_URL: http://elasticsearch:9200
```

## 🔄 Worker Features

Worker memiliki fitur:
- ✅ **Auto-reconnect**: Retry otomatis jika koneksi RabbitMQ gagal
- ✅ **Error handling**: Logging error yang detail
- ✅ **Idempotent**: Data tidak ter-index duplikat
- ✅ **Graceful shutdown**: Handle SIGTERM dengan baik

## 🛑 Stop & Cleanup

### Stop semua container
```bash
docker compose down
```

### Stop dan hapus volumes (reset database)
```bash
docker compose down -v
```

### Rebuild container
```bash
docker compose down
docker compose build --no-cache
docker compose up -d
```

## ⚠️ Troubleshooting

### Worker terus retry connect RabbitMQ
**Solusi**: Tunggu 30 detik, RabbitMQ butuh waktu untuk fully ready

### API error "Cannot connect to MySQL"
**Solusi**: 
```bash
docker compose restart mysql
docker compose restart api
```

### Elasticsearch unhealthy
**Solusi**: Increase Docker memory limit ke minimal 4GB

### Port already in use
**Solusi**: Stop aplikasi lain yang menggunakan port 3000, 3306, 5672, atau 9200

## 📊 Database Schema

### Table: news

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key, auto increment |
| title | VARCHAR(255) | Judul berita |
| content | TEXT | Isi berita |
| author | VARCHAR(100) | Nama penulis |
| source | VARCHAR(100) | Sumber berita |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu diupdate |

## 📝 Notes

- Data berita yang digunakan adalah dummy data untuk keperluan testing
- Worker akan otomatis index data ke Elasticsearch setiap ada berita baru
- Elasticsearch index name: `news`
- RabbitMQ queue name: `news_queue`

## 👨‍💻 Putra Ramadhani