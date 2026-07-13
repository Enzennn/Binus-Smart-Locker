using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace API.Models
{
    public class LogAkses
    {
        public int Id { get; set; }
        
        public int? DosenId { get; set; }
        [ForeignKey("DosenId")]
        public Dosen? Dosen { get; set; }
        
        public int? LokerId { get; set; }
        [ForeignKey("LokerId")]
        public Loker? Loker { get; set; }

        public string Status { get; set; } = null!;
        public DateTime AccessAt { get; set; } = DateTime.UtcNow;
    }
}
