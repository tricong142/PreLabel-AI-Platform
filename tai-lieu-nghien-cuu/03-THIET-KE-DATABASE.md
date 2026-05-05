# 🗄️ THIẾT KẾ CƠ SỞ DỮ LIỆU (Database Design)

## 1. Sơ Đồ ERD (Entity Relationship Diagram)

```
  ┌─────────────────────────────────────────────────────────────────────────┐
  │                         ERD - PRE-LABEL AI                             │
  │                                                                         │
  │  ┌──────────┐ 1    N ┌──────────┐ N    1 ┌──────────┐                 │
  │  │  users   │────────│ members  │────────│  teams   │                 │
  │  │──────────│        │──────────│        │──────────│                 │
  │  │ id (PK)  │        │ id (PK)  │        │ id (PK)  │                 │
  │  │ username │        │ user_id  │──┐     │ name     │                 │
  │  │ email    │        │ team_id  │  │     │ team_code│                 │
  │  │ password │        │ role     │  │     │ desc     │                 │
  │  │ avatar   │        └──────────┘  │     └────┬─────┘                 │
  │  │ status   │                      │          │ 1                     │
  │  │ provider │                      │          │                       │
  │  └────┬─────┘                      │          │ N                     │
  │       │                            │     ┌────▼─────┐                 │
  │       │ 1                          │     │ projects │                 │
  │       │                            │     │──────────│                 │
  │       │ N                          │     │ id (PK)  │                 │
  │  ┌────▼──────────┐                 │     │ team_id  │                 │
  │  │ notifications │                 │     │ name     │                 │
  │  │───────────────│                 │     │ desc     │                 │
  │  │ id (PK)       │                 │     │ thumbnail│                 │
  │  │ user_id (FK)  │                 │     └────┬─────┘                 │
  │  │ type          │                 │          │ 1                     │
  │  │ content       │                 │          │                       │
  │  │ is_read       │                 │     ┌────┼──────────┬────────┐   │
  │  └───────────────┘                 │     │ N  │ N        │ N      │N  │
  │                                    │ ┌───▼──┐ ┌▼───────┐ ┌▼─────┐ ┌▼──────────┐
  │                                    │ │labels│ │img_    │ │data- │ │auto_label │
  │                                    │ │──────│ │batches │ │sets  │ │_jobs      │
  │                                    │ │id    │ │────────│ │──────│ │───────────│
  │                                    │ │proj  │ │id      │ │id    │ │id         │
  │                                    │ │_id   │ │proj_id │ │proj  │ │batch_id   │
  │                                    │ │name  │ │name    │ │_id   │ │user_id    │
  │                                    │ │color │ │desc    │ │name  │ │status     │
  │                                    │ └──┬───┘ └──┬─────┘ │ver   │ └───────────┘
  │                                    │    │ 1      │ 1     └──────┘              │
  │                                    │    │        │ N                            │
  │                                    │    │   ┌────▼─────┐                       │
  │                                    │    │   │ images   │                       │
  │                                    │    │   │──────────│                       │
  │                                    │    │   │ id (PK)  │                       │
  │                                    │    │   │ proj_id  │                       │
  │                                    │    │   │ batch_id │                       │
  │                                    │    │   │ obj_key  │ ← S3 path            │
  │                                    │    │   │ filename │                       │
  │                                    │    │   │ assigned │                       │
  │                                    │    │   │ status   │                       │
  │                                    │    │   │ width    │                       │
  │                                    │    │   │ height   │                       │
  │                                    │    │   └────┬─────┘                       │
  │                                    │    │        │ 1                           │
  │                                    │    │        │ N                           │
  │                                    │    │   ┌────▼──────────┐                  │
  │                                    │    │   │ annotations  │                  │
  │                                    │    │   │──────────────│                  │
  │                                    │    │   │ id (PK)      │                  │
  │                                    │    └───│ label_id (FK)│                  │
  │                                    │        │ image_id (FK)│                  │
  │                                    └────────│ created_by   │                  │
  │                                             │ type         │ bbox/polygon     │
  │                                             │ data_json    │ JSONB coords     │
  │                                             │ confidence   │                  │
  │                                             │ version      │                  │
  │                                             │ status       │                  │
  │                                             └──────────────┘                  │
  └─────────────────────────────────────────────────────────────────────────────────┘
```

