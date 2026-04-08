using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class UpdatePropertyCasing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "KodeLoker",
                table: "Lokers",
                newName: "kodeLoker");

            migrationBuilder.RenameColumn(
                name: "Floor",
                table: "Lokers",
                newName: "floor");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "Lokers",
                newName: "createdAt");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "Lokers",
                newName: "id");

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

            migrationBuilder.RenameColumn(
                name: "Uid",
                table: "Dosens",
                newName: "uid");

            migrationBuilder.RenameColumn(
                name: "KodeDosen",
                table: "Dosens",
                newName: "kodeDosen");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "Dosens",
                newName: "createdAt");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "Dosens",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "Name",
                table: "Dosens",
                newName: "nama");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "kodeLoker",
                table: "Lokers",
                newName: "KodeLoker");

            migrationBuilder.RenameColumn(
                name: "floor",
                table: "Lokers",
                newName: "Floor");

            migrationBuilder.RenameColumn(
                name: "createdAt",
                table: "Lokers",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "Lokers",
                newName: "Id");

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

            migrationBuilder.RenameColumn(
                name: "uid",
                table: "Dosens",
                newName: "Uid");

            migrationBuilder.RenameColumn(
                name: "kodeDosen",
                table: "Dosens",
                newName: "KodeDosen");

            migrationBuilder.RenameColumn(
                name: "createdAt",
                table: "Dosens",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "Dosens",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "nama",
                table: "Dosens",
                newName: "Name");
        }
    }
}
