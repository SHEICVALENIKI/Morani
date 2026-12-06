using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Morani.API.Migrations
{
    /// <inheritdoc />
    public partial class UpdateProductModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Stock",
                table: "Products",
                newName: "DisplayOrder");

            migrationBuilder.AddColumn<string>(
                name: "DescriptionGeorgian",
                table: "Products",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "SecondImageUrl",
                table: "Products",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DescriptionGeorgian",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "SecondImageUrl",
                table: "Products");

            migrationBuilder.RenameColumn(
                name: "DisplayOrder",
                table: "Products",
                newName: "Stock");
        }
    }
}
