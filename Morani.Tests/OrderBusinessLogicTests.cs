using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using Morani.API.Controllers;
using Morani.API.Data;
using Morani.API.Models;
using System.Security.Claims;
using Xunit;

namespace Morani.Tests;

public class OrderBusinessLogicTests
{
    private ApplicationDbContext CreateDatabase()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new ApplicationDbContext(options);
    }

    private OrdersController CreateController(
        ApplicationDbContext context,
        string? userId = "test-user")
    {
        var userStore = new Mock<IUserStore<IdentityUser>>();

        var userManager = new Mock<UserManager<IdentityUser>>(
            userStore.Object,
            null, null, null, null,
            null, null, null, null);

        userManager
            .Setup(manager => manager.GetUserId(
                It.IsAny<ClaimsPrincipal>()))
            .Returns(userId);

        return new OrdersController(context, userManager.Object)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext()
            }
        };
    }

    private async Task AddProduct(
        ApplicationDbContext context,
        int id = 1,
        decimal price = 40)
    {
        context.Products.Add(new Product
        {
            Id = id,
            Name = "Desert Sun",
            Description = "Handmade earrings",
            DescriptionGeorgian = "ხელნაკეთი საყურე",
            Price = price,
            Category = "Earrings",
            ImageUrl = "/images/products/desert-sun-1.webp",
            DisplayOrder = id
        });

        await context.SaveChangesAsync();
    }

    private CreateOrderRequest CreateRequest(
        int productId = 1,
        int quantity = 2)
    {
        return new CreateOrderRequest
        {
            FullName = "Test User",
            Phone = "555123456",
            City = "Tbilisi",
            Address = "Rustaveli Avenue 10",
            Items = new List<CreateOrderItemRequest>
            {
                new CreateOrderItemRequest
                {
                    ProductId = productId,
                    Quantity = quantity
                }
            }
        };
    }

    [Fact]
    public async Task CreateOrder_ShouldCalculateCorrectTotal()
    {
        using var context = CreateDatabase();

        await AddProduct(context, 1, 40);
        await AddProduct(context, 2, 55);

        var controller = CreateController(context);
        var request = CreateRequest(1, 2);

        request.Items.Add(new CreateOrderItemRequest
        {
            ProductId = 2,
            Quantity = 3
        });

        var result = await controller.CreateOrder(request);

        Assert.IsType<OkObjectResult>(result);

        var order = await context.Orders.SingleAsync();

        Assert.Equal(245m, order.TotalPrice);
    }

    [Fact]
    public async Task NonExistingProduct_ShouldReturnBadRequest()
    {
        using var context = CreateDatabase();

        var controller = CreateController(context);
        var request = CreateRequest(999);

        var result = await controller.CreateOrder(request);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Orders);
    }

    [Fact]
    public async Task DuplicateProducts_ShouldReturnBadRequest()
    {
        using var context = CreateDatabase();

        await AddProduct(context);

        var controller = CreateController(context);
        var request = CreateRequest();

        request.Items.Add(new CreateOrderItemRequest
        {
            ProductId = 1,
            Quantity = 1
        });

        var result = await controller.CreateOrder(request);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Orders);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(101)]
    public async Task InvalidQuantity_ShouldReturnBadRequest(
        int quantity)
    {
        using var context = CreateDatabase();

        await AddProduct(context);

        var controller = CreateController(context);
        var request = CreateRequest(1, quantity);

        var result = await controller.CreateOrder(request);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Orders);
    }

    [Fact]
    public async Task MissingUserId_ShouldReturnUnauthorized()
    {
        using var context = CreateDatabase();

        var controller = CreateController(context, null);

        var result = await controller.CreateOrder(CreateRequest());

        Assert.IsType<UnauthorizedResult>(result);
        Assert.Empty(context.Orders);
    }

    [Fact]
    public async Task NewOrder_ShouldHaveCorrectInitialStatus()
    {
        using var context = CreateDatabase();

        await AddProduct(context);

        var controller = CreateController(context);

        var result = await controller.CreateOrder(CreateRequest());

        Assert.IsType<OkObjectResult>(result);

        var order = await context.Orders.SingleAsync();

        Assert.Equal("Pending", order.Status);
        Assert.Equal("Demo", order.PaymentStatus);
        Assert.Equal("test-user", order.UserId);
    }

    [Fact]
    public async Task Order_ShouldUsePriceFromDatabase()
    {
        using var context = CreateDatabase();

        await AddProduct(context, 1, 55);

        var controller = CreateController(context);
        var request = CreateRequest(1, 3);

        var result = await controller.CreateOrder(request);

        Assert.IsType<OkObjectResult>(result);

        var order = await context.Orders
            .Include(o => o.Items)
            .SingleAsync();

        var item = Assert.Single(order.Items);

        Assert.Equal(55m, item.UnitPrice);
        Assert.Equal(3, item.Quantity);
        Assert.Equal(165m, order.TotalPrice);
    }

    [Fact]
    public async Task EmptyBag_ShouldReturnBadRequest()
    {
        using var context = CreateDatabase();

        var controller = CreateController(context);
        var request = CreateRequest();

        request.Items.Clear();

        var result = await controller.CreateOrder(request);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Orders);
    }
}