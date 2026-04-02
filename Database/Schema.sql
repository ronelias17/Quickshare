-- ============================================================
--  QuickShare Database -- MSSQL Schema
--  Run once against quickshare_db in SSMS.
--  Tables first, then Stored Procedures.
-- ============================================================

-- ============================================================
--  TABLES
-- ============================================================

CREATE TABLE Users
(
    Id                      NVARCHAR(36)  NOT NULL PRIMARY KEY,
    Email                   NVARCHAR(255) NOT NULL UNIQUE,
    Name                    NVARCHAR(255) NOT NULL,
    PasswordHash            NVARCHAR(500) NOT NULL,
    UserType                NVARCHAR(50)  NOT NULL DEFAULT 'REGISTERED',
    EmailVerified           BIT           NOT NULL DEFAULT 0,
    VerificationCode        NVARCHAR(10)  NULL,
    VerificationCodeExpires DATETIME2     NULL,
    CreatedAt               DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt               DATETIME2     NOT NULL DEFAULT GETUTCDATE(),
    IsActive                BIT           NOT NULL DEFAULT 1,
    RefreshToken            NVARCHAR(500) NULL,
    RefreshTokenExpires     DATETIME2     NULL
);
GO

CREATE TABLE [Groups]
(
    Id        INT           NOT NULL IDENTITY(1,1) PRIMARY KEY,
    OwnerId   NVARCHAR(36)  NOT NULL,
    GroupName NVARCHAR(255) NOT NULL,
    Members   NVARCHAR(MAX) NOT NULL DEFAULT '[]',
    UpdatedAt BIGINT        NOT NULL DEFAULT 0,

    CONSTRAINT FK_Groups_Users     FOREIGN KEY (OwnerId)  REFERENCES Users(Id) ON DELETE CASCADE,
    CONSTRAINT UQ_Groups_OwnerName UNIQUE (OwnerId, GroupName)
);
GO

CREATE TABLE Files
(
    Id                  NVARCHAR(8)    NOT NULL PRIMARY KEY,
    OwnerId             NVARCHAR(36)   NULL,
    Filename            NVARCHAR(500)  NOT NULL,
    FileSize            BIGINT         NOT NULL,
    FileType            NVARCHAR(255)  NOT NULL,
    StoragePath         NVARCHAR(1000) NOT NULL,
    Status              NVARCHAR(50)   NOT NULL DEFAULT 'PENDING',
    UploadDate          BIGINT         NOT NULL,
    FileExpiresAt       BIGINT         NOT NULL,
    DownloadsMax        INT            NOT NULL DEFAULT 1,
    DownloadsCurrent    INT            NOT NULL DEFAULT 0,
    PinCode             NVARCHAR(10)   NULL,
    DistributionGroupId INT            NULL,
    TTL                 DATETIME2      NOT NULL,

    CONSTRAINT FK_Files_Users  FOREIGN KEY (OwnerId)             REFERENCES Users(Id),
    CONSTRAINT FK_Files_Groups FOREIGN KEY (DistributionGroupId) REFERENCES [Groups](Id)
);
GO

CREATE INDEX IX_Files_OwnerId_UploadDate  ON Files (OwnerId, UploadDate);
CREATE INDEX IX_Files_Status              ON Files (Status);
CREATE INDEX IX_Files_DistributionGroupId ON Files (DistributionGroupId);
GO

CREATE TABLE DailyStats
(
    Date                 DATE   NOT NULL PRIMARY KEY,
    DailyUploads         INT    NOT NULL DEFAULT 0,
    DailyDownloads       INT    NOT NULL DEFAULT 0,
    TotalUploadedBytes   BIGINT NOT NULL DEFAULT 0,
    TotalDownloadedBytes BIGINT NOT NULL DEFAULT 0
);
GO

CREATE TABLE UserDailyStats
(
    Id                 INT          NOT NULL IDENTITY(1,1) PRIMARY KEY,
    UserId             NVARCHAR(36) NOT NULL,
    Date               DATE         NOT NULL,
    DailyUploads         INT          NOT NULL DEFAULT 0,
    DailyDownloads       INT          NOT NULL DEFAULT 0,
    TotalUploadedBytes   BIGINT       NOT NULL DEFAULT 0,
    TotalDownloadedBytes BIGINT       NOT NULL DEFAULT 0,

    CONSTRAINT FK_UserDailyStats_Users       FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE CASCADE,
    CONSTRAINT UQ_UserDailyStats_UserId_Date UNIQUE (UserId, Date)
);
GO

