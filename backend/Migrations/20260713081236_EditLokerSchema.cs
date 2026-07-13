using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class EditLokerSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "floor",
                table: "Lokers");

            migrationBuilder.RenameColumn(
                name: "kodeLoker",
                table: "Lokers",
                newName: "loker");

            migrationBuilder.AddColumn<int>(
                name: "lantai",
                table: "Lokers",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "lantai",
                table: "Lokers");

            migrationBuilder.RenameColumn(
                name: "loker",
                table: "Lokers",
                newName: "kodeLoker");

            migrationBuilder.AddColumn<string>(
                name: "floor",
                table: "Lokers",
                type: "text",
                nullable: false,
                defaultValue: "");
        }
    }
}
