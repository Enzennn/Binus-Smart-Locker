using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class ReconstructBslSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "KodeDosen",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "Lantai",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "Loker",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "NamaDosen",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "Uid",
                table: "LogAkses");

            migrationBuilder.AddColumn<string>(
                name: "status",
                table: "Lokers",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "DosenId",
                table: "LogAkses",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "LokerId",
                table: "LogAkses",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_LogAkses_DosenId",
                table: "LogAkses",
                column: "DosenId");

            migrationBuilder.CreateIndex(
                name: "IX_LogAkses_LokerId",
                table: "LogAkses",
                column: "LokerId");

            migrationBuilder.AddForeignKey(
                name: "FK_LogAkses_Dosens_DosenId",
                table: "LogAkses",
                column: "DosenId",
                principalTable: "Dosens",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_LogAkses_Lokers_LokerId",
                table: "LogAkses",
                column: "LokerId",
                principalTable: "Lokers",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_LogAkses_Dosens_DosenId",
                table: "LogAkses");

            migrationBuilder.DropForeignKey(
                name: "FK_LogAkses_Lokers_LokerId",
                table: "LogAkses");

            migrationBuilder.DropIndex(
                name: "IX_LogAkses_DosenId",
                table: "LogAkses");

            migrationBuilder.DropIndex(
                name: "IX_LogAkses_LokerId",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "status",
                table: "Lokers");

            migrationBuilder.DropColumn(
                name: "DosenId",
                table: "LogAkses");

            migrationBuilder.DropColumn(
                name: "LokerId",
                table: "LogAkses");

            migrationBuilder.AddColumn<string>(
                name: "KodeDosen",
                table: "LogAkses",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Lantai",
                table: "LogAkses",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Loker",
                table: "LogAkses",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "NamaDosen",
                table: "LogAkses",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Uid",
                table: "LogAkses",
                type: "text",
                nullable: false,
                defaultValue: "");
        }
    }
}
