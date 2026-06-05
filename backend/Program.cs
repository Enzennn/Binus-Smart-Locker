using API.Data;
using API.Hubs;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services
    .AddDbContext<AppDbContext>(options => options
    .UseNpgsql(builder.Configuration
    .GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();
builder.Services.AddSignalR(); // Add SignalR

builder.Services.AddCors(options =>
{
<<<<<<< HEAD
    var allowedOrigins = builder.Configuration.GetValue<string>("AllowedOrigins")?.Split(",") ?? new[] { "https://binussmartlocker.vercel.app", "http://localhost:5174", "http://localhost:5173" };
=======
    var allowedOrigins = builder.Configuration.GetValue<string>("AllowedOrigins")?.Split(",") ?? new[] { "https://binussmartlocker.vercel.app","http://localhost:3000", "http://localhost:5173" };
>>>>>>> searchbar
    options.AddPolicy("AllowAll",
        builder =>
        {
            builder.WithOrigins(allowedOrigins) // Allow frontend origins
                   .AllowAnyMethod()
                   .AllowAnyHeader()
                   .AllowCredentials(); // Required for SignalR
        });
});
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAll");
app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();
app.MapHub<LogHub>("/logHub"); // Map LogHub

app.Run();
