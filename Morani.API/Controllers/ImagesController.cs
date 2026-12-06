using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats;
using SixLabors.ImageSharp.Formats.Webp;
using SixLabors.ImageSharp.Processing;
using Microsoft.AspNetCore.RateLimiting;

namespace Morani.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class ImagesController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;

        public ImagesController(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        [HttpPost("upload")]
        [EnableRateLimiting("ImageUpload")]
        [RequestSizeLimit(11 * 1024 * 1024)]
        public async Task<IActionResult> Upload(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    message = "Please select an image."
                });
            }

            if (file.Length > 10 * 1024 * 1024)
            {
                return BadRequest(new
                {
                    message = "Image size cannot exceed 10 MB."
                });
            }

            var extension = Path.GetExtension(file.FileName)
                .ToLowerInvariant();

            var allowedExtensions = new[]
            {
                ".jpg",
                ".jpeg",
                ".png",
                ".webp"
            };

            if (!allowedExtensions.Contains(extension))
            {
                return BadRequest(new
                {
                    message = "Only JPG, JPEG, PNG and WEBP images are allowed."
                });
            }

            try
            {
                using var inputStream = file.OpenReadStream();

                var format = await Image.DetectFormatAsync(inputStream);

                var expectedFormat = extension switch
                {
                    ".jpg" or ".jpeg" => "JPEG",
                    ".png" => "PNG",
                    ".webp" => "WEBP",
                    _ => ""
                };

                if (!string.Equals(
                    format.Name,
                    expectedFormat,
                    StringComparison.OrdinalIgnoreCase))
                {
                    return BadRequest(new
                    {
                        message = "Image format does not match its extension."
                    });
                }

                inputStream.Position = 0;

                var imageInfo = await Image.IdentifyAsync(inputStream);

                if (imageInfo.Width > 6000 ||
                    imageInfo.Height > 6000 ||
                    (long)imageInfo.Width * imageInfo.Height > 24000000)
                {
                    return BadRequest(new
                    {
                        message = "Image resolution is too large."
                    });
                }

                inputStream.Position = 0;

                var decoderOptions = new DecoderOptions
                {
                    MaxFrames = 1
                };

                using var image = await Image.LoadAsync(
                    decoderOptions,
                    inputStream
                );

                image.Mutate(x => x.AutoOrient());

                if (image.Width > 2000 ||
                    image.Height > 2000)
                {
                    image.Mutate(x => x.Resize(
                        new ResizeOptions
                        {
                            Size = new Size(2000, 2000),
                            Mode = ResizeMode.Max
                        }
                    ));
                }

                var folderPath = Path.Combine(
                    _environment.WebRootPath,
                    "images",
                    "products"
                );

                Directory.CreateDirectory(folderPath);

                var fileName =
                    Guid.NewGuid().ToString("N") + ".webp";

                var filePath = Path.Combine(
                    folderPath,
                    fileName
                );

                using var outputStream = new MemoryStream();

                await image.SaveAsWebpAsync(
                    outputStream,
                    new WebpEncoder
                    {
                        Quality = 90,
                        SkipMetadata = true
                    }
                );

                await System.IO.File.WriteAllBytesAsync(
                    filePath,
                    outputStream.ToArray()
                );

                return Ok(new
                {
                    imageUrl = "/images/products/" + fileName
                });
            }
            catch (UnknownImageFormatException)
            {
                return BadRequest(new
                {
                    message = "Invalid image format."
                });
            }
            catch (InvalidImageContentException)
            {
                return BadRequest(new
                {
                    message = "The image is corrupted or invalid."
                });
            }
        }
    }
}