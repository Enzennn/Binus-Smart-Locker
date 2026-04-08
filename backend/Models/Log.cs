using System;

namespace API.Models
{
    public class LogAkses
    {
        public int id { get; set; }
        public string lantai { get; set; } = null!;
        public string loker { get; set; } = null!;
        public string kodeDosen { get; set; } = null!;
        public string namaDosen { get; set; } = null!;
        public DateTime accessAt { get; set; }
    }
}
