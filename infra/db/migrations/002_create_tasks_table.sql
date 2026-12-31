-- ============================================================================
-- Migration: 002_create_tasks_table.sql
-- Descripción: Crea la tabla dbo.Tasks e índice para filtros por estado/prioridad.
-- Script idempotente (puede ejecutarse múltiples veces de forma segura).
-- ============================================================================

IF OBJECT_ID(N'dbo.Tasks', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Tasks (
        Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        Title NVARCHAR(150) NOT NULL,
        Description NVARCHAR(1000) NULL,
        Priority NVARCHAR(20) NOT NULL
            CONSTRAINT DF_Tasks_Priority DEFAULT (N'medium')
            CONSTRAINT CK_Tasks_Priority CHECK (Priority IN (N'low', N'medium', N'high')),
        Status NVARCHAR(20) NOT NULL
            CONSTRAINT DF_Tasks_Status DEFAULT (N'todo')
            CONSTRAINT CK_Tasks_Status CHECK (Status IN (N'todo', N'in_progress', N'done')),
        DueDate DATE NULL,
        CreatedAt DATETIME2 NOT NULL
            CONSTRAINT DF_Tasks_CreatedAt DEFAULT (SYSUTCDATETIME()),
        UpdatedAt DATETIME2 NOT NULL
            CONSTRAINT DF_Tasks_UpdatedAt DEFAULT (SYSUTCDATETIME())
    );
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = N'IX_Tasks_Status_Priority'
      AND object_id = OBJECT_ID(N'dbo.Tasks')
)
BEGIN
    CREATE INDEX IX_Tasks_Status_Priority
        ON dbo.Tasks (Status, Priority);
END;
GO
