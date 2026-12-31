-- ============================================================================
-- Migration: 001_create_items_table.sql
-- Descripción: Crea la tabla dbo.Items para el módulo de referencia CRUD.
-- Script idempotente (puede ejecutarse múltiples veces de forma segura).
-- ============================================================================

IF OBJECT_ID(N'dbo.Items', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Items (
        Id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        Name NVARCHAR(120) NOT NULL,
        Description NVARCHAR(500) NULL,
        Status NVARCHAR(20) NOT NULL
            CONSTRAINT DF_Items_Status DEFAULT (N'active')
            CONSTRAINT CK_Items_Status CHECK (Status IN (N'active', N'inactive')),
        CreatedAt DATETIME2 NOT NULL
            CONSTRAINT DF_Items_CreatedAt DEFAULT (SYSUTCDATETIME()),
        UpdatedAt DATETIME2 NOT NULL
            CONSTRAINT DF_Items_UpdatedAt DEFAULT (SYSUTCDATETIME())
    );
END;
GO
