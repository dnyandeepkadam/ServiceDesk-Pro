# Database Schema Suggestion

Suggested relational database schema for ServiceDesk Pro backend.

---

## Tables

### users
```sql
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       VARCHAR(255) UNIQUE NOT NULL,
  name        VARCHAR(255) NOT NULL,
  password_hash TEXT NOT NULL,
  role        ENUM('admin', 'employee') NOT NULL DEFAULT 'employee',
  department  VARCHAR(100),
  location    VARCHAR(100),
  title       VARCHAR(150),
  phone       VARCHAR(50),
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### tickets
```sql
CREATE TABLE tickets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number   VARCHAR(20) UNIQUE NOT NULL, -- SR-1001, CR-101, IN-501
  type            ENUM('SR', 'CR', 'IN') NOT NULL,
  title           VARCHAR(255) NOT NULL,
  description     TEXT NOT NULL,
  category        VARCHAR(100) NOT NULL,
  subcategory     VARCHAR(100) NOT NULL,
  status          ENUM('New','Assigned','In Progress','Pending','Rejected','Resolved','Closed') DEFAULT 'New',
  priority        ENUM('Critical','High','Medium','Low') NOT NULL DEFAULT 'Medium',
  impact          ENUM('Organization-Wide','Department','Team','Individual') DEFAULT 'Individual',
  urgency         ENUM('Immediate','High','Medium','Low') DEFAULT 'Medium',
  risk            ENUM('Very High','High','Medium','Low') DEFAULT 'Low',
  root_cause      TEXT,
  resolution_summary TEXT,
  created_by      UUID REFERENCES users(id),
  assigned_to     UUID REFERENCES users(id),
  department      VARCHAR(100),
  location        VARCHAR(100),
  parent_ticket_id UUID REFERENCES tickets(id),
  tags            TEXT[], -- PostgreSQL array or JSON
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ,
  closed_at       TIMESTAMPTZ
);

-- Ticket number sequence per type (atomic increment)
CREATE SEQUENCE ticket_sr_seq START 1001;
CREATE SEQUENCE ticket_cr_seq START 101;
CREATE SEQUENCE ticket_in_seq START 501;
```

### sla_records
```sql
CREATE TABLE sla_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id   UUID UNIQUE REFERENCES tickets(id) ON DELETE CASCADE,
  priority    ENUM('Critical','High','Medium','Low') NOT NULL,
  target_hours INT NOT NULL,
  started_at  TIMESTAMPTZ NOT NULL,
  due_at      TIMESTAMPTZ NOT NULL,
  breached_at TIMESTAMPTZ,
  status      ENUM('On Track','At Risk','Breached','Resolved') DEFAULT 'On Track',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### comments
```sql
CREATE TABLE comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id   UUID REFERENCES tickets(id) ON DELETE CASCADE,
  author_id   UUID REFERENCES users(id),
  content     TEXT NOT NULL,
  is_internal BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### attachments
```sql
CREATE TABLE attachments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id    UUID REFERENCES tickets(id) ON DELETE CASCADE,
  uploaded_by  UUID REFERENCES users(id),
  file_name    VARCHAR(255) NOT NULL,
  file_size    BIGINT NOT NULL,
  mime_type    VARCHAR(100),
  storage_path TEXT NOT NULL, -- S3/GCS path
  public_url   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### activity_log
```sql
CREATE TABLE activity_log (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id    UUID REFERENCES tickets(id) ON DELETE CASCADE,
  actor_id     UUID REFERENCES users(id),
  action_type  ENUM('created','updated','assigned','commented','resolved','closed','breached'),
  description  TEXT,
  metadata     JSONB,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### categories
```sql
CREATE TABLE categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) UNIQUE NOT NULL,
  description   TEXT,
  is_active     BOOLEAN DEFAULT true
);

CREATE TABLE subcategories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id   UUID REFERENCES categories(id),
  name          VARCHAR(100) NOT NULL,
  is_active     BOOLEAN DEFAULT true,
  UNIQUE(category_id, name)
);
```

---

## Indexes

```sql
-- Performance indexes
CREATE INDEX idx_tickets_created_by ON tickets(created_by);
CREATE INDEX idx_tickets_assigned_to ON tickets(assigned_to);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_type ON tickets(type);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_created_at ON tickets(created_at DESC);
CREATE INDEX idx_tickets_parent ON tickets(parent_ticket_id);
CREATE INDEX idx_comments_ticket ON comments(ticket_id);
CREATE INDEX idx_attachments_ticket ON attachments(ticket_id);
CREATE INDEX idx_activity_ticket ON activity_log(ticket_id);
CREATE INDEX idx_sla_due ON sla_records(due_at);

-- Full text search
CREATE INDEX idx_tickets_search ON tickets USING GIN(to_tsvector('english', title || ' ' || description));
```

---

## SLA Target Hours

| Priority | Target |
|---|---|
| Critical | 2 hours |
| High | 4 hours |
| Medium | 8 hours |
| Low | 48 hours |

---

## Notes

- Use atomic sequences for ticket numbers (NOT application-generated UUIDs) to avoid race conditions
- SLA `due_at` should be calculated excluding non-business hours in production
- `is_internal` comments are visible only to admin role users
- Store attachments in object storage (S3, GCS) — never on database
