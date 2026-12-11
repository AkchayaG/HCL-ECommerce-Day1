using System.Net;
using System.Net.Http;
using System.Net.Http.Json;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

public class ApiIntegrationTests
    : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient client;

    public ApiIntegrationTests(
        WebApplicationFactory<Program> factory)
    {
        client = factory.CreateClient(
            new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
    }

    [Fact]
    public async Task ProductsApi_ShouldReturnSuccess()
    {
        var response = await client.GetAsync(
            "/api/products");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Fact]
    public async Task CategoriesApi_ShouldReturnSuccess()
    {
        var response = await client.GetAsync(
            "/api/categories");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Fact]
    public async Task Dashboard_WithoutToken_ShouldBeUnauthorized()
    {
        var response = await client.GetAsync(
            "/api/admin/dashboard");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    public async Task Cart_WithoutToken_ShouldBeUnauthorized()
    {
        var response = await client.GetAsync(
            "/api/cart");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    public async Task InvalidToken_ShouldBeRejected()
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            "/api/admin/inventory");

        request.Headers.Authorization =
            new AuthenticationHeaderValue(
                "Bearer", "invalid-token");

        var response = await client.SendAsync(request);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    public async Task InvalidRegistration_ShouldReturnBadRequest()
    {
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new
            {
                name = "",
                email = "",
                password = ""
            });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);
    }

    [Fact]
    public async Task UnknownEndpoint_ShouldReturnNotFound()
    {
        var response = await client.GetAsync(
            "/api/unknown-endpoint");

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);
    }

    [Theory]
    [InlineData("http://localhost:4200", true)]
    [InlineData("https://example.invalid", false)]
    public async Task Cors_ShouldAllowOnlyConfiguredOrigin(
        string origin, bool allowed)
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Options,
            "/api/products");

        request.Headers.Add("Origin", origin);

        request.Headers.Add(
            "Access-Control-Request-Method", "GET");

        var response = await client.SendAsync(request);

        bool hasOrigin = response.Headers.TryGetValues(
            "Access-Control-Allow-Origin",
            out var values);

        Assert.Equal(allowed, hasOrigin);

        if (allowed)
            Assert.Contains(origin, values!);
    }
}