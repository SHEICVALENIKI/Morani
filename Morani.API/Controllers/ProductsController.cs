using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Morani.API.Data;
using Morani.API.Models;
using Microsoft.AspNetCore.Authorization;
using System.Text.RegularExpressions;

namespace Morani.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public ProductsController(
            ApplicationDbContext context,
            IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        [HttpGet]
        public async Task<ActionResult<List<Product>>> GetProducts()
        {
            return await _context.Products
                .OrderBy(p => p.DisplayOrder)
                .ThenBy(p => p.Id)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return NotFound();

            return product;
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<Product>> AddProduct(
            Product product)
        {
            var validationError = ValidateProduct(product);

            if (validationError != null)
            {
                return BadRequest(new
                {
                    message = validationError
                });
            }

            product.Id = 0;

            _context.Products.Add(product);

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetProduct),
                new { id = product.Id },
                product
            );
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(
            int id,
            Product updatedProduct)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return NotFound();

            var validationError = ValidateProduct(updatedProduct);

            if (validationError != null)
            {
                return BadRequest(new
                {
                    message = validationError
                });
            }

            product.Name = updatedProduct.Name;

            product.Description = updatedProduct.Description;

            product.DescriptionGeorgian =
                updatedProduct.DescriptionGeorgian;

            product.Price = updatedProduct.Price;

            product.Category = updatedProduct.Category;

            product.ImageUrl = updatedProduct.ImageUrl;

            product.SecondImageUrl =
                updatedProduct.SecondImageUrl;

            product.DisplayOrder =
                updatedProduct.DisplayOrder;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return NotFound();

            _context.Products.Remove(product);

            await _context.SaveChangesAsync();

            return NoContent();
        }

        private string? ValidateProduct(Product product)
        {
            product.Name = product.Name.Trim();

            product.Description =
                product.Description.Trim();

            product.DescriptionGeorgian =
                product.DescriptionGeorgian.Trim();

            product.Category = product.Category.Trim();

            product.ImageUrl = product.ImageUrl.Trim();

            product.SecondImageUrl =
                string.IsNullOrWhiteSpace(product.SecondImageUrl)
                    ? null
                    : product.SecondImageUrl.Trim();

            if (product.Name.Length < 2 ||
                product.Name.Length > 100)
            {
                return "Enter a valid product name.";
            }

            if (product.Price < 0.01m ||
                product.Price > 100000m)
            {
                return "Enter a valid product price.";
            }

            if (decimal.Round(product.Price, 2) != product.Price)
            {
                return "Price cannot have more than two decimal places.";
            }

            var allowedCategories = new[]
            {
                "Earrings",
                "Necklaces",
                "Chokers"
            };

            if (!allowedCategories.Contains(product.Category))
            {
                return "Invalid product category.";
            }

            if (product.Description.Length < 2 ||
                product.Description.Length > 2000)
            {
                return "Enter a valid English description.";
            }

            if (product.DescriptionGeorgian.Length < 2 ||
                product.DescriptionGeorgian.Length > 2000)
            {
                return "Enter a valid Georgian description.";
            }

            if (!IsValidImage(product.ImageUrl))
            {
                return "Main image is invalid or does not exist.";
            }

            if (product.SecondImageUrl != null &&
                !IsValidImage(product.SecondImageUrl))
            {
                return "Second image is invalid or does not exist.";
            }

            if (product.DisplayOrder < 1 ||
                product.DisplayOrder > 100000)
            {
                return "Invalid display order.";
            }

            return null;
        }

        private bool IsValidImage(string imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl) ||
                imageUrl.Length > 300)
            {
                return false;
            }

            var pattern =
                @"\A/images/products/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png)\z";

            if (!Regex.IsMatch(imageUrl, pattern))
            {
                return false;
            }

            var fileName = Path.GetFileName(imageUrl);

            var filePath = Path.Combine(
                _environment.WebRootPath,
                "images",
                "products",
                fileName
            );

            return System.IO.File.Exists(filePath);
        }
    }
}