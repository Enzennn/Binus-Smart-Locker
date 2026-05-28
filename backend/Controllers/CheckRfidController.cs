using API.Data;
using API.Hubs;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CheckRfidController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<LogHub> _hubContext;

        public CheckRfidController(AppDbContext context, IHubContext<LogHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        [HttpPost]
        public async Task<IActionResult> CheckRfid([FromForm] string? tag, [FromForm] string? lantai, [FromForm] string? loker)
        {
            // 1. Cek apakah tag, lantai, dan loker diterima
            if (string.IsNullOrEmpty(tag) || string.IsNullOrEmpty(lantai) || string.IsNullOrEmpty(loker))
            {
                return BadRequest(new 
                { 
                    status = "error", 
                    message = "Tag, Lantai, and Loker are required." 
                });
            }

            // 2. Cari dosen berdasarkan UID (tag)
            var dosen = await _context.Dosens
                .FirstOrDefaultAsync(d => d.uid == tag);

            // 3. Persiapkan Log Akses
            var log = new LogAkses
            {
                Lantai = lantai,
                Loker = loker,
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

                // Send real-time update via SignalR
                await _hubContext.Clients.All.SendAsync("ReceiveLogUpdate", log);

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

                // Send real-time update via SignalR
                await _hubContext.Clients.All.SendAsync("ReceiveLogUpdate", log);

                return Ok(new
                {
                    status = "denied",
                    message = "Akses Ditolak. Kartu bukan milik dosen terdaftar."
                });
            }
        }
    }
}