### 1.1. Bảng Tổng Hợp Entities

| Bảng | Mô tả | Quan hệ chính |
|------|-------|---------------|
| **users** | Tài khoản người dùng | 1-N members, 1-N notifications |
| **teams** | Nhóm làm việc | 1-N projects, 1-N members |
| **members** | Liên kết user↔team + role | N-1 users, N-1 teams |
| **projects** | Dự án gán nhãn | N-1 teams, 1-N images, 1-N labels |
| **labels** | Định nghĩa nhãn (dog, car...) | N-1 projects, 1-N annotations |
| **image_batches** | Lô ảnh upload cùng lúc | N-1 projects, 1-N images |
| **images** | Thông tin ảnh | N-1 batches, 1-N annotations |
| **annotations** | Dữ liệu gán nhãn (tọa độ) | N-1 images, N-1 labels |
| **auto_labeling_jobs** | Theo dõi tác vụ AI | N-1 batches |
| **datasets** | Bộ dữ liệu đã export | N-1 projects |
| **exports** | Lịch sử export | N-1 projects |
| **notifications** | Thông báo | N-1 users |
| **invitations** | Lời mời vào team | N-1 teams |

---

## 2. SQL Schema

```sql
-- ============================================================
-- 1. BẢNG USERS
-- ============================================================
CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    username        VARCHAR(100) NOT NULL,
    email           VARCHAR(100) NOT NULL UNIQUE,
    password_hash   VARCHAR(255),
    full_name       VARCHAR(200),
    avatar_url      VARCHAR(255),
    bio             TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
        -- ACTIVE | INACTIVE | BANNED
    auth_provider   VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
        -- LOCAL | GOOGLE
    provider_id     VARCHAR(100),
    is_system       BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at   TIMESTAMP,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,
    deleted_at      TIMESTAMP  -- Soft delete
);
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_user_username ON users(username);

-- ============================================================
-- 2. BẢNG TEAMS
-- ============================================================
CREATE TABLE teams (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    team_code   VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(512),
    created_by  BIGINT REFERENCES users(id),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP,
    deleted_at  TIMESTAMP
);

-- ============================================================
-- 3. BẢNG MEMBERS (User ↔ Team + Role)
-- ============================================================
CREATE TABLE members (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id),
    team_id     BIGINT NOT NULL REFERENCES teams(id),
    role        VARCHAR(20) NOT NULL DEFAULT 'ANNOTATOR',
        -- ADMIN | PM | REVIEWER | ANNOTATOR | VIEWER
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP,
    deleted_at  TIMESTAMP,
    UNIQUE(user_id, team_id)  -- 1 user chỉ 1 role trong 1 team
);
CREATE INDEX idx_member_team ON members(team_id);
CREATE INDEX idx_member_user ON members(user_id);

-- ============================================================
-- 4. BẢNG PROJECTS
-- ============================================================
CREATE TABLE projects (
    id          BIGSERIAL PRIMARY KEY,
    team_id     BIGINT NOT NULL REFERENCES teams(id),
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    thumbnail   VARCHAR(255),
    is_private  INTEGER NOT NULL DEFAULT 1,
    created_by  BIGINT REFERENCES users(id),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP,
    deleted_at  TIMESTAMP
);
CREATE INDEX idx_project_team ON projects(team_id);

-- ============================================================
-- 5. BẢNG LABELS
-- ============================================================
CREATE TABLE labels (
    id          BIGSERIAL PRIMARY KEY,
    project_id  BIGINT NOT NULL REFERENCES projects(id),
    name        VARCHAR(100) NOT NULL,
    color_hex   VARCHAR(7) DEFAULT '#FF5733',
    created_by  BIGINT REFERENCES users(id),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP,
    deleted_at  TIMESTAMP,
    UNIQUE(project_id, name)  -- Tên label duy nhất trong project
);
CREATE INDEX idx_label_project ON labels(project_id);

-- ============================================================
-- 6. BẢNG IMAGE_BATCHES
-- ============================================================
CREATE TABLE image_batches (
    id          BIGSERIAL PRIMARY KEY,
    project_id  BIGINT NOT NULL REFERENCES projects(id),
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    created_by  BIGINT REFERENCES users(id),
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP,
    deleted_at  TIMESTAMP
);
CREATE INDEX idx_batch_project ON image_batches(project_id);

-- ============================================================
-- 7. BẢNG IMAGES
-- ============================================================
CREATE TABLE images (
    id            BIGSERIAL PRIMARY KEY,
    project_id    BIGINT NOT NULL REFERENCES projects(id),
    batch_id      BIGINT NOT NULL REFERENCES image_batches(id),
    obj_key       VARCHAR(255) NOT NULL,  -- S3 object key
    filename      VARCHAR(255) NOT NULL,
    assigned_to   BIGINT REFERENCES users(id),
    priority      INTEGER NOT NULL DEFAULT 0,
    is_annotated  BOOLEAN NOT NULL DEFAULT FALSE,
    status        VARCHAR(20) NOT NULL DEFAULT 'UNLABELED',
        -- UNLABELED | LABELED | AUTO_LABELED | REVIEWED
    width         INTEGER NOT NULL,
    height        INTEGER NOT NULL,
    split         VARCHAR(20),  -- TRAIN | VALID | TEST
    dataset_id    BIGINT,
    created_by    BIGINT REFERENCES users(id),
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP,
    deleted_at    TIMESTAMP
);
CREATE INDEX idx_image_project ON images(project_id);
CREATE INDEX idx_image_batch ON images(batch_id);
CREATE INDEX idx_image_assigned ON images(assigned_to);
CREATE INDEX idx_image_status ON images(status);

-- ============================================================
-- 8. BẢNG ANNOTATIONS (Quan trọng nhất!)
-- ============================================================
CREATE TABLE annotations (
    id                  BIGSERIAL PRIMARY KEY,
    image_id            BIGINT NOT NULL REFERENCES images(id),
    project_id          BIGINT NOT NULL REFERENCES projects(id),
    label_id            BIGINT NOT NULL REFERENCES labels(id),
    type                VARCHAR(20) NOT NULL,
        -- bbox | polygon | keypoint | segmentation
    data_json           JSONB NOT NULL,
        -- BBox:    {"x1":50, "y1":30, "x2":200, "y2":400}
        -- Polygon: {"points":[[10,20],[30,40],[50,60]]}
    attributes_json     JSONB,
        -- {"occluded": true, "truncated": false}
    confidence          FLOAT DEFAULT 1.0,
    version             INTEGER NOT NULL DEFAULT 1,
    previous_version_id BIGINT,
    iou_prev            FLOAT,
    status              VARCHAR(20) NOT NULL DEFAULT 'MANUAL',
        -- MANUAL | AI_PREDICTION | REVIEWED
    created_by          BIGINT REFERENCES users(id),
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP,
    deleted_at          TIMESTAMP
);
CREATE INDEX idx_ann_image ON annotations(image_id);
CREATE INDEX idx_ann_label ON annotations(label_id);
CREATE INDEX idx_ann_project ON annotations(project_id);
CREATE INDEX idx_ann_status ON annotations(status);

-- ============================================================
-- 9. BẢNG AUTO_LABELING_JOBS
-- ============================================================
CREATE TABLE auto_labeling_jobs (
    id            BIGSERIAL PRIMARY KEY,
    batch_id      BIGINT NOT NULL REFERENCES image_batches(id),
    user_id       BIGINT NOT NULL REFERENCES users(id),
    status        VARCHAR(20) DEFAULT 'PENDING',
        -- PENDING | PROCESSING | COMPLETED | FAILED
    total_images  INTEGER DEFAULT 0,
    processed     INTEGER DEFAULT 0,
    error_message TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP
);

-- ============================================================
-- 10. BẢNG DATASETS
-- ============================================================
CREATE TABLE datasets (
    id            BIGSERIAL PRIMARY KEY,
    project_id    BIGINT NOT NULL REFERENCES projects(id),
    name          VARCHAR(100) NOT NULL,
    version       INTEGER NOT NULL DEFAULT 1,
    total_images  INTEGER,
    train_count   INTEGER,
    valid_count   INTEGER,
    test_count    INTEGER,
    storage_path  VARCHAR(255),
    status        VARCHAR(20) NOT NULL DEFAULT 'active',
    created_by    BIGINT REFERENCES users(id),
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP,
    deleted_at    TIMESTAMP
);

-- ============================================================
-- 11. BẢNG EXPORTS
-- ============================================================
CREATE TABLE exports (
    id            BIGSERIAL PRIMARY KEY,
    project_id    BIGINT NOT NULL REFERENCES projects(id),
    dataset_id    BIGINT REFERENCES datasets(id),
    format        VARCHAR(20) NOT NULL,  -- coco | yolo | voc
    name          VARCHAR(100),
    path          VARCHAR(255),
    count         INTEGER,
    file_size     BIGINT,
    status        VARCHAR(20) NOT NULL DEFAULT 'pending',
    started_at    TIMESTAMP,
    completed_at  TIMESTAMP,
    error_message TEXT,
    created_by    BIGINT REFERENCES users(id),
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at    TIMESTAMP
);

-- ============================================================
-- 12. BẢNG NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id),
    team_id     BIGINT REFERENCES teams(id),
    type        VARCHAR(50) NOT NULL,
    title       VARCHAR(200),
    content     TEXT,
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    metadata    JSONB,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notif_user ON notifications(user_id);
CREATE INDEX idx_notif_read ON notifications(user_id, is_read);
```

