using System.ComponentModel.DataAnnotations;

namespace Morani.API.Models
{
    public class Product
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100, MinimumLength = 2)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(2000, MinimumLength = 2)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [StringLength(2000, MinimumLength = 2)]
        public string DescriptionGeorgian { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "100000")]
        public decimal Price { get; set; }

        [Required]
        [RegularExpression(
            @"^(Earrings|Necklaces|Chokers)$",
            ErrorMessage = "Invalid product category.")]
        public string Category { get; set; } = string.Empty;

        [Required]
        [StringLength(300)]
        [RegularExpression(
            @"^/images/products/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png)$",
            ErrorMessage = "Invalid main image path.")]
        public string ImageUrl { get; set; } = string.Empty;

        [StringLength(300)]
        [RegularExpression(
            @"^/images/products/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png)$",
            ErrorMessage = "Invalid second image path.")]
        public string? SecondImageUrl { get; set; }

        [Range(1, 100000)]
        public int DisplayOrder { get; set; }
    }
}