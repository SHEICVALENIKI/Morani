using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Morani.API.Data;
using Morani.API.Models;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.RateLimiting;

namespace Morani.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<IdentityUser> _userManager;

        public OrdersController(
            ApplicationDbContext context,
            UserManager<IdentityUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        [HttpPost]
        [EnableRateLimiting("Orders")]
        public async Task<IActionResult> CreateOrder(CreateOrderRequest request)
        {
            var userId = _userManager.GetUserId(User);

            if (userId == null)
            {
                return Unauthorized();
            }

            if (request.Items.Count == 0)
            {
                return BadRequest(new
                {
                    message = "Your bag is empty."
                });
            }

            if (request.Items.Any(item => item == null))
            {
                return BadRequest(new
                {
                    message = "Invalid order items."
                });
            }

            if (request.Items.GroupBy(i => i.ProductId)
                .Any(group => group.Count() > 1))
            {
                return BadRequest(new
                {
                    message = "Duplicate products are not allowed."
                });
            }

            var order = new Order
            {
                UserId = userId,
                FullName = request.FullName.Trim(),
                Phone = request.Phone.Trim(),
                City = request.City.Trim(),
                Address = request.Address.Trim(),
                Status = "Pending",
                PaymentStatus = "Demo",
                CreatedAt = DateTime.UtcNow
            };

            foreach (var item in request.Items)
            {
                if (item.Quantity <= 0 || item.Quantity > 100)
                {
                    return BadRequest(new
                    {
                        message = "Invalid quantity."
                    });
                }

                var product = await _context.Products
                    .FindAsync(item.ProductId);

                if (product == null)
                {
                    return BadRequest(new
                    {
                        message = "A product no longer exists."
                    });
                }

                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    ImageUrl = product.ImageUrl,
                    UnitPrice = product.Price,
                    Quantity = item.Quantity
                };

                order.Items.Add(orderItem);

                order.TotalPrice += product.Price * item.Quantity;
            }

            _context.Orders.Add(order);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Order placed successfully.",
                orderId = order.Id,
                totalPrice = order.TotalPrice
            });
        }

        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = _userManager.GetUserId(User);

            if (userId == null)
            {
                return Unauthorized();
            }

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.Items)
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();

            return Ok(orders);
        }
    }

    public class CreateOrderRequest
    {
        [Required]
        [StringLength(100, MinimumLength = 2)]
        [RegularExpression(
            @"^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$",
            ErrorMessage = "Enter a valid full name.")]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [RegularExpression(
            @"^\+?[0-9]{7,15}$",
            ErrorMessage = "Enter a valid phone number.")]
        public string Phone { get; set; } = string.Empty;

        [Required]
        [StringLength(100, MinimumLength = 2)]
        [RegularExpression(
            @"^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$",
            ErrorMessage = "Enter a valid city name.")]
        public string City { get; set; } = string.Empty;

        [Required]
        [StringLength(300, MinimumLength = 5)]
        [RegularExpression(
            @"^(?=[\s\S]*\p{L})\S(?:[\s\S]{3,298})\S$",
            ErrorMessage = "Enter a valid delivery address.")]
        public string Address { get; set; } = string.Empty;

        [Required]
        [MinLength(1)]
        [MaxLength(100)]
        public List<CreateOrderItemRequest> Items { get; set; } = new();
    }

    public class CreateOrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, 100)]
        public int Quantity { get; set; }
    }
}