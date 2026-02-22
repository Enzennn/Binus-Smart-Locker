namespace API.Models
{
    public class Dosen
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public string KodeDosen { get; set; } = null!;
        public string? Uid { get; set; } 
        public DateTime CreatedAt { get; set; }
        
    }
}