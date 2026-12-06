using System.ComponentModel.DataAnnotations;
using Morani.API.Models;
using Xunit;

namespace Morani.Tests;

public class ProductTests
{
    private Product CreateValidProduct()
    {
        return new Product
        {
            Name = "Desert Sun",
            Description = "Handmade earrings",
            DescriptionGeorgian = "ხელნაკეთი საყურე",
            Price = 40,
            Category = "Earrings",
            ImageUrl = "/images/products/desert-sun-1.webp",
            DisplayOrder = 1
        };
    }

    private bool IsValid(Product product)
    {
        return Validator.TryValidateObject(
            product,
            new ValidationContext(product),
            new List<ValidationResult>(),
            true);
    }

    [Fact]
    public void ValidProduct_ShouldPassValidation()
    {
        var product = CreateValidProduct();

        Assert.True(IsValid(product));
    }

    [Theory]
    [InlineData(-10)]
    [InlineData(0)]
    [InlineData(100001)]
    public void InvalidPrice_ShouldFailValidation(int price)
    {
        var product = CreateValidProduct();
        product.Price = price;

        Assert.False(IsValid(product));
    }

    [Fact]
    public void EmptyName_ShouldFailValidation()
    {
        var product = CreateValidProduct();
        product.Name = "";

        Assert.False(IsValid(product));
    }

    [Fact]
    public void InvalidCategory_ShouldFailValidation()
    {
        var product = CreateValidProduct();
        product.Category = "Shoes";

        Assert.False(IsValid(product));
    }

    [Fact]
    public void InvalidImagePath_ShouldFailValidation()
    {
        var product = CreateValidProduct();
        product.ImageUrl = "/invalid/image.exe";

        Assert.False(IsValid(product));
    }

    [Fact]
    public void MissingSecondImage_ShouldPassValidation()
    {
        var product = CreateValidProduct();
        product.SecondImageUrl = null;

        Assert.True(IsValid(product));
    }
}