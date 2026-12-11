using ECommerce.API.Services;
using Xunit;

public class InventoryRulesTests
{
    [Fact]
    public void AddStockTest()
    {
        Assert.True(InventoryRules.CanAdjust(10, 5));
    }

    [Fact]
    public void RemoveStockTest()
    {
        Assert.True(InventoryRules.CanAdjust(10, -5));
    }

    [Fact]
    public void NegativeStockTest()
    {
        Assert.False(InventoryRules.CanAdjust(5, -10));
    }

    [Fact]
    public void ZeroAdjustmentTest()
    {
        Assert.False(InventoryRules.CanAdjust(10, 0));
    }

    [Fact]
    public void LowStockTest()
    {
        Assert.Equal("Low Stock", InventoryRules.GetStatus(5));
    }

    [Fact]
    public void OutOfStockTest()
    {
        Assert.Equal("Out of Stock", InventoryRules.GetStatus(0));
    }

    [Fact]
    public void AvailableStockTest()
    {
        Assert.Equal("In Stock", InventoryRules.GetStatus(10));
    }

    [Fact]
    public void OverflowTest()
    {
        Assert.False(InventoryRules.CanAdjust(int.MaxValue, 1));
    }
}