using Microsoft.AspNetCore.Mvc;
using FlazzSystem.API.Data;

namespace FlazzSystem.API.Controllers
{
    [ApiController]
    [Route("api/rfid")]
    public class RfidController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RfidController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("tap")]
        public IActionResult Tap([FromBody] RfidRequest request)
        {
            var dosen = _context.Dosens
                .FirstOrDefault(d => d.UidFlazz == request.Uid);

            if (dosen == null)
            {
                return Unauthorized(new
                {
                    status = "DENY",
                    message = "UID tidak terdaftar"
                });
            }

            return Ok(new
            {
                status = "OPEN",
                nama = dosen.Nama
            });
        }
    }

    public class RfidRequest
    {
        public string Uid { get; set; } = null!;
    }
}

