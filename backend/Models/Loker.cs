using System;
using System.ComponentModel.DataAnnotations;

namespace API.Models
{
    public class Loker
    {
        public int id { get; set; }
        public string floor { get; set; } = null!;
        public string kodeLoker { get; set; } = null!;
        public string status { get; set; } = "maintenance";
        public DateTime createdAt { get; set; } = DateTime.UtcNow;
    }
}
