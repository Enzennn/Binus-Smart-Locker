using System.Text;
using API.Data;
using API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LogAksesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public LogAksesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<LogAksesDto>>> GetLogs()
        {
            var logs = await _context.LogAkses
                .Include(l => l.Dosen)
                .Include(l => l.Loker)
                .OrderByDescending(l => l.AccessAt)
                .ToListAsync();

            return Ok(logs.Select(LogAksesDto.FromEntity));
        }

        [HttpGet("export")]
        public async Task<IActionResult> ExportCsv(
            [FromQuery] string? search,
            [FromQuery] string? floor,
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate,
            [FromQuery] string? sort = "newest")
        {
            var query = _context.LogAkses
                .Include(l => l.Dosen)
                .Include(l => l.Loker)
                .AsQueryable();

            // Filtering
            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(l => 
                    (l.Dosen != null && l.Dosen.nama.Contains(search)) || 
                    (l.Dosen != null && l.Dosen.kodeDosen.Contains(search)) ||
                    (l.Dosen != null && l.Dosen.uid != null && l.Dosen.uid.Contains(search)));
            }

            if (!string.IsNullOrEmpty(floor))
            {
                query = query.Where(l => l.Loker != null && l.Loker.lantai.ToString() == floor);
            }

            if (startDate.HasValue)
            {
                query = query.Where(l => l.AccessAt >= startDate.Value);
            }

            if (endDate.HasValue)
            {
                // Set to end of day
                var endValue = endDate.Value.Date.AddDays(1).AddTicks(-1);
                query = query.Where(l => l.AccessAt <= endValue);
            }

            // Sorting
            if (sort == "oldest")
            {
                query = query.OrderBy(l => l.AccessAt);
            }
            else
            {
                query = query.OrderByDescending(l => l.AccessAt);
            }

            var logs = await query.ToListAsync();
            var dtos = logs.Select(LogAksesDto.FromEntity).ToList();

            // Generate CSV
            var builder = new StringBuilder();
            builder.AppendLine("ID,Lantai,Loker,Kode Dosen,Nama Dosen,UID,Status,Access At");

            foreach (var log in dtos)
            {
                builder.AppendLine($"{log.Id},{log.Lantai},{log.Loker},\"{log.KodeDosen}\",\"{log.NamaDosen}\",{log.Uid},{log.Status},\"{log.AccessAt:yyyy-MM-dd HH:mm:ss}\"");
            }

            var csvData = Encoding.UTF8.GetBytes(builder.ToString());
            var result = new FileContentResult(csvData, "text/csv")
            {
                FileDownloadName = $"LogAkses_{DateTime.Now:yyyyMMdd_HHmmss}.csv"
            };

            return result;
        }
    }
}