-- ============================================================
--  STORED PROCEDURES -- USERS
-- ============================================================

CREATE OR ALTER PROCEDURE sp_GetUserById
    @Id NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Users WHERE Id = @Id;
END
GO

CREATE OR ALTER PROCEDURE sp_GetUserByEmail
    @Email NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Users WHERE LOWER(Email) = LOWER(@Email);
END
GO

CREATE OR ALTER PROCEDURE sp_GetUserByRefreshToken
    @RefreshToken NVARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Users WHERE RefreshToken = @RefreshToken;
END
GO

CREATE OR ALTER PROCEDURE sp_EmailExists
    @Email NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT CAST(COUNT(1) AS BIT) AS [Exists]
    FROM Users
    WHERE LOWER(Email) = LOWER(@Email);
END
GO

CREATE OR ALTER PROCEDURE sp_InsertUser
    @Id                      NVARCHAR(36),
    @Email                   NVARCHAR(255),
    @Name                    NVARCHAR(255),
    @PasswordHash            NVARCHAR(500),
    @UserType                NVARCHAR(50),
    @EmailVerified           BIT,
    @VerificationCode        NVARCHAR(10),
    @VerificationCodeExpires DATETIME2,
    @IsActive                BIT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Users
        (Id, Email, Name, PasswordHash, UserType, EmailVerified,
         VerificationCode, VerificationCodeExpires, CreatedAt, UpdatedAt, IsActive)
    VALUES
        (@Id, @Email, @Name, @PasswordHash, @UserType, @EmailVerified,
         @VerificationCode, @VerificationCodeExpires, GETUTCDATE(), GETUTCDATE(), @IsActive);
END
GO

CREATE OR ALTER PROCEDURE sp_UpdateUser
    @Id                      NVARCHAR(36),
    @Email                   NVARCHAR(255),
    @Name                    NVARCHAR(255),
    @PasswordHash            NVARCHAR(500),
    @UserType                NVARCHAR(50),
    @EmailVerified           BIT,
    @VerificationCode        NVARCHAR(10),
    @VerificationCodeExpires DATETIME2,
    @IsActive                BIT,
    @RefreshToken            NVARCHAR(500),
    @RefreshTokenExpires     DATETIME2
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Users SET
        Email                   = @Email,
        Name                    = @Name,
        PasswordHash            = @PasswordHash,
        UserType                = @UserType,
        EmailVerified           = @EmailVerified,
        VerificationCode        = @VerificationCode,
        VerificationCodeExpires = @VerificationCodeExpires,
        IsActive                = @IsActive,
        RefreshToken            = @RefreshToken,
        RefreshTokenExpires     = @RefreshTokenExpires,
        UpdatedAt               = GETUTCDATE()
    WHERE Id = @Id;
END
GO

-- ============================================================
--  STORED PROCEDURES -- FILES
-- ============================================================

CREATE OR ALTER PROCEDURE sp_GetFileById
    @Id NVARCHAR(8)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Files WHERE Id = @Id;
END
GO

CREATE OR ALTER PROCEDURE sp_GetFileByIdWithOwner
    @Id NVARCHAR(8)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        f.*,
        u.Name  AS OwnerName,
        u.Email AS OwnerEmail,
        g.GroupName,
        g.Members AS GroupMembers
    FROM Files f
    LEFT JOIN Users    u ON f.OwnerId             = u.Id
    LEFT JOIN [Groups] g ON f.DistributionGroupId = g.Id
    WHERE f.Id = @Id;
END
GO

CREATE OR ALTER PROCEDURE sp_GetFilesByOwner
    @OwnerId NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT f.*, g.GroupName
    FROM Files f
    LEFT JOIN [Groups] g ON f.DistributionGroupId = g.Id
    WHERE f.OwnerId = @OwnerId
    ORDER BY f.UploadDate DESC;
