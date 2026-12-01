-- =============================================
-- CONECTA - Database Setup Script
-- Run once before starting the application
-- =============================================

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'conecta')
BEGIN
    CREATE DATABASE conecta;
END
GO

USE conecta;
GO

-- Hibernate (ddl-auto=update) will auto-create all tables.
-- This script only ensures the database exists.
