using System.ComponentModel.DataAnnotations;
using Morani.API.Controllers;
using Xunit;

namespace Morani.Tests;

public class OrderTests
{
    private CreateOrderRequest CreateValidOrder()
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
                    ProductId = 1,
                    Quantity = 2
                }
            }
        };
    }

    private bool IsValid(object model)
    {
        return Validator.TryValidateObject(
            model,
            new ValidationContext(model),
            new List<ValidationResult>(),
            true);
    }

    [Fact]
    public void ValidOrder_ShouldPassValidation()
    {
        var order = CreateValidOrder();

        Assert.True(IsValid(order));
        Assert.All(order.Items, item =>
            Assert.True(IsValid(item)));
    }

    [Fact]
    public void EmptyName_ShouldFailValidation()
    {
        var order = CreateValidOrder();
        order.FullName = "";

        Assert.False(IsValid(order));
    }

    [Theory]
    [InlineData("abc")]
    [InlineData("123")]
    [InlineData("")]
    public void InvalidPhone_ShouldFailValidation(string phone)
    {
        var order = CreateValidOrder();
        order.Phone = phone;

        Assert.False(IsValid(order));
    }

    [Fact]
    public void InvalidAddress_ShouldFailValidation()
    {
        var order = CreateValidOrder();
        order.Address = "123";

        Assert.False(IsValid(order));
    }

    [Fact]
    public void EmptyOrder_ShouldFailValidation()
    {
        var order = CreateValidOrder();
        order.Items.Clear();

        Assert.False(IsValid(order));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(101)]
    public void InvalidQuantity_ShouldFailValidation(int quantity)
    {
        var item = new CreateOrderItemRequest
        {
            ProductId = 1,
            Quantity = quantity
        };

        Assert.False(IsValid(item));
    }

    [Fact]
    public void InvalidProductId_ShouldFailValidation()
    {
        var item = new CreateOrderItemRequest
        {
            ProductId = 0,
            Quantity = 1
        };

        Assert.False(IsValid(item));
    }
}