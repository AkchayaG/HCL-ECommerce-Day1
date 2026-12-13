# ShopBase — HCL .NET Full Stack E-Commerce Application

## Project Overview

ShopBase is a full-stack E-Commerce application developed as part of the HCL .NET Full Stack Revision Program from 06/12/2026 to 13/12/2026.

The application provides separate Admin and Customer portals with authentication, product management, shopping cart, order processing, simulated payments and inventory management.

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | Angular 21, TypeScript, HTML, CSS |
| Backend | ASP.NET Core Web API (.NET 10) |
| Database | Microsoft SQL Server |
| ORM | Entity Framework Core |
| Authentication | JWT and Password Hashing |
| Backend Testing | xUnit, WebApplicationFactory |
| Frontend Testing | Vitest, Angular TestBed |
| Version Control | Git and GitHub |
| Development Tools | VS Code, SSMS |

## Project Architecture

User → Angular Frontend → REST API → Services → Entity Framework Core → SQL Server

## Admin Features

- Secure login and logout
- Role-based Admin portal
- Admin dashboard
- Product creation, viewing, updating and deletion
- Category management
- Inventory management
- Stock adjustment
- Stock adjustment history
- Dashboard statistics

## Customer Features

- User registration and login
- Product browsing
- Product search and filtering
- Add to Cart
- Shopping cart management
- Quantity updates and automatic price calculation
- Checkout and form validation
- Cash on Delivery
- Simulated card payment
- Order placement and history
- Order cancellation and stock restoration

## Security Features

- JWT authentication
- Role-based authorization
- Password hashing
- Angular route guards
- HTTP authentication interceptor
- CORS configuration
- Input validation
- Global exception handling
- Request logging
- Dependency vulnerability review

## User Interface Features

- Responsive layout
- Separate Admin and Customer navigation
- Username display after login
- Logout dropdown
- Automatic Login and Register button visibility
- Active navigation highlighting
- Loading indicators
- User-friendly error messages
- Common shopping cart integration

## Day-Wise Development

| Day | Date | Implementation |
|---|---|---|
| Day 1 | 06/12/2026 | Project setup, database design, EF Core and integration |
| Day 2 | 07/12/2026 | Product and Category CRUD operations |
| Day 3 | 08/12/2026 | Registration, Login, JWT and role-based authorization |
| Day 4 | 09/12/2026 | Product search, filtering and shopping cart |
| Day 5 | 10/12/2026 | Checkout, orders, simulated payment and cancellation |
| Day 6 | 11/12/2026 | Admin dashboard, inventory and Angular Signals |
| Day 7 | 12/12/2026 | Error handling, logging, integration testing and security improvements |
| Day 8 | 13/12/2026 | Database backup, responsive UI improvements, final testing and documentation |

## Database Tables

- Users
- Categories
- Products
- Carts
- CartItems
- Orders
- OrderItems
- Payments
- Inventory
- EF Core Migration History

## System Requirements

- Windows
- Visual Studio Code
- .NET SDK 10
- SQL Server and SSMS
- Node.js 24 LTS
- npm
- Git

## Database Configuration

Database Name: HCL_ECommerce_Day1

SQL Server Instance: .\SQLEXPRESS

Configure the DefaultConnection in backend/ECommerce.API/appsettings.json according to the local SQL Server instance.

Configure the JWT signing key using .NET User Secrets for local development. Do not commit passwords or secret keys to GitHub.

Use the existing EF Core migrations to update the database. Do not recreate migrations unnecessarily.

## Running the Backend

Open PowerShell from the project root and execute:

`dotnet tool restore`

`dotnet restore backend/ECommerce.API/ECommerce.API.csproj`

`dotnet ef database update --project backend/ECommerce.API`

`dotnet run --project backend/ECommerce.API --no-launch-profile -- --urls http://localhost:5050 --environment Development`

Backend URL: http://localhost:5050

API Documentation: http://localhost:5050/openapi/v1.json

## Running the Frontend

Open another terminal from the project root.

`cd frontend`

`npx.cmd --yes --package=node@24 --package=npm@11 -c "npm ci"`

`npx.cmd --yes --package=node@24 --package=npm@11 -c "npm start"`

Frontend URL: http://localhost:4200

## Backend Testing

From the project root:

`dotnet test backend/ECommerce.Tests/ECommerce.Tests.csproj`

For code coverage, ensure coverlet.collector is installed:

`dotnet test backend/ECommerce.Tests/ECommerce.Tests.csproj --collect:"XPlat Code Coverage"`

## Frontend Testing

From the frontend directory:

`npx.cmd --yes --package=node@24 --package=npm@11 -c "npm test"`

## Frontend Code Coverage

`npx.cmd --yes --package=node@24 --package=npm@11 -c "npm test -- --coverage"`

## Build Commands

Backend Release Build:

`dotnet build backend/ECommerce.API/ECommerce.API.csproj -c Release`

Backend Publish:

`dotnet publish backend/ECommerce.API/ECommerce.API.csproj -c Release`

Frontend Production Build:

`npx.cmd --yes --package=node@24 --package=npm@11 -c "npm run build"`

## Verified Testing Results

| Test | Result |
|---|---|
| Backend xUnit Tests | 23 Passed – Previous Verified Run |
| Frontend Vitest Tests | 20 Passed |
| Total Verified Tests | 43 |
| Failed Tests | 0 |
| Frontend Test Files | 8 Passed |
| Frontend Statement Coverage | 70.41% |
| Frontend Branch Coverage | 73.48% |
| Frontend Function Coverage | 52.63% |
| Frontend Line Coverage | 65.11% |
| Frontend Production Build | Successful |
| Database Integrity Check | Completed |
| Database Backup | Created |
| Frontend Production Dependency Audit | 0 Reported Vulnerabilities |

## Security Verification

Frontend production dependencies:

`npx.cmd --yes --package=node@24 --package=npm@11 -c "npm audit --omit=dev"`

Backend dependencies:

`dotnet list backend/ECommerce.API/ECommerce.API.csproj package --vulnerable --include-transitive`

## GitHub Repository

https://github.com/AkchayaG/HCL-ECommerce-Day1

The project follows feature-wise development using Git branches, commits and pull requests.

## Troubleshooting

- SQL connection error: Verify the SQL Server instance and connection string.
- API connection error: Confirm that the backend is running on port 5050.
- Angular connection error: Confirm that the frontend is running on port 4200.
- Login error: Check the registered email and password.
- JWT configuration error: Verify the local secret configuration.
- Port conflict: Stop the existing application before restarting.

## Project Limitations

- Card payment is simulated and does not process real transactions.
- The application uses local development configuration.
- A zero production npm audit result does not guarantee complete application security.
- Development dependency vulnerabilities require further review.
- Final backend coverage and transaction rollback verification require confirmation.

## Conclusion

ShopBase demonstrates full-stack application development using Angular, ASP.NET Core Web API and SQL Server.

Through this project, I gained practical knowledge of database design, REST APIs, authentication, CRUD operations, shopping cart management, order processing, inventory management, automated testing, debugging and GitHub version control.

Developed as part of the HCL .NET Full Stack Revision Program.
