using System;

namespace API.Models
{
    public class LogAkses
    {
        public int Id { get; set; }
        public string Lantai { get; set; } = null!;
        public string Loker { get; set; } = null!;
        public string KodeDosen { get; set; } = null!;
        public string NamaDosen { get; set; } = null!;
        public DateTime AccessAt { get; set; }
    }
}