---

## 3. Giải Thích JSONB cho Annotations

```
  Tại sao dùng JSONB thay vì cột riêng?

  ❌ Cách truyền thống (cứng nhắc):
  ┌──────────────────────────────────┐
  │ annotations                      │
  │ x1 | y1 | x2 | y2 | points...? │
  │ → Không mở rộng được cho polygon │
  └──────────────────────────────────┘

  ✅ Cách JSONB (linh hoạt):
  ┌──────────────────────────────────────────────┐
  │ type="bbox"     → {"x1":50,"y1":30,...}      │
  │ type="polygon"  → {"points":[[x,y],...]}     │
  │ type="keypoint" → {"x":100,"y":200,"v":2}   │
  │ type="segment"  → {"mask":"base64..."}       │
  │ → Mở rộng vô hạn, không đổi schema!         │
  └──────────────────────────────────────────────┘

  Truy vấn JSONB:
  SELECT * FROM annotations
  WHERE data_json->>'x1' > '50'
  AND data_json @> '{"label": "car"}'
```

---

## 4. Chiến Lược Soft Delete

```sql
-- Tất cả bảng đều có cột deleted_at
-- Khi "xóa": UPDATE ... SET deleted_at = NOW()
-- Khi "đọc": WHERE deleted_at IS NULL (tự động bởi @SQLRestriction)

-- Ưu điểm:
-- • Khôi phục dữ liệu đã xóa
-- • Audit trail (ai xóa, khi nào)
-- • Tránh mất dữ liệu vĩnh viễn
```
