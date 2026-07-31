import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import mqtt from 'mqtt';

const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://mongo:27017/iot_monitoring';
const MQTT_URL = process.env.MQTT_URL || 'mqtt://mqtt:1883';
const MQTT_TOPIC = process.env.MQTT_TOPIC || 'iot/humidity';
const HISTORY_LIMIT = Number(process.env.HISTORY_LIMIT || 20);

const measurementSchema = new mongoose.Schema({
  humidity: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

const Measurement = mongoose.model('Measurement', measurementSchema);

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/data', async (req, res) => {
  try {
    const data = await Measurement.find().sort({ timestamp: -1 }).limit(HISTORY_LIMIT);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

function parseHumidity(raw) {
  const text = raw.toString().trim();
  if (text.startsWith('{')) {
    const json = JSON.parse(text);
    return typeof json.humidity === 'number' ? json.humidity : Number(json.humidity);
  }
  return Number(text);
}

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log(`MongoDB connected: ${MONGODB_URI}`);

  const client = mqtt.connect(MQTT_URL);

  client.on('connect', () => {
    console.log(`MQTT connected: ${MQTT_URL}`);
    client.subscribe(MQTT_TOPIC, (err) => {
      if (err) {
        console.error('MQTT subscribe error:', err);
      } else {
        console.log(`Subscribed to topic: ${MQTT_TOPIC}`);
      }
    });
  });

  client.on('message', async (topic, payload) => {
    try {
      const humidity = parseHumidity(payload);
      if (Number.isNaN(humidity)) return;
      await Measurement.create({ humidity });
      console.log(`Stored measurement: humidity=${humidity} (${topic})`);
    } catch (err) {
      console.error('MQTT message error:', err);
    }
  });

  client.on('error', (err) => console.error('MQTT error:', err));

  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
}

start().catch((err) => {
  console.error('Startup failed:', err);
  process.exit(1);
});
