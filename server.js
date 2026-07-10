const express = require('express');
const http = require('http');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3000;

// Enable JSON middleware for POST requests
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Retrieve LAN IP Address so mobile phones can connect over Wi-Fi
function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const interfaceName of Object.keys(interfaces)) {
    for (const iface of interfaces[interfaceName]) {
      // Filter out IPv6 and localhost
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1'; // Fallback
}

const LOCAL_IP = getLocalIpAddress();

// Pashupatinath In-Order Visitor stops database
const STOPS = [
  {
    code: "PASHU-01",
    name: "Main Gate (Entry)",
    subtitle: "Western side, near Gaushala — Gate No. 3",
    direction: "Enter through the main gate and walk straight. The scent of incense and sight of distant shrines welcomes you. Keep going straight towards the main pagoda roof.",
    question: "Do you see the golden two-tiered pagoda roof of the Main Temple straight ahead?"
  },
  {
    code: "PASHU-02",
    name: "Main Pashupatinath Temple",
    subtitle: "The core of the complex — built 1697 CE",
    direction: "Stand in front of the main temple. Admire the golden roofs and silver-plated doors. If you are non-Hindu, enjoy the architecture from the courtyard. Now, walk towards the eastern gates and head down the steps to the Bagmati riverbank.",
    question: "Have you reached the riverbank stairs just below the main temple?"
  },
  {
    code: "PASHU-03",
    name: "Aryaghat / Bhasmeshwor Ghat",
    subtitle: "Cremation ghats directly below the main temple",
    direction: "You are at Aryaghat (royal cremation platform) and Bhasmeshwor Ghat. Observe the solemn rituals. Follow the riverside path along the bank downstream.",
    question: "Do you see the white-domed Ram Temple along the riverside path?"
  },
  {
    code: "PASHU-04",
    name: "Ram Ghat / Surya Ghat",
    subtitle: "Vishnu shrine + sun-god ghat",
    direction: "Pause beside the white-domed Ram Temple and look at Surya Ghat. Now, walk across the footbridge to cross over to the eastern bank of the Bagmati River.",
    question: "Have you crossed the footbridge and stepped onto the eastern bank?"
  },
  {
    code: "PASHU-05",
    name: "Panchadewal (Five Temples Courtyard)",
    subtitle: "Five temples ringed by a domed rest-house",
    direction: "Walk into the Panchadewal courtyard. Notice the 5 Nandi statues representing Shiva's heads on the west. The 5 steps of the pavilion represent Earth, Water, Fire, Air, and Sky. Head to the path that ascends into the forested hill.",
    question: "Have you reached the forest path heading up the hill?"
  },
  {
    code: "PASHU-06",
    name: "Mrigasthali Forest",
    subtitle: "The Golden Deer legend site",
    direction: "Follow the trail into the Mrigasthali forest where Shiva and Parvati once roamed as deer. Enjoy the cool shade and watch out for playful monkeys. Keep walking along the forest trail.",
    question: "Can you see the large dome structure of the Vishworupa Temple ahead?"
  },
  {
    code: "PASHU-07",
    name: "Vishworupa Temple",
    subtitle: "Shiva in his cosmic/universal form",
    direction: "Stand in front of the massive 108-foot Vishworupa Dome. Peer at the colossal statue of Shiva. Move further along the trail to the shikhara-style spire temple ahead.",
    question: "Can you see the tall stone shikhara spire of the Gorakhnath Temple?"
  },
  {
    code: "PASHU-08",
    name: "Gorakhnath Temple",
    subtitle: "18th-century shikhara-style temple",
    direction: "You are at Gorakhnath Temple, dedicated to the yogi saint. Compare this spire-like stone building to the wooden pagodas. Follow the path leading northwest towards the elder shrine.",
    question: "Have you reached the stone temple at the hillock — Kirateshwor?"
  },
  {
    code: "PASHU-09",
    name: "Kirateshwor Temple",
    subtitle: "Oldest ritual object in the complex, pre-300 CE",
    direction: "Enter the courtyard of Kirateshwor Temple. This ancient stone lingam is the bedrock of Pashupati. Exit and trace the path leading to the educational temple.",
    question: "Do you see the shrine of the silent teacher — Dakshinamurti?"
  },
  {
    code: "PASHU-10",
    name: "Dakshinamurti Temple",
    subtitle: "Shiva as the Lord of Education",
    direction: "This is Dakshinamurti, depicting Shiva teaching in silence. Take a moment of quiet reflection, then descend the steps on the eastern slope towards the sacred grove.",
    question: "Have you reached the quiet wooded valley before Guheshwori?"
  },
  {
    code: "PASHU-11",
    name: "Shlesmantak Van (Sacred Grove)",
    subtitle: "Contemplative pause point",
    direction: "Walk through Shlesmantak Van, a peaceful grove where sages historically meditated. Continue down the stone path towards the large temple enclave near the river loop.",
    question: "Can you see the entrance of the Guheshwori Temple complex?"
  },
  {
    code: "PASHU-12",
    name: "Guheshwori Temple",
    subtitle: "Second most important temple — a Shakti Peeth",
    direction: "Welcome to Guheshwori, representing Sati/Shakti (the divine feminine). Combined with the main Pashupatinath Temple, this forms the complete Shiva-Shakti pilgrimage loop. Head to the ghats on the river loop.",
    question: "Are you standing beside the Guheshwori river ghat?"
  },
  {
    code: "PASHU-13",
    name: "Guheshwori Ghat",
    subtitle: "Ritual bathing ghat near Guheshwori",
    direction: "Sit near Guheshwori Ghat where devotees bathe. Now trace the river path back south and head towards the western core temple area.",
    question: "Have you reached the single-story brass-roofed Rajarajeshwari Temple?"
  },
  {
    code: "PASHU-14",
    name: "Rajarajeshwari Temple",
    subtitle: "Brass-roofed temple with Ashta Bhairav carvings",
    direction: "Examine the exquisite wood struts depicting the eight Bhairavs. Move slightly to the south towards the cluster of tiny Shivalayas.",
    question: "Do you see the small cluster of four stone domes — Char Shivalaya?"
  },
  {
    code: "PASHU-15",
    name: "Char Shivalaya",
    subtitle: "Cluster of four Shivalaya shrines",
    direction: "Observe these four dense, domed standard shrines. Walk north, passing behind the main temple towards the sunken pit temple.",
    question: "Have you located the sunken pit shrine called Rudragadeshwor?"
  },
  {
    code: "PASHU-16",
    name: "Rudragadeshwor Temple",
    subtitle: "Shivalinga set inside a deep pit",
    direction: "Look down into the stone pit where the shivalinga is placed. This unique design is different from raised altars. Now head to the eastern bank to see the row of shrines.",
    question: "Do you see a straight line of fifteen miniature Shivalayas along the riverbank?"
  },
  {
    code: "PASHU-17",
    name: "Pandhra Shivalaya",
    subtitle: "Row of 15 miniature shivalinga shrines",
    direction: "Count the 15 identical shrines lining the bank. It represents the ancestral monuments of past kings. Continue north along the river to the goddess pageants.",
    question: "Do you see the pagoda-roofed Vatsaleshwori shrine nearby?"
  },
  {
    code: "PASHU-18",
    name: "Vatsaleshwori & Bhuwaneshwori Temples",
    subtitle: "Goddess shrines within the core",
    direction: "Look at the double-tiered pagoda of Vatsaleshwori. Now walk away from the temple complex core and cross the street to the outer neighborhood.",
    question: "Have you reached the outside street near Jayabageshwori Temple?"
  },
  {
    code: "PASHU-19",
    name: "Outer Periphery",
    subtitle: "Jayabageshwori, Charumati Vihar, Bankali Garden",
    direction: "You have arrived at the outer limits. Explore Jayabageshwori and the Buddhist Charumati Vihar. Finally, walk to Bankali Garden to sit down and rest. Your complete trial guide is finished!",
    question: "Are you resting in Bankali Garden, having completed the 19-stop trail?"
  }
];

// Global State
let currentStopIndex = 0;
let sseClients = []; // list of active Server-Sent Events connections

// SSE status broadcast helper
function broadcastUpdate() {
  const payload = {
    currentIndex: currentStopIndex,
    lastUpdated: Date.now()
  };
  sseClients.forEach(client => {
    client.res.write(`data: ${JSON.stringify(payload)}\n\n`);
  });
}

// REST routes
app.get('/api/state', (req, res) => {
  res.json({
    currentIndex: currentStopIndex,
    totalStops: STOPS.length,
    stops: STOPS.map((s, index) => ({
      code: s.code,
      name: s.name,
      subtitle: s.subtitle
    })),
    localIp: LOCAL_IP,
    port: PORT
  });
});

app.get('/api/stop/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);
  if (isNaN(index) || index < 0 || index >= STOPS.length) {
    return res.status(404).json({ error: "Stop not found" });
  }
  res.json({
    index,
    stop: STOPS[index],
    isCurrent: index === currentStopIndex
  });
});

