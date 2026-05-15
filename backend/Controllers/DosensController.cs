using API.Data;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DosensController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DosensController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Dosen>>> GetDosens()
        {
            return await _context.Dosens.ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Dosen>> PostDosen(Dosen dosen)
        {
            dosen.createdAt = DateTime.Now;
            _context.Dosens.Add(dosen);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetDosens", new { id = dosen.id }, dosen);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDosen(int id)
        {
            var dosen = await _context.Dosens.FindAsync(id);
            if (dosen == null)
            {
                return NotFound();
            }

            _context.Dosens.Remove(dosen);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
