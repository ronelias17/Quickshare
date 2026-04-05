# QuickShare 🚀

QuickShare is a file-sharing platform designed for seamless, cross-device transfers between desktops and mobile devices. <br />

### 🌐 Instant Sharing
QuickShare simplifies the sharing process via instant **QR codes** and secure, **PIN-protected** access links.

### 📧 Distribution Groups
Registered users benefit from powerful **distribution groups** for sharing files directly via email to multiple recipients.

### 📁 File Management
Includes a dedicated dashboard to track and manage your uploads, with an automated system that handles **file cleanup** once their Time-To-Live (TTL) expires.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite)
- **Backend**: .NET 8.0 Web API
    - **Authentication**: JWT (JSON Web Tokens)
    - **Notification**: SMTP (Email Service)
- **Database**: Microsoft SQL Server (Docker or Live Server)

---

## 📋 Prerequisites

- **Node.js** (v18+)
- **.NET SDK 8.0**
- **Docker Desktop** (or any live Microsoft SQL Server)
- **Gmail Account**: Requires [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification) and a generated **App Password**.

---

## ⚙️ Installation & Setup

Commands should be run through the **terminal** within the respective project folders.

### Step 1: Database (SQL Server via Docker)


> Skip the Docker method to Step 3 if you already have a live Microsoft SQL Server instance. Just ensure your server is accessible and the credentials match those in your `appsettings.json`.

1.  **Configure Admin Password**: Open `docker-compose.yml` and set a secure password for the `SA_PASSWORD` field (e.g., `SA_PASSWORD: "YourStrongPassword123!"`).
2.  **Spin up the Container**: Open the project root folder in your terminal and run:
    ```cmd
    docker-compose up -d
    ```
3.  **Initialize Schema**: Connect to the server (`localhost,1433`) using your `SA` credentials and run:
    ```sql
    CREATE DATABASE quickshare_db;
    ```
4.  Execute the SQL script found at `Database/Schema.sql` to initialize the tables.

---

### Step 2: Backend (.NET API)

1.  **Configuration**: Open `appsettings.json` and update the following:
    - `ConnectionStrings:DefaultConnection`: Set the `PWD` to match your SQL password.
    - `Jwt:SecretKey`: Provide a long, secure 256-bit string.
    - `Smtp`: Enter your Gmail address (Username) and the **App Password**.
    - **Network Sync**: 
        - `ApiBaseUrl`: Set your Backend IP and Port (e.g., `http://localhost:5192`).
        - `FrontendBaseUrl`: Set your Frontend IP and Port (e.g., `http://localhost:5173`).
2.  **Start Services**:
    ```cmd
    dotnet run --project Quickshare.csproj
    ```

---

### Step 3: Frontend (React)

1.  **Configuration**: Open `.env` and set the connection URLs to match your Backend configuration:
    ```env
    VITE_API_URL=http://localhost:5192
    VITE_FRONTEND_URL=http://localhost:5173
    ```
2.  **Install & Launch**:
    ```cmd
    npm install
    npm run dev
    ```

---

## 📝 Important Notes

- **Granting Admin Privileges**: To upgrade a user to Manager/Admin status, connect to your SQL Server and run:
    ```sql
    UPDATE Users SET UserType = 'ADMIN' WHERE Email = 'user@example.com';
    ```
- **Automated Cleanup**: Files are physically deleted from storage immediately upon reaching their expiration time (TTL).
- **Retention Policy**: To maintain user history and statistics, file metadata entries are kept for **2 days** (Guest uploads) or **30 days** (Registered users) after expiration before being permanently purged from the database.
- **File Storage**: On launch, the server automatically creates a `/Storage` folder in the backend directory to house active files.

---

## 📡 API Endpoints


> NOTE: For a full interactive map of all **Request Payloads** and **Response Schemes**, run the Backend and navigate to `{ApiBaseUrl}/swagger` to access the built-in Swagger UI.

### Authentication & Users
| Endpoint | Method | Description | Auth |
| :--- | :--- | :--- | :--- |
| `/api/users/login` | `POST` | Authenticate & get JWT tokens | Guest |
| `/api/users/logout` | `POST` | Log user out & invalidates token | User |
| `/api/users/register` | `POST` | Create a new account | Guest |
| `/api/users/verify` | `POST` | Verify email with code | Guest |
| `/api/users/resend-code` | `POST` | Resend verification email | Guest |
| `/api/users/refresh` | `POST` | Refresh access token | Guest/User |
| `/api/users/me` | `GET` | Retrieve personal profile | User |
| `/api/users/me` | `PUT` | Update account information | User |
| `/api/users/me/password` | `PUT` | Change account password | User |
| `/api/users/me` | `DELETE` | Permanently delete account | User |

### Files Management
| Endpoint | Method | Description | Auth |
| :--- | :--- | :--- | :--- |
| `/api/files/upload` | `POST` | Initiate file upload (Guest) | Guest |
| `/api/files/upload/user`| `POST` | Initiate file upload (Registered) | User |
| `/api/files/upload/stream/{id}` | `PUT` | Stream file content to storage | Guest/User |
| `/api/files/metadata/{id}` | `GET` | Get file details & expiry | Guest |
| `/api/files/download/verify/{id}` | `POST` | Verify PIN & get download link | Guest |
| `/api/files/download/stream/{id}` | `GET` | Stream file content for download | Guest |
| `/api/files/user` | `GET` | List all files owned by user | User |
| `/api/files/{id}` | `DELETE` | Remove access & storage content | User |

### Groups & Stats
| Endpoint | Method | Description | Auth |
| :--- | :--- | :--- | :--- |
| `/api/groups` | `GET/PUT` | Manage distribution lists | User |
| `/api/groups/{name}` | `DELETE` | Delete a specific group | User |
| `/api/stats/user` | `GET` | Get personal upload activity | User |
| `/api/stats/admin` | `GET` | Get system-wide telemetry | Admin |