app.post('/api/confirm', (req, res) => {
  const { index } = req.body;
  const parsedIndex = parseInt(index, 10);

  if (isNaN(parsedIndex) || parsedIndex < 0 || parsedIndex >= STOPS.length) {
    return res.status(400).json({ error: "Invalid stop index" });
  }

  // Allow advancing only if confirming the current active step (or if testing/forcing)
  if (parsedIndex === currentStopIndex) {
    currentStopIndex = (currentStopIndex + 1);
    broadcastUpdate();
    return res.json({ success: true, nextIndex: currentStopIndex, completed: currentStopIndex >= STOPS.length });
  } else {
    return res.status(400).json({
      error: `Out of sync. You tried confirming stop ${parsedIndex + 1}, but current active stop is ${currentStopIndex + 1}`,
      expectedIndex: currentStopIndex
    });
  }
});

app.post('/api/reset', (req, res) => {
  currentStopIndex = 0;
  broadcastUpdate();
  res.json({ success: true, index: 0 });
});

// SSE connection for the PC screen
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const clientId = Date.now();
  sseClients.push({ id: clientId, res });

  // Send initial message
  res.write(`data: ${JSON.stringify({ type: 'init', currentIndex: currentStopIndex })}\n\n`);

  req.on('close', () => {
    sseClients = sseClients.filter(c => c.id !== clientId);
  });
});

// Serve presenter page at base URL
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'presenter.html'));
});

// Serve mobile client for scan visits
app.get('/stop/:index', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'mobile.html'));
});

// Manual route to jump context if they scan directly
app.get('/scan/:index', (req, res) => {
  // Let this endpoint redirect directly to the mobile page in browser
  res.redirect(`/stop/${req.params.index}`);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=================================================`);
  console.log(`🕉️ Pashupatinath QR Trail Server Started!`);
  console.log(`- Local Link (PC): http://localhost:${PORT}`);
  console.log(`- Network Link (Mobile): http://${LOCAL_IP}:${PORT}`);
  console.log(`=================================================`);
});
