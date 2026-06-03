# Notification System Design
## Afford Medical Technologies — Campus Hiring Evaluation

---

## Table of Contents
1. REST API Endpoints
2. Database Design
3. Query Optimization
4. Caching Strategy
5. Bulk Notification System
6. Real-Time Architecture
7. System Diagram (ASCII art)

---

## 1. REST API Endpoints

All authenticated requests must include the JWT token in the Authorization header.

### GET /api/notifications/:studentId
- **Purpose**: Retrieve all notifications (both read and unread) for a specific student, sorted by creation date descending.
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
- **Response Shape (200 OK)**:
  ```json
  {
    "notifications": [
      {
        "ID": "f0d2c5e1-5e86-4663-95ad-eb8ea1712a48",
        "Type": "Placement",
        "Message": "Congratulations! You have been selected for the final round at Google.",
        "Timestamp": "2026-06-03 14:30:00",
        "isRead": false
      },
      {
        "ID": "a1b2c3d4-5e6f-7a8b-9c0d-e1f2a3b4c5d6",
        "Type": "Event",
        "Message": "Pre-placement talk by Microsoft starts in 10 minutes.",
        "Timestamp": "2026-06-03 09:15:00",
        "isRead": true
      }
    ]
  }
  ```
- **Status Codes**:
  - `200 OK`: Request successful, list of notifications returned.
  - `401 Unauthorized`: Token missing, invalid, or expired.
  - `404 Not Found`: Student ID does not match any registered user.

### GET /api/notifications/:studentId/unread
- **Purpose**: Retrieve only the unread notifications for a specific student, sorted by creation date descending.
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
- **Response Shape (200 OK)**:
  ```json
  {
    "notifications": [
      {
        "ID": "f0d2c5e1-5e86-4663-95ad-eb8ea1712a48",
        "Type": "Placement",
        "Message": "Congratulations! You have been selected for the final round at Google.",
        "Timestamp": "2026-06-03 14:30:00",
        "isRead": false
      }
    ]
  }
  ```
- **Status Codes**:
  - `200 OK`: Request successful.
  - `401 Unauthorized`: Token missing or invalid.
  - `404 Not Found`: Student ID does not exist.

### POST /api/notifications
- **Purpose**: Create a single notification for a specific student.
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "studentId": "f0d2c5e1-5e86-4663-95ad-eb8ea1712a48",
    "type": "Result",
    "message": "Results for Test 3 have been published."
  }
  ```
- **Response Shape (201 Created)**:
  ```json
  {
    "success": true,
    "notification": {
      "ID": "c2b3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e",
      "Type": "Result",
      "Message": "Results for Test 3 have been published.",
      "Timestamp": "2026-06-03 14:35:10",
      "isRead": false
    }
  }
  ```
- **Status Codes**:
  - `201 Created`: Notification successfully created and socket message emitted.
  - `400 Bad Request`: Missing required fields, or type is not one of ('Event', 'Result', 'Placement').
  - `401 Unauthorized`: Token invalid or authorization failed.

### PATCH /api/notifications/:notificationId/read
- **Purpose**: Mark a specific notification as read.
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
- **Response Shape (200 OK)**:
  ```json
  {
    "success": true,
    "updated": {
      "ID": "f0d2c5e1-5e86-4663-95ad-eb8ea1712a48",
      "Type": "Placement",
      "Message": "Congratulations! You have been selected for the final round at Google.",
      "Timestamp": "2026-06-03 14:30:00",
      "isRead": true
    }
  }
  ```
- **Status Codes**:
  - `200 OK`: Notification marked as read.
  - `401 Unauthorized`: Token invalid or unauthorized.
  - `404 Not Found`: Notification ID does not exist.

### PATCH /api/notifications/:studentId/read-all
- **Purpose**: Mark all unread notifications for a specific student as read.
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
- **Response Shape (200 OK)**:
  ```json
  {
    "success": true,
    "updatedCount": 5
  }
  ```
- **Status Codes**:
  - `200 OK`: Operation successful, count of modified records returned.
  - `401 Unauthorized`: Token invalid or unauthorized.

### DELETE /api/notifications/:notificationId
- **Purpose**: Permanently delete a notification by its ID.
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
- **Response Shape (200 OK)**:
  ```json
  {
    "success": true
  }
  ```
- **Status Codes**:
  - `200 OK`: Notification deleted successfully.
  - `401 Unauthorized`: Token invalid or unauthorized.
  - `404 Not Found`: Notification ID not found.

### POST /api/notifications/notify-all
- **Purpose**: Create and distribute a notification to all registered students (system-wide alert).
- **Headers**:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "type": "Event",
    "message": "Campus drive registrations close tonight at 11:59 PM."
  }
  ```
