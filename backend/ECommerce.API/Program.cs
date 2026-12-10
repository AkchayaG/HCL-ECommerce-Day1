using ECommerce.API.Data;
using ECommerce.API.Services;
using Microsoft.EntityFrameworkCore;
using ECommerce.API.Repositories;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<ICatalogRepository, CatalogRepository>();

builder.Services.AddScoped<CatalogManagementService>();
builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddScoped<ICatalogService, CatalogService>();
builder.Services.AddCors(options => options.AddPolicy("AngularLocal", policy =>
    policy.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
if (app.Environment.IsDevelopment()) app.MapOpenApi();
app.UseCors("AngularLocal");
app.MapControllers();
app.Run();
