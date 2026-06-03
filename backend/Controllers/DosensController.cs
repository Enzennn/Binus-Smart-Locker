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
            // Validasi: Cek apakah kodeDosen atau UID sudah terdaftar
            var existingDosen = await _context.Dosens
                .FirstOrDefaultAsync(d => d.kodeDosen == dosen.kodeDosen || d.uid == dosen.uid);

            if (existingDosen != null)
            {
                string message = existingDosen.kodeDosen == dosen.kodeDosen 
                    ? "Kode Dosen sudah terdaftar." 
                    : "UID Kartu sudah terdaftar.";
                return Conflict(new { message });
            }

            dosen.createdAt = DateTime.UtcNow;
            _context.Dosens.Add(dosen);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetDosens", new { id = dosen.id }, dosen);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutDosen(int id, Dosen dosen)
        {
            if (id != dosen.id)
            {
                return BadRequest();
            }

            // Validasi: Cek apakah kodeDosen atau UID sudah terdaftar di dosen LAIN
            var duplicateDosen = await _context.Dosens
                .AnyAsync(d => d.id != id && (d.kodeDosen == dosen.kodeDosen || d.uid == dosen.uid));

            if (duplicateDosen)
            {
                return Conflict(new { message = "Data Dosen atau UID sudah terdaftar." });
            }

            var existingDosen = await _context.Dosens.FindAsync(id);
            if (existingDosen == null)
            {
                return NotFound();
            }

            // Update field yang diperbolehkan
            existingDosen.nama = dosen.nama;
            existingDosen.kodeDosen = dosen.kodeDosen;
            existingDosen.uid = dosen.uid;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!DosenExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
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

        private bool DosenExists(int id)
        {
            return _context.Dosens.Any(e => e.id == id);
        }
    }
}
