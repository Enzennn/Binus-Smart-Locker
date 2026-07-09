using API.Data;
using API.Hubs;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    public class RfidRequest
    {
        public string? tag { get; set; }
        public string? lantai { get; set; }
        public string? loker { get; set; }
    }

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
        public async Task<IActionResult> CheckRfid([FromBody] RfidRequest request)
        {
            var tag = request.tag;
            var lantai = request.lantai;
            var loker = request.loker;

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
                AccessAt = DateTime.UtcNow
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
