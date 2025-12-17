// Variables globales
let difficulty = 'facile';
let isRecording = false;
let recognition = null;
let timer = 0;
let timerInterval = null;
let score = 0;
let recentClashes = [];

// Configuration des difficultés
const difficultySettings = {
    facile: {
        name: "Facile",
        aiSpeed: 2000,
        aiAccuracy: 0.6,
        responseTime: 3000
    },
    difficile: {
        name: "Difficile",
        aiSpeed: 1000,
        aiAccuracy: 0.8,
        responseTime: 1500
    },
    hardcore: {
        name: "Hardcore",
        aiSpeed: 500,
        aiAccuracy: 0.95,
        responseTime: 800
    }
};

// Banque de clashs par difficulté
const clashDatabase = {
    facile: [
        "T'es tellement lent que tu cours après les escargots",
        "Ta coiffure ressemble à un nid d'oiseau abandonné",
        "Tu chantes tellement mal que les chiens pleurent",
        "T'es plus perdu qu'un pingouin dans le désert",
        "Ton style vestimentaire date de l'ère des dinosaures"
    ],
    difficile: [
        "Tu es la preuve vivante que l'évolution peut faire marche arrière",
        "Si la stupidité était un art, tu serais Picasso",
        "Tu as le QI d'une huître et encore, je suis généreux",
        "Ta personnalité est aussi intéressante qu'une page blanche",
        "Tu es le genre de personne que même les GPS évitent"
    ],
    hardcore: [
        "T'es tellement inutile que même ta calculatrice affiche 'erreur' quand elle essaie de calculer ta valeur",
        "Si l'évolution était un jeu vidéo, t'es le seul bug qu'ils ont jamais corrigé en supprimant le joueur",
        "Ton cerveau est tellement vide qu'il y a de l'écho quand tu réfléchis",
        "Si la bêtise se mesurait en watts, tu pourrais alimenter une ville entière pendant un an",
        "T'es tellement insignifiant que même ton reflet dans le miroir est plus beau que toi",
        "T'es tellement moche que même ta mère a honte de t'avoir fait",
        "T'es comme un nuage, si tu disparais la journée devient belle",
        "Nous au moins avec ChatGPT sur les réseaux on flop pas",
        "J'aimerais t'insulter mais la nature s'en est chargée",
        "Ton cerveau est en mode avion mais t'as oublié de décoller",
        "Tu connais la différence entre toi et une énigme ? L'énigme a un sens",
        "Tu connais la différence entre toi et un oignon ? Lui au moins il fait pleurer"
    ]
};

// Phrases d'introduction avant le clash
const introPhrasesBeforeClash = [
    "Vas-y je balance la sauce",
    "Tiens, prends ça dans ta face",
    "Écoute bien ce que je vais te dire",
    "Attends, j'ai une bombe pour toi",
    "Prépare-toi, ça va faire mal",
    "Ok, tu l'auras voulu",
    "Laisse-moi te dire un truc",
    "Allez, c'est parti pour le carnage",
    "Tu vas morfler maintenant",
    "Attention, punchline en approche",
    "Vas-y j'envoie la sauce"
];

// Réactions de l'IA quand l'utilisateur dit un clash
const aiReactionsToUserClash = [
    "Oulalah ça pique un peu !",
    "Wow, t'as osé dire ça ?",
    "Hmm pas mal, mais j'ai mieux",
    "Tu crois vraiment me toucher avec ça ?",
    "Ah ouais ? Attends ma réponse",
    "C'est tout ce que t'as ?",
    "Pas mal, mais regarde ce que je vais te sortir",
    "Tu m'as chatouillé là, bravo",
    "Intéressant... à mon tour maintenant",
    "OK tu veux jouer à ça ? C'est parti"
];

// Initialisation du jeu
function initGame(selectedDifficulty) {
    difficulty = selectedDifficulty;
    console.log('Jeu initialise en mode: ' + difficulty);
    
    // Initialiser la reconnaissance vocale
    initSpeechRecognition();
    
    // Ajouter l'événement au micro
    const micButton = document.getElementById('micButton');
    micButton.addEventListener('click', toggleRecording);
    
    // Démarrer le timer
    startTimer();
}

// Initialiser la reconnaissance vocale
function initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.lang = 'fr-FR';
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onstart = function() {
            console.log('Reconnaissance vocale demarree');
            updateStatus('Parlez maintenant...');
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            console.log('Reconnu:', transcript);
            addUserMessage(transcript);
            generateAIResponse(transcript);
        };
        
        recognition.onerror = function(event) {
            console.error('Erreur de reconnaissance:', event.error);
            updateStatus('Erreur: ' + event.error);
            stopRecording();
        };
        
        recognition.onend = function() {
            console.log('Reconnaissance vocale terminee');
            stopRecording();
        };
    } else {
        alert('Votre navigateur ne supporte pas la reconnaissance vocale. Utilisez Chrome ou Edge.');
    }
}

