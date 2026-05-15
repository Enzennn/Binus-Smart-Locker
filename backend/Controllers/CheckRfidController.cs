using API.Data;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CheckRfidController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CheckRfidController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CheckRfid([FromForm] string? tag, [FromForm] string? lantai, [FromForm] string? loker)
        {
            // 1. Cek apakah tag diterima
            if (string.IsNullOrEmpty(tag))
            {
                return BadRequest(new 
                { 
                    status = "error", 
                    message = "No RFID tag received." 
                });
            }

            // 2. Cari dosen berdasarkan UID (tag)
            var dosen = await _context.Dosens
                .FirstOrDefaultAsync(d => d.uid == tag);

            // 3. Persiapkan Log Akses
            var log = new LogAkses
            {
                Lantai = lantai ?? "1",
                Loker = loker ?? "Loker-01",
                Uid = tag,
                AccessAt = DateTime.Now
            };

            if (dosen != null)
            {
                // Akses Diterima
                log.Status = "granted";
                log.KodeDosen = dosen.kodeDosen;
                log.NamaDosen = dosen.nama;

                _context.LogAkses.Add(log);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    status = "success",
                    message = "Akses Diterima",
                    nama_dosen = dosen.nama
                });
            }
            else
            {
                // Akses Ditolak
                log.Status = "denied";
                log.KodeDosen = "-";
                log.NamaDosen = "Unknown";

                _context.LogAkses.Add(log);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    status = "denied",
                    message = "Akses Ditolak. Kartu bukan milik dosen terdaftar."
                });
            }
        }
    }
}
