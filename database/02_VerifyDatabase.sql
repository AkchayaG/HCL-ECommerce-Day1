-- Run AFTER the EF migration succeeds.
USE [HCL_ECommerce_Day1];
GO
SELECT * FROM dbo.Categories;
SELECT * FROM dbo.Products;
SELECT p.Id, p.Name, p.Price, p.Stock, c.Name AS CategoryName
FROM dbo.Products p INNER JOIN dbo.Categories c ON p.CategoryId = c.Id;
SELECT * FROM dbo.__EFMigrationsHistory;
EXEC sp_help 'dbo.Products';
