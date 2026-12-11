using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using ECommerce.API.Middleware;
using Xunit;

public class GlobalExceptionHandlerTests
{
    [Fact]
    public async Task UnexpectedError_ShouldHideInternalDetails()
    {
        using var services = new ServiceCollection()
            .AddOptions()
            .BuildServiceProvider();

        var handler = new GlobalExceptionHandler(
            NullLogger<GlobalExceptionHandler>.Instance);

        var context = new DefaultHttpContext();

        context.RequestServices = services;

        context.Response.Body = new MemoryStream();

        bool handled = await handler.TryHandleAsync(
            context,
            new Exception("Private database information"),
            CancellationToken.None);

        Assert.True(handled);

        Assert.Equal(500, context.Response.StatusCode);

        context.Response.Body.Position = 0;

        using var reader = new StreamReader(
            context.Response.Body);

        var body = await reader.ReadToEndAsync();

        Assert.Contains(
            "An unexpected error occurred.", body);

        Assert.DoesNotContain(
            "Private database information", body);
    }
}