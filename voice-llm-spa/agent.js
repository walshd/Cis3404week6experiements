/* ----------------------------------------------------------
   OLLAMA STATUS POPUP — RUN AFTER DOM IS READY
----------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {

  async function checkOllamaStatus() {
    try {
      const res = await fetch("http://localhost:3000/api/intent", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text: "status check" })
      });

      // If JSON comes back, the server is alive
      const data = await res.json();
      if (data.intent) return true;

    } catch (err) {
      console.warn("⚠ Ollama intent server offline.");
      return false;
    }

    return false;
  }

  async function showPopupIfNeeded() {
    
  await new Promise(r => setTimeout(r, 250));
    const ok = await checkOllamaStatus();
    if (!ok) {
      const modal = document.getElementById("ollama-popup");
      if (modal) modal.style.display = "block";
    }
  }

  showPopupIfNeeded();

  // Close button
  const closeBtn = document.getElementById("close-ollama-popup");

  if (closeBtn) {
    closeBtn.onclick = () => {
      document.getElementById("ollama-popup").style.display = "none";
    };
  }

});



/* ----------------------------
   SPEECH RECOGNITION
-----------------------------*/

const recognition = new webkitSpeechRecognition();
recognition.continuous = true;
recognition.interimResults = false;
recognition.lang = "en-GB";
recognition.start();

document.getElementById("mic-status").innerText = "Listening…";

/* TTS unlock */
let ttsEnabled = false;
function enableTTS() {
  if (!ttsEnabled) {
    const u = new SpeechSynthesisUtterance("");
    speechSynthesis.speak(u);
    ttsEnabled = true;
  }
}
window.addEventListener("click", enableTTS);

/* Paragraph tracker */
let paragraphIndex = 0;

/* SECTION TO PAGE MAP */
const sectionToPage = {
  intro: "home",
  what: "home",
  why: "home",
  benefits: "home",

  vr: "examples",
  automotive: "examples",
  robotics: "examples",

  trends: "future",
  whycs: "future"
};

/* PAGE SWITCHING */
function showPage(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0,0);
  paragraphIndex = 0;
}

function goToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behaviour:"smooth" });
}

/* SPEAK */
function speak(text) {
  enableTTS();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1;
  u.pitch = 1;
  speechSynthesis.speak(u);
}

/* ----------------------------
   ON SPEECH RECOG RESULT
-----------------------------*/

recognition.onresult = async (event) => {
  const speech = event.results[event.results.length - 1][0].transcript.trim();

  document.getElementById("mic-status").innerText = "Heard: " + speech;

  const intent = await fetchIntent(speech);
  handleIntent(intent);
};

/* ----------------------------
   CALL OLLAMA INTENT API
-----------------------------*/

async function fetchIntent(text) {
  const res = await fetch("http://localhost:3000/api/intent", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ text })
  });

  return await res.json();
}

/* ----------------------------
   INTENT ROUTING
-----------------------------*/

function handleIntent(intent) {

  document.getElementById("ai-response").innerText =
    JSON.stringify(intent, null, 2);

  switch(intent.action) {

    case "go_to_page":
      showPage(intent.target);
      break;

    case "go_to_section": {
      const section = intent.target;
      const page = sectionToPage[section];

      if (!page) {
        speak("I cannot find that section.");
        break;
      }

      showPage(page);

      setTimeout(() => {
        const el = document.getElementById(section);
        if (el) el.scrollIntoView({ behaviour: "smooth" });
      }, 250);

      break;
    }

    case "scroll_down":
      window.scrollBy({ top: 500, behaviour: "smooth" });
      break;

    case "scroll_up":
      window.scrollBy({ top: -500, behaviour: "smooth" });
      break;

    case "highlight":
      document.querySelector(".section.active .container").style.background="#ffffcc";
      break;

    case "remove_highlight":
      document.querySelector(".section.active .container").style.background="white";
      break;

    case "read_next_paragraph": {
      const paras = document.querySelectorAll(".section.active .container p");
      if (paras.length === 0) return;

      if (paragraphIndex >= paras.length) paragraphIndex = 0;

      speak(paras[paragraphIndex].innerText.trim());
      paragraphIndex++;

      break;
    }

    case "read_heading": {
      let el = document.querySelector(".section.active h2") ||
               document.querySelector(".section.active h3");
      if (el) speak(el.textContent.trim());
      break;
    }

    case "answer_question":
      speak(intent.response || "Let me think about that.");
      break;

    default:
      speak("I did not quite understand that.");
  }
}
