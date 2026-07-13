using API.Data;
using API.Hubs;
using API.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using MQTTnet;
using MQTTnet.Client;
using MQTTnet.Extensions.ManagedClient;
using System.Text;
using System.Text.Json;

namespace API.Services
{
    public class MqttBackgroundService : BackgroundService
    {
        private readonly IConfiguration _configuration;
        private readonly IServiceProvider _serviceProvider;
        private readonly IHubContext<LogHub> _hubContext;
        private readonly ILogger<MqttBackgroundService> _logger;
        private IManagedMqttClient? _mqttClient;

        public MqttBackgroundService(
            IConfiguration configuration,
            IServiceProvider serviceProvider,
            IHubContext<LogHub> hubContext,
            ILogger<MqttBackgroundService> logger)
        {
            _configuration = configuration;
            _serviceProvider = serviceProvider;
            _hubContext = hubContext;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            var mqttSettings = _configuration.GetSection("MqttSettings");
            var server = mqttSettings["Server"];
            var port = int.Parse(mqttSettings["Port"] ?? "8883");
            var username = mqttSettings["Username"];
            var password = mqttSettings["Password"];
            var clientId = mqttSettings["ClientId"] ?? "Backend_Service";

            var mqttFactory = new MqttFactory();
            _mqttClient = mqttFactory.CreateManagedMqttClient();

            var mqttClientOptions = new MqttClientOptionsBuilder()
                .WithTcpServer(server, port)
                .WithCredentials(username, password)
                .WithClientId(clientId)
                .WithTlsOptions(tls => tls
                    .UseTls()
                    .WithCertificateValidationHandler(_ => true))
                .Build();

            var managedOptions = new ManagedMqttClientOptionsBuilder()
                .WithAutoReconnectDelay(TimeSpan.FromSeconds(5))
                .WithClientOptions(mqttClientOptions)
                .Build();

            _mqttClient.ConnectedAsync += e =>
            {
                _logger.LogInformation("Connected to MQTT broker.");
                return _mqttClient.SubscribeAsync("loker/request");
            };

            _mqttClient.DisconnectedAsync += e =>
            {
                _logger.LogWarning("Disconnected from MQTT broker.");
                return Task.CompletedTask;
            };

            _mqttClient.ApplicationMessageReceivedAsync += async e =>
            {
                var payload = Encoding.UTF8.GetString(e.ApplicationMessage.PayloadSegment);
                _logger.LogInformation($"Received message on topic {e.ApplicationMessage.Topic}: {payload}");

                if (e.ApplicationMessage.Topic == "loker/request")
                {
                    await HandleLokerRequest(payload);
                }
            };

            await _mqttClient.StartAsync(managedOptions);

            // Keep the service running
            while (!stoppingToken.IsCancellationRequested)
            {
                await Task.Delay(1000, stoppingToken);
            }

            await _mqttClient.StopAsync();
        }

        private async Task HandleLokerRequest(string payload)
        {
            try
            {
                using var doc = JsonDocument.Parse(payload);
                var root = doc.RootElement;
                var tag = root.GetProperty("tag").GetString();
                var lantai = root.TryGetProperty("lantai", out var l) ? l.GetString() : "1";
                var loker = root.TryGetProperty("loker", out var lk) ? lk.GetString() : "LK01";

                if (string.IsNullOrEmpty(tag)) return;

                using var scope = _serviceProvider.CreateScope();
                var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                // Lookup Loker
                var matchedLoker = await context.Lokers
                    .FirstOrDefaultAsync(lkr => lkr.loker == loker && lkr.lantai.ToString() == lantai);

                if (matchedLoker == null)
                {
                    _logger.LogWarning($"Loker/lantai tidak dikenali: {loker}, {lantai}");
                }

                // Lookup Dosen
                var dosen = await context.Dosens
                    .FirstOrDefaultAsync(d => d.uid == tag);

                if (dosen == null)
                {
                    _logger.LogWarning($"UID kartu tidak dikenali: {tag}");
                }

                // Tentukan hasil validasi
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

                // Persiapkan Log Akses
                var log = new LogAkses
                {
                    DosenId = dosen?.id,
                    LokerId = matchedLoker?.id,
                    Status = dbStatus,
                    AccessAt = DateTime.UtcNow
                };

                context.LogAkses.Add(log);
                await context.SaveChangesAsync();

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

                // SignalR Update
                await _hubContext.Clients.All.SendAsync("ReceiveLogUpdate", dto);

                // MQTT Response
                var responsePayload = JsonSerializer.Serialize(new { status, message });
                var responseTopic = $"loker/response/{loker}";
                
                var mqttMessage = new MqttApplicationMessageBuilder()
                    .WithTopic(responseTopic)
                    .WithPayload(responsePayload)
                    .Build();

                await _mqttClient!.EnqueueAsync(mqttMessage);
                _logger.LogInformation($"Sent response to {responseTopic}: {responsePayload}");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error handling MQTT request");
            }
        }
    }
}