- **Response Shape (200 OK)**:
  ```json
  {
    "success": true,
    "sentCount": 1420
  }
  ```
- **Status Codes**:
  - `200 OK`: Bulk distribution successfully queued/completed.
  - `400 Bad Request`: Missing or invalid fields.
  - `401 Unauthorized`: Token invalid or unauthorized.

---

## 2. Database Design

### Why PostgreSQL over MongoDB:
While MongoDB provides ease of prototyping, PostgreSQL is the superior choice for a production notification system because:
1. **ACID Compliance**: Ensures notification status transitions (`is_read` updates) are atomic, consistent, isolated, and durable, preventing race conditions or lost updates.
2. **Efficient JOIN Performance**: Fetching student profiles and preference models alongside notifications requires relational operations. PostgreSQL joins are highly optimized.
3. **Native ENUMs**: The category constraint ('Event', 'Result', 'Placement') is strictly enforced at the database schema level using `CREATE TYPE ... AS ENUM`, preserving data integrity.
4. **Pagination**: Stable OFFSET/LIMIT pagination using sequential indexes is extremely fast compared to cursor pagination on un-indexed Mongo documents.
5. **Relational Constraints**: Cascading deletes (`ON DELETE CASCADE`) are built-in, cleaning up child notifications immediately when a student account is removed.

### Schema:

```sql
CREATE TYPE notification_type 
AS ENUM ('Event', 'Result', 'Placement');

CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) 
    ON DELETE CASCADE,
  type notification_type NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 3. Query Optimization

### Original Slow Query:
```sql
SELECT * FROM notifications 
WHERE studentID = 1042 AND isRead = false 
ORDER BY createdAt ASC;
```

#### Why it is slow:
1. **`SELECT *`**: Retrieves every column, including large body strings or metadata that are not required by the UI view, increasing network payload and disk I/O.
2. **Missing Index on `(student_id, is_read)`**: Requires a database engine to execute a **sequential full table scan** (O(n)) to filter match candidates.
3. **Un-indexed Order By**: Sorting by `createdAt` forces the query engine to perform an **in-memory sort** (O(n log n)) of all matched rows.

### Optimized Query:
```sql
CREATE INDEX idx_notifications_student_read_time 
ON notifications(student_id, is_read, created_at ASC);

SELECT id, type, message, created_at
FROM notifications
WHERE student_id = $1 AND is_read = false
ORDER BY created_at ASC;
```

#### Complexity Improvement:
- **Search Complexity**: Improved from O(n) sequential scan to **O(log n)** index search using the composite B-Tree index structure.
- **Sort Complexity**: Reduced from O(n log n) sorting cost to **O(1)**. The composite index stores the nodes pre-sorted by `created_at ASC` within the `(student_id, is_read)` group.
- **I/O Bandwidth**: Selecting only needed columns reduces serialization time and minimizes data transferred.

### Students with Placement in last 7 days:
To fetch students with a placement notification within the last 7 days:
```sql
SELECT DISTINCT s.id, s.name, s.email
FROM students s
JOIN notifications n ON n.student_id = s.id
WHERE n.type = 'Placement'
  AND n.created_at >= NOW() - INTERVAL '7 days';
```

#### Corresponding Index:
```sql
CREATE INDEX idx_notifications_type_created 
ON notifications(type, created_at DESC);
```
This speeds up filtering by `type` and checks the date ranges sequentially, skipping all non-placement or older entries.

---

## 4. Caching Strategy

To prevent database saturation from frequent polling/fetches on load, a multi-layer cache strategy is employed:

### Cache Layers:

| Layer | Technology | TTL | Purpose |
|-------|-----------|-----|---------|
| L1 | Redis String | 60s | Stores serialized full notification JSON list per student to offload database query hits. |
| L2 | Redis Counter | Real-time | Maintains active unread counts for badge display, updated on read/new notifications. |
| L3 | HTTP Cache-Control | 30s | Client browser-level caching using `Cache-Control: private, max-age=30` on read static lists. |

### Cache Invalidation:
- **On Notification POST**: Evict the student's L1 key `student:notifications:list:<studentId>` to guarantee next fetch pulls fresh data.
- **On mark-read PATCH**: Evict L1 key, decrement L2 unread counter key `student:unread:count:<studentId>` by the read amount.
- **On notify-all POST**: Invalidate all student keys or perform lazy validation depending on access patterns.

### Tradeoffs:
- **Staleness**: A potential 30-60 second data staleness window on static list fetches if Socket.io connection fails.
- **Infrastructure Overhead**: Running Redis introduces an additional operational node, memory consumption, and network hops.
- **Code Complexity**: Code must strictly maintain cache-db consistency, handling cases where Redis write/read operations fail gracefully.

---

## 5. Bulk Notification Fix

### Original Problem (pseudocode):
```javascript
for student in 50000_students:
  send_email(student)        # sequential, blocks the event loop
  send_notification(student) # takes too long, timeouts the request
