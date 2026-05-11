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
    }
}
