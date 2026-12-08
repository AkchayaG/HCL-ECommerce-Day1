# Day 1 – quick revision

| Concept | Simple explanation | Example in this project |
|---|---|---|
| Primary key | Uniquely identifies a row | Category.Id |
| Foreign key | Links one table to another | Product.CategoryId |
| Normalization | Reduces duplication and update problems | Separate Categories and Products |
| Constraint | Restricts invalid data | Price >= 0 |
| Web API | HTTP endpoints serving application data | GET /api/products |
| Entity | C# class mapped to a table | Product.cs |
| DbContext | EF Core session for database access | AppDbContext |
| Migration | Versioned schema change | InitialCreate generated with EF CLI |
| Dependency injection | Supplies dependencies instead of constructing them manually | ICatalogService injected into controller |
| Standalone component | Angular component declares its own imports | HomeComponent |
| Routing | Maps URL paths to components | app.routes.ts |
| Interpolation | Displays a value | {{title}} |
| Property binding | Sets a DOM property | [disabled] |
| Event binding | Handles events | (click) |
| Two-way binding | Keeps input and component value synchronized | [(ngModel)] |
| ngOnInit | Runs when a component initializes | Calls refresh/load |
| xUnit | .NET test framework | FoundationTests.cs |
| Vitest | JavaScript/TypeScript test runner | *.spec.ts |
| TestBed | Angular testing environment | HomeComponent tests |

Practice explaining Angular → HTTP → controller → service → EF Core → SQL Server → JSON → Angular UI.
