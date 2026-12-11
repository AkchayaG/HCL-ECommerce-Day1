using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<Inventory> Inventories => Set<Inventory>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<ShopOrder> Orders => Set<ShopOrder>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Name).IsRequired().HasMaxLength(100);
            entity.HasIndex(c => c.Name).IsUnique();
            entity.HasData(new Category { Id = 1, Name = "Electronics" },
                new Category { Id = 2, Name = "Accessories" });
        });
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Name).IsRequired().HasMaxLength(100);
            entity.Property(u => u.Email).IsRequired().HasMaxLength(256);
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.PasswordHash).IsRequired().HasMaxLength(500);
            entity.Property(u => u.Role).IsRequired().HasMaxLength(20);
            entity.ToTable("Users", table =>table.HasCheckConstraint("CK_Users_Role","[Role] IN ('Admin', 'Customer')"));
        });
        modelBuilder.Entity<Cart>(entity =>
{
    entity.HasKey(c => c.Id);

    entity.HasIndex(c => c.UserId).IsUnique();

    entity.HasOne(c => c.User)
        .WithMany()
        .HasForeignKey(c => c.UserId)
        .OnDelete(DeleteBehavior.Cascade);
});
modelBuilder.Entity<ShopOrder>(entity =>
{
    entity.HasKey(o => o.Id);

    entity.Property(o => o.Address)
        .IsRequired().HasMaxLength(500);

    entity.Property(o => o.Phone)
        .IsRequired().HasMaxLength(20);

    entity.Property(o => o.Notes)
        .HasMaxLength(500);

    entity.Property(o => o.Status)
        .IsRequired().HasMaxLength(30);

    entity.Property(o => o.TotalAmount)
        .HasPrecision(28, 2);

    entity.HasOne(o => o.User)
        .WithMany()
        .HasForeignKey(o => o.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.HasIndex(o => new { o.UserId, o.OrderDate });

    entity.ToTable("Orders", table =>
        table.HasCheckConstraint(
            "CK_Orders_Total", "[TotalAmount] >= 0"));
});

modelBuilder.Entity<OrderItem>(entity =>
{
    entity.HasKey(i => i.Id);

    entity.Property(i => i.ProductName)
        .IsRequired().HasMaxLength(150);

    entity.Property(i => i.Price)
        .HasPrecision(12, 2);

    entity.HasOne(i => i.Order)
        .WithMany(o => o.Items)
        .HasForeignKey(i => i.OrderId);

    entity.HasOne(i => i.Product)
        .WithMany()
        .HasForeignKey(i => i.ProductId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.ToTable("OrderItems", table =>
        table.HasCheckConstraint(
            "CK_OrderItems_Valid",
            "[Quantity] > 0 AND [Price] >= 0"));
});

modelBuilder.Entity<Payment>(entity =>
{
    entity.HasKey(p => p.Id);

    entity.Property(p => p.Amount)
        .HasPrecision(28, 2);

    entity.Property(p => p.Method)
        .IsRequired().HasMaxLength(30);

    entity.Property(p => p.Status)
        .IsRequired().HasMaxLength(30);

    entity.HasOne(p => p.Order)
        .WithOne(o => o.Payment)
        .HasForeignKey<Payment>(p => p.OrderId);
});
modelBuilder.Entity<CartItem>(entity =>
{
    entity.HasKey(i => i.Id);

    entity.HasIndex(i => new
    {
        i.CartId,
        i.ProductId
    }).IsUnique();

    entity.HasOne(i => i.Cart)
        .WithMany(c => c.Items)
        .HasForeignKey(i => i.CartId);

    entity.HasOne(i => i.Product)
        .WithMany()
        .HasForeignKey(i => i.ProductId)
        .OnDelete(DeleteBehavior.Cascade);

    entity.ToTable("CartItems", table =>
    {
        table.HasCheckConstraint(
            "CK_CartItems_Quantity",
            "[Quantity] > 0");
    });
});
modelBuilder.Entity<Inventory>(entity =>
{
    entity.HasKey(i => i.Id);

    entity.Property(i => i.Reason)
        .IsRequired()
        .HasMaxLength(200);

    entity.HasOne(i => i.Product)
        .WithMany()
        .HasForeignKey(i => i.ProductId)
        .OnDelete(DeleteBehavior.Restrict);

    entity.HasIndex(i => new
    {
        i.ProductId,
        i.UpdatedAt
    });

    entity.ToTable("Inventory", table =>
    {
        table.HasCheckConstraint(
            "CK_Inventory_Stock",
            "[PreviousStock] >= 0 AND " +
            "[CurrentStock] >= 0 AND " +
            "[QuantityChanged] <> 0 AND " +
            "CAST([PreviousStock] AS bigint) + " +
            "[QuantityChanged] = [CurrentStock]");
    });
});
        modelBuilder.Entity<Product>(entity =>
        {
            entity.ToTable("Products", table =>
            {
                table.HasCheckConstraint("CK_Products_Price", "[Price] >= 0");
                table.HasCheckConstraint("CK_Products_Stock", "[Stock] >= 0");
            });
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Name).IsRequired().HasMaxLength(150);
            entity.Property(p => p.Price).HasPrecision(12, 2);
            entity.HasOne(p => p.Category).WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId).OnDelete(DeleteBehavior.Restrict);
            entity.HasData(
                new { Id = 1, Name = "Wireless Headphones", Price = 1499m, Stock = 15, CategoryId = 1 },
                new { Id = 2, Name = "Smart Watch", Price = 2499m, Stock = 8, CategoryId = 1 },
                new { Id = 3, Name = "Laptop Backpack", Price = 899m, Stock = 20, CategoryId = 2 });
        });
    }
}
