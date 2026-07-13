using System;

namespace API.Models
{
    public class LogAksesDto
    {
        public int Id { get; set; }
        public string Lantai { get; set; } = null!;
        public string Loker { get; set; } = null!;
        public string? KodeDosen { get; set; }
        public string? NamaDosen { get; set; }
        public string? Uid { get; set; }
        public string Status { get; set; } = null!;
        public DateTime AccessAt { get; set; }

        public static LogAksesDto FromEntity(LogAkses entity)
        {
            return new LogAksesDto
            {
                Id = entity.Id,
                Lantai = entity.Loker?.lantai.ToString() ?? "-",
                Loker = entity.Loker?.loker ?? "-",
                KodeDosen = entity.Dosen?.kodeDosen ?? "-",
                NamaDosen = entity.Dosen?.nama ?? "Unknown",
                Uid = entity.Dosen?.uid ?? "-",
                Status = entity.Status,
                AccessAt = entity.AccessAt
            };
        }
    }
}
