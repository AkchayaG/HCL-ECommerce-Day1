using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;

namespace ECommerce.API.Middleware;

public class GlobalExceptionHandler(
    ILogger<GlobalExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext context,
        Exception exception,
        CancellationToken cancellationToken)
    {
        int statusCode = 500;

        string message =
            "An unexpected error occurred.";

        if (exception is DbUpdateConcurrencyException)
        {
            statusCode = 409;
            message = "Data changed. Refresh and try again.";
        }
        else if (exception is DbUpdateException dbError &&
                 dbError.InnerException is SqlException sql &&
                 sql.Number is 2601 or 2627 or 547)
        {
            statusCode = 409;
            message = "The operation conflicts with existing data.";
        }
        else if (exception is SqlException { Number: 1205 } ||
                 exception.InnerException is SqlException { Number: 1205 })
        {
            statusCode = 409;
            message = "A concurrent update occurred. Refresh and try again.";
        }

        logger.LogError(
            exception,
            "Request failed. TraceId: {TraceId}",
            context.TraceIdentifier);

        context.Response.StatusCode = statusCode;

        await context.Response.WriteAsJsonAsync(
            new ProblemDetails
            {
                Status = statusCode,
                Title = message,

                Extensions =
                {
                    ["traceId"] = context.TraceIdentifier,
                    ["message"] = message
                }
            },
            cancellationToken);

        return true;
    }
}