using API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext>options):base(options)
        {
            
        }

        public DbSet<Dosen> Dosens { get; set; }
        public DbSet<LogAkses> LogAkses { get; set; }
        public DbSet<Loker> Lokers { get; set; }
    }
}