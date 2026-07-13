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
            loker.status = "maintenance";
            loker.createdAt = DateTime.UtcNow;
            _context.Lokers.Add(loker);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetLokers", new { id = loker.id }, loker);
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
