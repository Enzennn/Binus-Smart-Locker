using System.Linq;
using System.Text;
using FlazzSystem.API.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MQTTnet;
using MQTTnet.Client;


//INI CODE ASLI NYA (YANG BAKAL DIPAKE)
public class MqttService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private IMqttClient _client;

    public MqttService(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
        InitMqtt();
    }

    private async void InitMqtt()
    {
        var factory = new MqttFactory();
        _client = factory.CreateMqttClient();

        var options = new MqttClientOptionsBuilder()
            .WithClientId("FlazzBackend")
            .WithTcpServer("localhost", 1883)
            .Build();

        _client.ApplicationMessageReceivedAsync += async e =>
        {
            var payload = Encoding.UTF8.GetString(e.ApplicationMessage.Payload);
            Console.WriteLine($"UID diterima: {payload}");

            // 🔑 BUAT SCOPE BARU (INI KUNCI PERBAIKAN ERROR)
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            var dosen = db.Dosens.FirstOrDefault(d => d.UidFlazz == payload);

            if (dosen != null)
            {
                Console.WriteLine($"AKSES DITERIMA: {dosen.Nama}");
                await PublishAsync("flazz/response", "OPEN");
            }
            else
            {
                Console.WriteLine("AKSES DITOLAK");
                await PublishAsync("flazz/response", "DENY");
            }
        };

        await _client.ConnectAsync(options);
        await _client.SubscribeAsync("flazz/uid");
    }

    private async Task PublishAsync(string topic, string message)
    {
        var msg = new MqttApplicationMessageBuilder()
            .WithTopic(topic)
            .WithPayload(message)
            .Build();

        await _client.PublishAsync(msg);
    }
}


//YANG INI BUAT TESTING TANPA SCANNER
//namespace FlazzSystem.API.Services
//{
//    public class MqttService
//    {
//        private readonly IServiceScopeFactory _scopeFactory;
//        private IMqttClient _client;

//        public MqttService(IServiceScopeFactory scopeFactory)
//        {
//            _scopeFactory = scopeFactory;

//            Console.WriteLine("✅ MQTT SERVICE AKTIF");

//            InitMqtt();

//            // DEBUG MODE: publish UID dari DB tiap 5 detik
//            Task.Run(async () =>
//            {
//                await Task.Delay(3000); // tunggu MQTT connect
//                await PublishAllUidFromDatabase();
//            });
//        }

//        private async void InitMqtt()
//        {
//            var factory = new MqttFactory();
//            _client = factory.CreateMqttClient();

//            var options = new MqttClientOptionsBuilder()
//                .WithClientId("FlazzBackend")
//                .WithTcpServer("localhost", 1883)
//                .Build();

//            await _client.ConnectAsync(options);
//            Console.WriteLine("✅ MQTT Backend TERHUBUNG");
//        }

//        private async Task PublishAllUidFromDatabase()
//        {
//            using var scope = _scopeFactory.CreateScope();
//            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

//            var uids = db.Dosens
//                .Where(d => d.UidFlazz != null)
//                .Select(d => d.UidFlazz)
//                .ToList();

//            if (!uids.Any())
//            {
//                Console.WriteLine("⚠️ DATABASE KOSONG (TIDAK ADA UID)");
//                return;
//            }

//            foreach (var uid in uids)
//            {
//                Console.WriteLine($"📤 PUBLISH UID DB: {uid}");

//                var message = new MqttApplicationMessageBuilder()
//                    .WithTopic("flazz/debug")
//                    .WithPayload(uid)
//                    .Build();

//                await _client.PublishAsync(message);
//                await Task.Delay(5000); // jeda 5 detik
//            }
//        }
//    }

//}