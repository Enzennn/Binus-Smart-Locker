using System;

namespace API.Models
{
    public class Dosen
    {
        public int id { get; set; }
        public string nama { get; set; } = null!;
        public string kodeDosen { get; set; } = null!;
        public string? uid { get; set; } 
        public DateTime createdAt { get; set; }
        
    }
}
