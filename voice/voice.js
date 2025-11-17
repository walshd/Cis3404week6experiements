// --- Voice Recognition using annyang ---
if (annyang) {

  function speak(msg) {
    const s = new SpeechSynthesisUtterance(msg);
    speechSynthesis.speak(s);
  }

  const commands = {

    // Cross-page navigation
    "go to home": () => window.location = "index.html",
    "go to examples": () => window.location = "examples.html",
    "go to future": () => window.location = "future.html",

    // Shortcuts
    "home page": () => window.location = "index.html",
    "examples page": () => window.location = "examples.html",
    "future page": () => window.location = "future.html",

    // In-page navigation
    "scroll down": () => window.scrollBy({ top: 400, behaviour: "smooth" }),
    "scroll up": () => window.scrollBy({ top: -400, behaviour: "smooth" }),

    "top of page": () => window.scrollTo({ top: 0, behaviour: "smooth" }),
    "bottom of page": () => window.scrollTo({ top: document.body.scrollHeight, behaviour: "smooth" }),

    // Confirmation feedback
    "hello": () => speak("Hello coder, how can I help?"),

    "read heading": () => {
      const h = document.querySelector("h1");
      if (h) speak(h.textContent);
    },

    // Example of content interaction
    "highlight": () => {
      document.body.style.background = "#ffffcc";
      speak("Highlight applied");
    },
    "remove highlight": () => {
      document.body.style.background = "#f4f4f4";
      speak("Highlight removed");
    }
  };

  annyang.addCommands(commands);

  annyang.addCallback("result", function(phrases) {
    document.getElementById("mic-status").textContent =
      "Heard: " + phrases[0];
  });

  annyang.start({ autoRestart: true, continuous: true });
}
