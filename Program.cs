using FlazzSystem.API.Data;
//using FlazzSystem.API.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS untuk React
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// DbContext (SCOPED - DEFAULT)
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// MQTT SERVICE (SINGLETON - AMAN SEKARANG)
builder.Services.AddSingleton<MqttService>();

var app = builder.Build();

//SEMENTARA JANLUP DIAPUS
using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<MqttService>();
}
//
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowReact");
app.UseAuthorization();
app.MapControllers();
app.Run();
