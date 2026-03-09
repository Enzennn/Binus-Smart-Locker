using Microsoft.EntityFrameworkCore;
using FlazzSystem.API.Models;

namespace FlazzSystem.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Dosen> Dosens => Set<Dosen>();
    }
}
