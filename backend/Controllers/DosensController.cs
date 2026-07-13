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
            // Validasi: Cek apakah kodeDosen, UID, atau Nama sudah terdaftar
            var duplicate = await _context.Dosens
                .FirstOrDefaultAsync(d => d.kodeDosen == dosen.kodeDosen || d.uid == dosen.uid || d.nama == dosen.nama);

            if (duplicate != null)
            {
                string message = "Dosen sudah terdaftar.";
                string field = "";
                if (duplicate.kodeDosen == dosen.kodeDosen) {
                    message = "Kode Dosen sudah pernah didaftarkan.";
                    field = "kodeDosen";
                }
                else if (duplicate.uid == dosen.uid) {
                    message = "UID sudah pernah didaftarkan.";
                    field = "uid";
                }
                else if (duplicate.nama == dosen.nama) {
                    message = "Nama Dosen sudah pernah didaftarkan.";
                    field = "nama";
                }

                return Conflict(new { message, field });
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

            // Validasi: Cek apakah kodeDosen, UID, atau Nama sudah terdaftar di dosen LAIN
            var duplicate = await _context.Dosens
                .FirstOrDefaultAsync(d => d.id != id && (d.kodeDosen == dosen.kodeDosen || d.uid == dosen.uid || d.nama == dosen.nama));

            if (duplicate != null)
            {
                string message = "Data Dosen atau UID sudah terdaftar.";
                string field = "";
                if (duplicate.kodeDosen == dosen.kodeDosen) {
                    message = "Kode Dosen sudah pernah didaftarkan.";
                    field = "kodeDosen";
                }
                else if (duplicate.uid == dosen.uid) {
                    message = "UID sudah pernah didaftarkan.";
                    field = "uid";
                }
                else if (duplicate.nama == dosen.nama) {
                    message = "Nama Dosen sudah pernah didaftarkan.";
                    field = "nama";
                }

                return Conflict(new { message, field });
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
