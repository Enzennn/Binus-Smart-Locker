using Microsoft.AspNetCore.Mvc;
using FlazzSystem.API.Models;
using FlazzSystem.API.Data;

namespace FlazzSystem.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DosenController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DosenController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("register")]
        public IActionResult RegisterDosen(Dosen dosen)
        {
            var exists = _context.Dosens
                .Any(d => d.UidFlazz == dosen.UidFlazz);

            if (exists)
            {
                return BadRequest(new
                {
                    message = "UID Flazz sudah terdaftar"
                });
            }

            _context.Dosens.Add(dosen);
            _context.SaveChanges();

            return Ok(new
            {
                message = "Dosen berhasil didaftarkan",
                dosen
            });
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var dosen = _context.Dosens.Find(id);

            if (dosen == null)
                return NotFound();

            _context.Dosens.Remove(dosen);
            _context.SaveChanges();

            return Ok(new { message = "Dosen berhasil dihapus" });
        }


        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_context.Dosens.ToList());
        }
    }
}
