namespace ECommerce.API.DTOs;

public record ProductResponse(int Id, string Name, decimal Price, int Stock, int CategoryId, string CategoryName);
public record CategoryResponse(int Id, string Name);