```

#### Why it fails:
Performing 50,000 sequential HTTP requests or individual DB insertions within a single HTTP request handler blocks Node's single-threaded event loop, leading to gateway timeouts, high API latency, and data loss if the server crashes mid-execution.

### Fixed — Job Queue with Bull + Redis:
Using **Bull MQ** running over Redis, we decouple the distribution task into asynchronous background jobs.

```javascript
// Producer (App Server)
async function notify_all(student_ids, message, type) {
  // Chunking avoids giant array payload sizes in Redis
  const chunks = chunkArray(student_ids, 500);
  for (const chunk of chunks) {
    await queue.add('bulk_notify', {
      student_ids: chunk,
      message,
      type
    });
  }
  return { queued: student_ids.length };
}

// Consumer Worker (Background Worker Process)
queue.process('bulk_notify', async (job) => {
  const { student_ids, message, type } = job.data;
  
  // Single bulk INSERT statement for 500 records (very fast)
  await db.query(
    `INSERT INTO notifications (student_id, type, message)
     SELECT unnest($1::uuid[]), $2, $3`,
    [student_ids, type, message]
  );
  
  // Emit socket notifications to active users in parallel batches
  student_ids.forEach(id => {
    io.to(id.toString()).emit('new_notification', {
      Type: type,
      Message: message,
      Timestamp: new Date().toISOString(),
      isRead: false
    });
  });
});
```

#### Benefits:
- **Non-blocking API**: Requests return in milliseconds; queue processing happens asynchronously.
- **Fault-tolerant**: Worker failures trigger automatic retries from the last failed job state.
- **Scalability**: Multiple worker processes can run on separate nodes, reading from the same Redis queue.

---

## 6. Real-Time Architecture

The real-time notification engine utilizes **Socket.io** to establish persistent WebSocket connections:

1. **Client Room Join**:
   - Upon successful JWT authentication, the client establishes a WebSocket connection.
   - The client sends a `join` event containing their unique `studentId`.
   - The server assigns the socket connection to a dedicated room: `socket.join(studentId)`.
2. **Notification Emission**:
   - When a notification is generated (via direct POST or bulk action), the server targets the respective room:
     `io.to(studentId).emit('new_notification', data)`.
3. **Client Reception**:
   - The client listens for the `new_notification` event.
   - Upon arrival, the data is prepended to the React state array, immediately displaying the notification.
   - An MUI Alert snackbar appears in the bottom-right corner of the screen.

---

## 7. System Architecture Diagram

```
                 +-----------------------+
                 |     Client (React)    |
                 +----------+------------+
                            |
           +----------------+----------------+
           | WS (Socket.io)                  | HTTP REST (axios)
           v                                 v
+----------+------------+        +-----------+-----------+
|   Socket.io Server    |        |      Express API      |
| (Manages Student Rooms|        |   (Handles requests,  |
|  and real-time alerts)|        |    applies security)  |
+----------+------------+        +-----+-----------+-----+
           ^                           |           |
           |                           |           | Writes jobs /
           | Reads emissions           | Reads/    | Reads cache
           |                           | Writes    v
+----------+------------+              |         +-----------------+
|      Bull Worker      |<-------------+         |      Redis      |
| (Consumes bulk notify |                        | (Cache & Queue) |
|   and issues inserts) |                        +--------+--------+
+----------+------------+                                 |
           |                                              |
           +-------------------+--------------------------+
                               |
                               v
                 +-------------+---------+
                 |      PostgreSQL       |
                 |  (Relational Database)|
                 +-----------------------+
```
