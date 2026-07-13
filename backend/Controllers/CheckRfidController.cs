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
        private readonly ILogger<CheckRfidController> _logger;

        public CheckRfidController(AppDbContext context, IHubContext<LogHub> hubContext, ILogger<CheckRfidController> logger)
        {
            _context = context;
            _hubContext = hubContext;
            _logger = logger;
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

            // 2. Cari locker berdasarkan lantai & nomor loker
            var matchedLoker = await _context.Lokers
                .FirstOrDefaultAsync(l => l.loker == loker && l.lantai.ToString() == lantai);

            if (matchedLoker == null)
            {
                _logger.LogWarning($"Loker/lantai tidak dikenali: {loker}, {lantai}");
            }

            // 3. Cari dosen berdasarkan UID (tag)
            var dosen = await _context.Dosens
                .FirstOrDefaultAsync(d => d.uid == tag);

            if (dosen == null)
            {
                _logger.LogWarning($"UID kartu tidak dikenali: {tag}");
            }

            // 4. Tentukan hasil validasi
            string status;
            string message;
            string dbStatus;

            if (dosen == null)
            {
                status = "denied";
                message = "Akses Ditolak. Kartu tidak terdaftar.";
                dbStatus = "denied";
            }
            else if (matchedLoker == null)
            {
                status = "denied";
                message = "Akses Ditolak. Loker tidak terdaftar.";
                dbStatus = "denied";
            }
            else if (matchedLoker.status == "maintenance")
            {
                status = "denied";
                message = "Akses Ditolak. Loker sedang dalam perbaikan.";
                dbStatus = "denied";
            }
            else
            {
                status = "success";
                message = $"Akses Diterima: {dosen.nama}";
                dbStatus = "granted";
            }

            // 5. Persiapkan Log Akses
            var log = new LogAkses
            {
                DosenId = dosen?.id,
                LokerId = matchedLoker?.id,
                Status = dbStatus,
                AccessAt = DateTime.UtcNow
            };

            _context.LogAkses.Add(log);
            await _context.SaveChangesAsync();

            // Set navigation properties on log entity for DTO mapping
            log.Loker = matchedLoker;
            log.Dosen = dosen;

            var dto = LogAksesDto.FromEntity(log);
            // Override with values from request if not found in database to keep frontend logs complete
            if (matchedLoker == null)
            {
                dto.Lantai = lantai ?? "-";
                dto.Loker = loker ?? "-";
            }
            if (dosen == null)
            {
                dto.Uid = tag;
            }

            // Send real-time update via SignalR
            await _hubContext.Clients.All.SendAsync("ReceiveLogUpdate", dto);

            return Ok(new
            {
                status = status,
                message = message,
                nama_dosen = dosen?.nama
            });
        }
    }
}