// Démarrer/arrêter l'enregistrement
function toggleRecording() {
    if (!recognition) {
        alert('Reconnaissance vocale non disponible');
        return;
    }
    
    if (isRecording) {
        recognition.stop();
    } else {
        startRecording();
    }
}

// Démarrer l'enregistrement
function startRecording() {
    isRecording = true;
    const micButton = document.getElementById('micButton');
    micButton.classList.add('recording');
    updateStatus('Enregistrement en cours...');
    recognition.start();
}

// Arrêter l'enregistrement
function stopRecording() {
    isRecording = false;
    const micButton = document.getElementById('micButton');
    micButton.classList.remove('recording');
    updateStatus('Cliquez sur le micro pour parler');
}

// Mettre à jour le statut
function updateStatus(message) {
    document.getElementById('statusText').textContent = message;
}

// Ajouter un message utilisateur
function addUserMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = '<div class="avatar">👤</div><div class="message-content"><p>' + text + '</p></div>';
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Ajouter un message IA
function addAIMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ai-message';
    messageDiv.innerHTML = '<div class="avatar">🤖</div><div class="message-content"><p>' + text + '</p></div>';
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Synthèse vocale
    speakText(text);
}

// Faire parler l'IA avec la synthèse vocale
function speakText(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        window.speechSynthesis.speak(utterance);
    }
}

// Obtenir un clash non répété
function getRandomClash() {
    const clashList = clashDatabase[difficulty];
    let availableClashes = clashList.filter(clash => !recentClashes.includes(clash));
    
    // Si tous les clashs ont été utilisés récemment, réinitialiser
    if (availableClashes.length === 0) {
        recentClashes = [];
        availableClashes = clashList;
    }
    
    const randomClash = availableClashes[Math.floor(Math.random() * availableClashes.length)];
    
    // Ajouter le clash à l'historique
    recentClashes.push(randomClash);
    
    // Garder seulement les 5 derniers clashs
    if (recentClashes.length > 5) {
        recentClashes.shift();
    }
    
    return randomClash;
}

// Générer une réponse de l'IA
function generateAIResponse(userInput) {
    const settings = difficultySettings[difficulty];
    
    // Vérifier si l'utilisateur demande de commencer ou un autre clash
    const userInputLower = userInput.toLowerCase();
    const startKeywords = ['commence', 'commencer', 'vas-y', 'go', 'allez', 'balance', 'démarre', 'start', 'autre', 'suivant', 'encore', 'next'];
    const shouldStartClash = startKeywords.some(keyword => userInputLower.includes(keyword));
    
    // Détecter si l'utilisateur a dit un clash
    const clashKeywords = ['tu es', 't\'es', 'tellement', 'nul', 'stupide', 'idiot', 'débile'];
    const isUserClash = userInput.length > 20 || clashKeywords.some(keyword => userInputLower.includes(keyword));
    
    if (shouldStartClash) {
        // Afficher que l'IA prépare son clash
        updateStatus('L\'IA prépare son clash...');
        
        // D'abord l'intro
        setTimeout(() => {
            const randomIntro = introPhrasesBeforeClash[Math.floor(Math.random() * introPhrasesBeforeClash.length)];
            addAIMessage(randomIntro);
            
            // Puis le clash après un court délai
            setTimeout(() => {
                const randomClash = getRandomClash();
                addAIMessage(randomClash);
                
                score += 10;
                updateScore();
                updateStatus('Cliquez sur le micro pour parler');
            }, 1500);
            
        }, settings.responseTime);
    } else if (isUserClash) {
        // L'utilisateur a dit un clash, réagir puis contre-attaquer
        updateStatus('L\'IA contre-attaque...');
        
        setTimeout(() => {
            // Réaction
            const randomReaction = aiReactionsToUserClash[Math.floor(Math.random() * aiReactionsToUserClash.length)];
            addAIMessage(randomReaction);
            
            // Puis le contre-clash
            setTimeout(() => {
                const randomClash = getRandomClash();
                addAIMessage(randomClash);
                
                score += 15;
                updateScore();
                updateStatus('Cliquez sur le micro pour parler');
            }, 1500);
            
        }, settings.responseTime);
    } else {
        // Réponse normale
        updateStatus('L\'IA réfléchit...');
        
        setTimeout(() => {
            const responses = [
                "Dis 'commence' pour que je balance mon clash !",
                "Attends, tu veux que je commence ? Dis-le clairement !",
                "Tu veux un clash ? Demande-moi de commencer !",
                "Je t'attends... dis 'commence' et je te détruit",
                "Quoi ? Parle plus fort ! Dis 'vas-y' ou 'commence' !"
            ];
            
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            addAIMessage(randomResponse);
            updateStatus('Cliquez sur le micro pour parler');
            
        }, settings.responseTime);
    }
}

// Démarrer le timer
function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        updateTimer();
    }, 1000);
}

// Mettre à jour l'affichage du timer
function updateTimer() {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    const secondsStr = seconds < 10 ? '0' + seconds : seconds;
    document.getElementById('timer').textContent = minutes + ':' + secondsStr;
}

// Mettre à jour le score
function updateScore() {
    document.getElementById('score').textContent = score;
}