END
GO

CREATE OR ALTER PROCEDURE sp_InsertFile
    @Id                  NVARCHAR(8),
    @OwnerId             NVARCHAR(36),
    @Filename            NVARCHAR(500),
    @FileSize            BIGINT,
    @FileType            NVARCHAR(255),
    @StoragePath         NVARCHAR(1000),
    @Status              NVARCHAR(50),
    @UploadDate          BIGINT,
    @FileExpiresAt       BIGINT,
    @DownloadsMax        INT,
    @DownloadsCurrent    INT,
    @PinCode             NVARCHAR(10),
    @DistributionGroupId INT,
    @TTL                 DATETIME2
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Files
        (Id, OwnerId, Filename, FileSize, FileType, StoragePath,
         Status, UploadDate, FileExpiresAt, DownloadsMax, DownloadsCurrent,
         PinCode, DistributionGroupId, TTL)
    VALUES
        (@Id, @OwnerId, @Filename, @FileSize, @FileType, @StoragePath,
         @Status, @UploadDate, @FileExpiresAt, @DownloadsMax, @DownloadsCurrent,
         @PinCode, @DistributionGroupId, @TTL);
END
GO

CREATE OR ALTER PROCEDURE sp_UpdateFile
    @Id               NVARCHAR(8),
    @Status           NVARCHAR(50),
    @DownloadsCurrent INT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Files SET
        Status           = @Status,
        DownloadsCurrent = @DownloadsCurrent
    WHERE Id = @Id;
END
GO

CREATE OR ALTER PROCEDURE sp_DeleteFile
    @Id      NVARCHAR(8),
    @OwnerId NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Files SET Status = 'CANCELED'
    WHERE Id = @Id AND OwnerId = @OwnerId;
    SELECT @@ROWCOUNT AS RowsAffected;
END
GO

CREATE OR ALTER PROCEDURE sp_DeleteFileFromDB
    @Id NVARCHAR(8)
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Files WHERE Id = @Id;
END
GO

CREATE OR ALTER PROCEDURE sp_GetExpiredFiles
    @CurrentUnixTime BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    -- Return Files that need physical file deletion OR full registry deletion
    SELECT *, 
           CASE 
             WHEN TTL < GETUTCDATE() THEN 'DELETE_REGISTRY'
             WHEN Status = 'ACTIVE' AND FileExpiresAt < @CurrentUnixTime THEN 'DELETE_FILE'
           END AS CleanupAction
    FROM Files
    WHERE (Status = 'ACTIVE' AND FileExpiresAt < @CurrentUnixTime)
       OR (TTL < GETUTCDATE());
END
GO

-- ============================================================
--  STORED PROCEDURES -- GROUPS
-- ============================================================

CREATE OR ALTER PROCEDURE sp_GetGroupsByOwner
    @OwnerId NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM [Groups]
    WHERE OwnerId = @OwnerId
    ORDER BY GroupName;
END
GO

CREATE OR ALTER PROCEDURE sp_GetGroupByOwnerAndName
    @OwnerId   NVARCHAR(36),
    @GroupName NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM [Groups]
    WHERE OwnerId = @OwnerId
      AND LOWER(GroupName) = LOWER(@GroupName);
END
GO

CREATE OR ALTER PROCEDURE sp_CountGroupsByOwner
    @OwnerId NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT COUNT(1) AS GroupCount
    FROM [Groups]
    WHERE OwnerId = @OwnerId;
END
GO

CREATE OR ALTER PROCEDURE sp_InsertGroup
    @OwnerId   NVARCHAR(36),
    @GroupName NVARCHAR(255),
    @Members   NVARCHAR(MAX),
    @UpdatedAt BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO [Groups] (OwnerId, GroupName, Members, UpdatedAt)
    VALUES (@OwnerId, @GroupName, @Members, @UpdatedAt);
END
GO

CREATE OR ALTER PROCEDURE sp_UpdateGroup
    @OwnerId   NVARCHAR(36),
    @GroupName NVARCHAR(255),
    @Members   NVARCHAR(MAX),
    @UpdatedAt BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE [Groups] SET
        Members   = @Members,
        UpdatedAt = @UpdatedAt
    WHERE OwnerId = @OwnerId
      AND LOWER(GroupName) = LOWER(@GroupName);
