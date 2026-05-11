using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class UpdateLogAksesWithStatusAndUid : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "namaDosen",
                table: "LogAkses",
                newName: "NamaDosen");

            migrationBuilder.RenameColumn(
                name: "loker",
                table: "LogAkses",
                newName: "Loker");

            migrationBuilder.RenameColumn(
                name: "lantai",
                table: "LogAkses",
                newName: "Lantai");

            migrationBuilder.RenameColumn(
                name: "kodeDosen",
                table: "LogAkses",
                newName: "KodeDosen");

            migrationBuilder.RenameColumn(
                name: "accessAt",
                table: "LogAkses",
                newName: "AccessAt");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "LogAkses",
                newName: "Id");

            migrationBuilder.AlterColumn<string>(
                name: "NamaDosen",
                table: "LogAkses",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "KodeDosen",
                table: "LogAkses",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "LogAkses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Uid",
                table: "LogAkses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Status",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "Uid",
                table: "LogAkses");

            migrationBuilder.RenameColumn(
                name: "NamaDosen",
                table: "LogAkses",
                newName: "namaDosen");

            migrationBuilder.RenameColumn(
                name: "Loker",
                table: "LogAkses",
                newName: "loker");

            migrationBuilder.RenameColumn(
                name: "Lantai",
                table: "LogAkses",
                newName: "lantai");

            migrationBuilder.RenameColumn(
                name: "KodeDosen",
                table: "LogAkses",
                newName: "kodeDosen");

            migrationBuilder.RenameColumn(
                name: "AccessAt",
                table: "LogAkses",
                newName: "accessAt");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "LogAkses",
                newName: "id");

            migrationBuilder.AlterColumn<string>(
                name: "namaDosen",
                table: "LogAkses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "kodeDosen",
                table: "LogAkses",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);
        }
    }
}
