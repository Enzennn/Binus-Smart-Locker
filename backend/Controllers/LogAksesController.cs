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
        public async Task<ActionResult<IEnumerable<LogAkses>>> GetLogs()
        {
            return await _context.LogAkses.OrderByDescending(l => l.AccessAt).ToListAsync();
        }

        [HttpGet("export")]
        public async Task<IActionResult> ExportCsv(
            [FromQuery] string? search,
            [FromQuery] string? floor,
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate,
            [FromQuery] string? sort = "newest")
        {
            var query = _context.LogAkses.AsQueryable();

            // Filtering
            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(l => 
                    (l.NamaDosen != null && l.NamaDosen.Contains(search)) || 
                    (l.KodeDosen != null && l.KodeDosen.Contains(search)) ||
                    l.Uid.Contains(search));
            }

            if (!string.IsNullOrEmpty(floor))
            {
                query = query.Where(l => l.Lantai == floor);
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

            // Generate CSV
            var builder = new StringBuilder();
            builder.AppendLine("ID,Lantai,Loker,Kode Dosen,Nama Dosen,UID,Status,Access At");

            foreach (var log in logs)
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
