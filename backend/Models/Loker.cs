using System;

namespace API.Models
{
    public class Loker
    {
        public int id { get; set; }
        public string floor { get; set; } = null!;
        public string kodeLoker { get; set; } = null!;
        public DateTime createdAt { get; set; }
    }
}
