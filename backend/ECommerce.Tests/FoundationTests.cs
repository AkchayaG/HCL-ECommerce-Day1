using ECommerce.API.Data;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using Xunit;

namespace ECommerce.Tests;

public class FoundationTests
{
    private static AppDbContext CreateInMemory() => new(new DbContextOptionsBuilder<AppDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    [Fact]
    public async Task DbContext_CanConnect_ToInMemoryStore()
    {
        await using var db = CreateInMemory();
        Assert.True(await db.Database.CanConnectAsync());
    }

    [Fact]
    public void DbContext_ConfiguresProductForeignKeyAndPrimaryKey()
    {
        using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlServer("Server=localhost;Database=NotAccessed;Trusted_Connection=True;TrustServerCertificate=True").Options);
        var product = db.Model.FindEntityType(typeof(Product))!;
        Assert.Equal("Id", Assert.Single(product.FindPrimaryKey()!.Properties).Name);
        var fk = Assert.Single(product.GetForeignKeys());
        Assert.Equal("CategoryId", Assert.Single(fk.Properties).Name);
        Assert.Equal(typeof(Category), fk.PrincipalEntityType.ClrType);
        Assert.Equal(12, product.FindProperty("Price")!.GetPrecision());
    }

    [Fact]
    public async Task CatalogService_ReturnsSeededProductsAndCategories()
    {
        await using var db = CreateInMemory();
        await db.Database.EnsureCreatedAsync();
        var service = new CatalogService(db);
        var products = await service.GetProductsAsync();
        var categories = await service.GetCategoriesAsync();
        Assert.Equal(3, products.Count);
        Assert.Equal("Electronics", products[0].CategoryName);
        Assert.Equal(1499m, products[0].Price);
        Assert.Equal(2, categories.Count);
    }

    [Fact]
    public async Task CatalogService_ReturnsEmptyList_WhenNoData()
    {
        await using var db = CreateInMemory();
        var service = new CatalogService(db);
        Assert.Empty(await service.GetProductsAsync());
    }

    [Fact]
    [Trait("Category", "SqlServer")]
    public async Task SqlServer_ConnectionAndMigratedTablesAreAvailable()
    {
        using var config = JsonDocument.Parse(await File.ReadAllTextAsync(Path.Combine(AppContext.BaseDirectory, "api-appsettings.json")));
        var connection = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
            ?? config.RootElement.GetProperty("ConnectionStrings").GetProperty("DefaultConnection").GetString();
        await using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(connection!).Options);
        Assert.True(await db.Database.CanConnectAsync());
        Assert.True(await db.Products.AnyAsync());
        Assert.True(await db.Categories.AnyAsync());
    }
}
