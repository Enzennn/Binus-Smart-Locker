using API.Data;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LokersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public LokersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Loker>>> GetLokers()
        {
            return await _context.Lokers.ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Loker>> PostLoker(Loker loker)
        {
            // Validasi: Cek apakah kode loker sudah terdaftar
            var duplicate = await _context.Lokers
                .FirstOrDefaultAsync(l => l.loker == loker.loker);

            if (duplicate != null)
            {
                return Conflict(new 
                { 
                    message = "Kode Loker sudah pernah didaftarkan.",
                    field = "loker"
                });
            }

            loker.status = "maintenance";
            loker.createdAt = DateTime.UtcNow;
            _context.Lokers.Add(loker);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetLokers", new { id = loker.id }, loker);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateLoker(int id, Loker lokerRequest)
        {
            if (id != lokerRequest.id)
            {
                return BadRequest();
            }

            var existingLoker = await _context.Lokers.FindAsync(id);
            if (existingLoker == null)
            {
                return NotFound();
            }

            // Validasi: Cek apakah kode loker sudah terdaftar di loker LAIN
            var duplicate = await _context.Lokers
                .FirstOrDefaultAsync(l => l.id != id && l.loker == lokerRequest.loker);

            if (duplicate != null)
            {
                return Conflict(new 
                { 
                    message = "Kode Loker sudah pernah didaftarkan.",
                    field = "loker"
                });
            }

            existingLoker.lantai = lokerRequest.lantai;
            existingLoker.loker = lokerRequest.loker;
            existingLoker.status = lokerRequest.status;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Lokers.Any(e => e.id == id))
                {
                    return NotFound();
                }
                throw;
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLoker(int id)
        {
            var loker = await _context.Lokers.FindAsync(id);
            if (loker == null)
            {
                return NotFound();
            }

            _context.Lokers.Remove(loker);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
