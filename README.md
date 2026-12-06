# Morani — E-Commerce Web Application

A full-stack e-commerce application for handmade jewelry,
built with C# and ASP.NET Core (.NET 10).

The project focuses on backend development, REST API design,
database management, authentication, security and automated testing.

## Technologies

### Backend
- C#
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core
- Microsoft SQL Server
- ASP.NET Core Identity
- LINQ

### Frontend
- HTML5
- CSS3
- JavaScript
- Responsive Design

### Testing
- xUnit
- Moq
- EF Core InMemory

## Features

### Customer
- Product catalog
- Product details
- Shopping cart
- User registration and login
- Demo checkout
- Order history
- English and Georgian language support

### Administration
- Admin dashboard
- Product management (CRUD)
- Image upload and WebP conversion
- Order management
- Order status updates
- Role-based access control

### Security
- Cookie-based authentication
- Role-based authorization
- Password hashing
- Account lockout
- CSRF protection
- Rate limiting
- Security headers
- Server-side input validation
- Global exception handling
- User Secrets configuration

## Project Structure

```text
Morani/
├── Morani.API/
│   ├── Controllers/
│   ├── Models/
│   ├── Data/
│   ├── Migrations/
│   ├── wwwroot/
│   ├── Program.cs
│   └── appsettings.json
├── Morani.Tests/
│   ├── ProductTests.cs
│   ├── OrderTests.cs
│   └── OrderBusinessLogicTests.cs
├── Morani.API.slnx
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- .NET 10 SDK
- Visual Studio or another compatible IDE
- Microsoft SQL Server
- Entity Framework Core CLI tools

### Installation

Clone the repository:

```bash
git clone https://github.com/SHEICVALENIKI/Morani.git
cd Morani
```

Restore dependencies:

```bash
dotnet restore
```

Configure the database connection using User Secrets:

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "YOUR_CONNECTION_STRING" --project Morani.API
```

Apply database migrations:

```bash
dotnet ef database update --project Morani.API
```

Run the application in the Development environment:

```bash
dotnet run --project Morani.API --launch-profile https
```

Use the HTTPS URL displayed in the terminal.

## Automated Testing

The project includes 29 automated test cases covering:

- Product validation
- Order validation
- Price calculation
- Invalid quantities
- Duplicate products
- Non-existing products
- Order creation
- Initial order status
- Missing user identity

Run all tests:

```bash
dotnet test
```

## Project Status

The application is a portfolio project currently configured
for local development.

Payments are simulated. No real transactions are processed.

Cloud deployment is planned.

## Author

Ilia Gogokhia

GitHub: https://github.com/SHEICVALENIKI
