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
    direction: "You are at the Main Entry Gate. Scan this QR code to begin your sacred pilgrimage. The incense and river breeze welcome you to the Pashupatinath complex.",
    question: "Scan the QR code here at the Main Gate to begin your journey!",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/bankali-udhyan.jpg"
  },
  {
    code: "PASHU-02",
    name: "Main Pashupatinath Temple",
    subtitle: "The core of the complex — built 1697 CE",
    direction: "Walk straight ahead from the main gate towards the golden two-tiered pagoda roof. Admire the golden roofs and silver-plated doors. Non-Hindus may observe from the courtyard.",
    question: "Did you see the golden pagoda roof of the main Pashupatinath Temple?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/FB_IMG_1765935108478.jpg"
  },
  {
    code: "PASHU-03",
    name: "Aryaghat / Bhasmeshwor Ghat",
    subtitle: "Cremation ghats directly below the main temple",
    direction: "Head down the eastern steps to the Bagmati riverbank. You will reach Aryaghat, the royal cremation platform. Observe the solemn rituals respectfully.",
    question: "Did you witness the sacred cremation ceremonies at Aryaghat?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/cremation-ghats-ceremony-along-holy-bagmati-river-pashupatinath-temple-oct-oct-kathmandu-nepal-34924264.webp"
  },
  {
    code: "PASHU-04",
    name: "Ram Ghat / Surya Ghat",
    subtitle: "Vishnu shrine + sun-god ghat",
    direction: "Follow the riverside path downstream to the white-domed Ram Temple and Surya Ghat. Then walk across the footbridge to the eastern bank of the Bagmati River.",
    question: "Did you see the white-domed Ram Temple and cross the footbridge?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Vishnu_Temple_Ram_Mandir_Pasupatinath_Area_Pashupati_Kathmandu_Nepal_Rajesh_Dhungana_2.jpg"
  },
  {
    code: "PASHU-05",
    name: "Panchadewal (Five Temples Courtyard)",
    subtitle: "Five temples ringed by a domed rest-house",
    direction: "Walk into the Panchadewal courtyard on the eastern bank. Notice the 5 Nandi statues representing Shiva's five heads. Then find the path ascending into the forested hill.",
    question: "Did you explore the Panchadewal courtyard with its five temples?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Panchadewal_Pashupatinath_Kathmandu_Nepal_Rajesh_Dhungana_23-scaled.jpg"
  },
  {
    code: "PASHU-06",
    name: "Mrigasthali Forest",
    subtitle: "The Golden Deer legend site",
    direction: "Enter the Mrigasthali forest where Shiva and Parvati once roamed as golden deer. Enjoy the cool shade and watch for monkeys. Continue along the forest trail.",
    question: "Did you walk through the sacred Mrigasthali forest?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/gphoto_ChIJLyEV5X4Z6zkRO5oog5MP7XI_0.webp"
  },
  {
    code: "PASHU-07",
    name: "Vishworupa Temple",
    subtitle: "Shiva in his cosmic/universal form",
    direction: "Follow the forest path to the massive 108-foot Vishworupa dome. Admire the colossal statue of Shiva in his cosmic universal form.",
    question: "Did you see the grand Vishworupa dome temple?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/20241210_134046-scaled.jpg"
  },
  {
    code: "PASHU-08",
    name: "Gorakhnath Temple",
    subtitle: "18th-century shikhara-style temple",
    direction: "Continue along the trail to the Gorakhnath Temple, dedicated to the yogi saint. Admire the distinctive shikhara spire style — quite different from the pagoda temples.",
    question: "Did you visit the Gorakhnath shikhara-style temple?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Gorakhnath_or_Goraksanath_Temple_Mrigasthali_Pasupati_Kathmandu_Nepal_Rajesh_Dhungana_5-scaled.jpg"
  },
  {
    code: "PASHU-09",
    name: "Kirateshwor Temple",
    subtitle: "Oldest ritual object in the complex, pre-300 CE",
    direction: "Follow the path northwest to the hillock shrine of Kirateshwor. This ancient stone lingam predates recorded history. Enter and feel the ancient energy.",
    question: "Did you visit the ancient Kirateshwor Temple hillock shrine?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/images-2-1.jpg"
  },
  {
    code: "PASHU-10",
    name: "Dakshinamurti Temple",
    subtitle: "Shiva as the Lord of Education",
    direction: "Descend from Kirateshwor to the Dakshinamurti shrine, where Shiva teaches in silence. Take a moment of quiet meditation here.",
    question: "Did you meditate at the Dakshinamurti Temple — shrine of the silent teacher?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Guru_Dachhina_Temple_Pashupatinath_Kathmandu_Nepal_Rajesh_Dhungana_5-scaled.jpg"
  },
  {
    code: "PASHU-11",
    name: "Shlesmantak Van (Sacred Grove)",
    subtitle: "Contemplative pause point",
    direction: "Walk through Shlesmantak Van — a serene grove where sages meditated for centuries. Follow the stone path downward towards the large temple enclave near the river loop.",
    question: "Did you walk through the peaceful Shlesmantak Van sacred grove?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/gphoto_ChIJLyEV5X4Z6zkRO5oog5MP7XI_0.webp"
  },
  {
    code: "PASHU-12",
    name: "Guheshwori Temple",
    subtitle: "Second most important temple — a Shakti Peeth",
    direction: "Descend to the Guheshwori Temple, the second-most sacred site. Combined with the main temple, this Shiva-Shakti pairing completes the sacred loop. Head to the river ghats nearby.",
    question: "Did you visit the sacred Guheshwori Shakti Peeth temple?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/FB_IMG_1763220589464.jpg"
  },
  {
    code: "PASHU-13",
    name: "Guheshwori Ghat",
    subtitle: "Ritual bathing ghat near Guheshwori",
    direction: "Sit beside Guheshwori Ghat where devotees perform ritual bathing. Then trace the river path back south toward the western core temple area.",
    question: "Did you rest at the Guheshwori Ghat by the Bagmati River?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/caption.jpg"
  },
  {
    code: "PASHU-14",
    name: "Rajarajeshwari Temple",
    subtitle: "Brass-roofed temple with Ashta Bhairav carvings",
    direction: "Head back west to the Rajarajeshwari Temple. Examine the exquisite wooden struts depicting the eight Bhairavs on the brass-plated roof structure.",
    question: "Did you see the Rajarajeshwari Temple with its Bhairav carvings?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Rajrajeshwori_Durga_Temple_Pashupati_Kathmandu_Nepal_Rajesh_Dhungana.jpg"
  },
  {
    code: "PASHU-15",
    name: "Char Shivalaya",
    subtitle: "Cluster of four Shivalaya shrines",
    direction: "Walk south to the four dense, domed Char Shivalaya shrines. Then head north, passing behind the main temple towards the sunken pit shrine.",
    question: "Did you see the four stone-domed Char Shivalaya shrines?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/20241210_153657-scaled.jpg"
  },
  {
    code: "PASHU-16",
    name: "Rudragadeshwor Temple",
    subtitle: "Shivalinga set inside a deep pit",
    direction: "Find the Rudragadeshwor Temple — its unique shivalinga is placed inside a deep stone pit, unlike any raised altar. Then head east to the riverbank row of shrines.",
    question: "Did you look down into the unique sunken pit of Rudragadeshwor?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/images-3.jpg"
  },
  {
    code: "PASHU-17",
    name: "Pandhra Shivalaya",
    subtitle: "Row of 15 miniature shivalinga shrines",
    direction: "Walk to the eastern riverbank and count the 15 identical miniature shrines of Pandhra Shivalaya. These represent the ancestral monuments of past Nepali kings.",
    question: "Did you count the fifteen miniature Shivalayas along the riverbank?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Shivalaya_Pashupatinath_Kathmandu_Nepal_Rajesh_Dhungana_15-scaled.jpg"
  },
  {
    code: "PASHU-18",
    name: "Vatsaleshwori & Bhuwaneshwori Temples",
    subtitle: "Goddess shrines within the core",
    direction: "Visit the double-tiered pagoda of Vatsaleshwori and the nearby Bhuwaneshwori shrine. Then walk out of the core complex across the street to the outer neighborhood.",
    question: "Did you visit the goddess shrines of Vatsaleshwori and Bhuwaneshwori?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/Vatsaleshwari_Temple_Pashupatinath_Kathmandu_Nepal_Rajesh_Dhungana_4-scaled.jpg"
  },
  {
    code: "PASHU-19",
    name: "Outer Periphery",
    subtitle: "Jayabageshwori, Charumati Vihar, Bankali Garden",
    direction: "Explore the outer area: the Jayabageshwori three-storied pagoda and the Buddhist Charumati Vihar. Finally, rest in Bankali Garden — your 19-stop pilgrimage is complete!",
    question: "Are you resting in Bankali Garden, having completed the sacred trail?",
    image: "https://pashupati.gov.np/wp-content/uploads/2026/06/bankali-udhyan.jpg"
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
