-- Run once in SSMS, connected to your local SQL Server instance.
-- Safe: creates a new database only if it does not already exist.
IF DB_ID(N'HCL_ECommerce_Day1') IS NULL
BEGIN
    CREATE DATABASE [HCL_ECommerce_Day1];
END;
GO
-- Do not manually create tables: EF Core InitialCreate migration owns the schema.
