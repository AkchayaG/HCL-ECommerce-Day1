# Day 1 ER diagram

```mermaid
erDiagram
    Categories ||--o{ Products : contains
    Categories {
        int Id PK
        nvarchar Name UK
    }
    Products {
        int Id PK
        nvarchar Name
        decimal Price
        int Stock
        int CategoryId FK
    }
```

One category may have many products. Each product belongs to one category.
The category name is stored once, rather than repeated in Products. Each column stores a single value (1NF); each table has a single-column key (2NF); category details are in their own table rather than transitively dependent on Product Id (3NF for this simple schema).
Constraints: PK, FK, unique category name, NOT NULL, price and stock >= 0. Deleting a referenced category is restricted.
