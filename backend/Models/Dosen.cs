namespace FlazzSystem.API.Models
{
    public class Dosen
    {
        public int Id { get; set; }

        public string Nama { get; set; } = null!;

        public string KodeDosen { get; set; } = null!;

        public string UidFlazz { get; set; } = null!;

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}