END
GO

CREATE OR ALTER PROCEDURE sp_DeleteGroup
    @OwnerId   NVARCHAR(36),
    @GroupName NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Unassign files before deleting the group to avoid foreign key constraints
    UPDATE Files SET DistributionGroupId = NULL
    WHERE DistributionGroupId IN (
        SELECT Id FROM [Groups] 
        WHERE OwnerId = @OwnerId AND LOWER(GroupName) = LOWER(@GroupName)
    );

    DELETE FROM [Groups]
    WHERE OwnerId = @OwnerId
      AND LOWER(GroupName) = LOWER(@GroupName);
      
    SELECT @@ROWCOUNT AS RowsAffected;
END
GO

-- ============================================================
--  STORED PROCEDURES -- STATS
-- ============================================================

CREATE OR ALTER PROCEDURE sp_GetGlobalDailyStats
    @FromDate DATE
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM DailyStats
    WHERE Date >= @FromDate
    ORDER BY Date;
END
GO

CREATE OR ALTER PROCEDURE sp_UpsertGlobalDailyStat
    @Date               DATE,
    @UploadDelta        INT,
    @DownloadDelta      INT,
    @UploadBytesDelta   BIGINT,
    @DownloadBytesDelta BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM DailyStats WHERE Date = @Date)
    BEGIN
        UPDATE DailyStats SET
            DailyUploads         = DailyUploads         + @UploadDelta,
            DailyDownloads       = DailyDownloads       + @DownloadDelta,
            TotalUploadedBytes   = TotalUploadedBytes   + @UploadBytesDelta,
            TotalDownloadedBytes = TotalDownloadedBytes + @DownloadBytesDelta
        WHERE Date = @Date;
    END
    ELSE
    BEGIN
        INSERT INTO DailyStats (Date, DailyUploads, DailyDownloads, TotalUploadedBytes, TotalDownloadedBytes)
        VALUES (@Date, @UploadDelta, @DownloadDelta, @UploadBytesDelta, @DownloadBytesDelta);
    END
END
GO

CREATE OR ALTER PROCEDURE sp_GetUserDailyStats
    @UserId   NVARCHAR(36),
    @FromDate DATE
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM UserDailyStats
    WHERE UserId = @UserId
      AND Date >= @FromDate
    ORDER BY Date;
END
GO

CREATE OR ALTER PROCEDURE sp_GetLifetimeUserStats
    @UserId NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        ISNULL(SUM(DailyUploads), 0)         AS TotalUploads,
        ISNULL(SUM(DailyDownloads), 0)       AS TotalDownloads,
        ISNULL(SUM(TotalUploadedBytes), 0)   AS TotalUploadTraffic,
        ISNULL(SUM(TotalDownloadedBytes), 0) AS TotalDownloadTraffic
    FROM UserDailyStats
    WHERE UserId = @UserId;
END
GO

CREATE OR ALTER PROCEDURE sp_UpsertUserDailyStat
    @UserId           NVARCHAR(36),
    @Date             DATE,
    @UploadDelta      INT,
    @DownloadDelta    INT,
    @UploadBytesDelta BIGINT,
    @DownloadBytesDelta BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM UserDailyStats WHERE UserId = @UserId AND Date = @Date)
    BEGIN
        UPDATE UserDailyStats SET
            DailyUploads         = DailyUploads         + @UploadDelta,
            DailyDownloads       = DailyDownloads       + @DownloadDelta,
            TotalUploadedBytes   = TotalUploadedBytes   + @UploadBytesDelta,
            TotalDownloadedBytes = TotalDownloadedBytes + @DownloadBytesDelta
        WHERE UserId = @UserId AND Date = @Date;
    END
    ELSE
    BEGIN
        INSERT INTO UserDailyStats (UserId, Date, DailyUploads, DailyDownloads, TotalUploadedBytes, TotalDownloadedBytes)
        VALUES (@UserId, @Date, @UploadDelta, @DownloadDelta, @UploadBytesDelta, @DownloadBytesDelta);
    END
END
GO
