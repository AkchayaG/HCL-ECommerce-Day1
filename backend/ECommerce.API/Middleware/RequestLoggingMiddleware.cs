using System.Diagnostics;

namespace ECommerce.API.Middleware;

public class RequestLoggingMiddleware(
    RequestDelegate next,
    ILogger<RequestLoggingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var timer = Stopwatch.StartNew();

        try
        {
            await next(context);
        }
        finally
        {
            timer.Stop();

            logger.LogInformation(
                "HTTP {Method} {Endpoint} returned {StatusCode} in {Elapsed} ms",
                context.Request.Method,
                context.GetEndpoint()?.DisplayName ?? "Unmatched endpoint",
                context.Response.StatusCode,
                timer.ElapsedMilliseconds);
        }
    }
}