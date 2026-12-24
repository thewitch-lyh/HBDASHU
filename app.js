
document.addEventListener("DOMContentLoaded", () => {

    const welcome = document.querySelector(".welcome-page");
    const archive = document.querySelector(".archive-page");

    const enterButton = document.getElementById("enterButton");
    const backButtons = document.querySelectorAll("[data-back]");

    // PAGE 1 ENTRANCE

    if (welcome) {
        requestAnimationFrame(() => {
            welcome.classList.add("page-loaded");
        });
    }

    // OPEN THE ARCHIVE

    function openArchive() {

        if (!welcome || !archive) return;

        welcome.classList.add("leaving");

        enterButton.disabled = true;

        setTimeout(() => {

            welcome.style.display = "none";

            archive.classList.add("is-active");

            window.scrollTo({
                top: 0,
                behavior: "instant"
            });

        }, 650);

    }

    if (enterButton) {
        enterButton.addEventListener("click", openArchive);
    }

    // RETURN TO THE BEGINNING

    backButtons.forEach(button => {

        button.addEventListener("click", () => {

            archive.classList.remove("is-active");

            welcome.style.display = "flex";
            welcome.classList.remove("leaving");

            enterButton.disabled = false;
            enterButton.innerHTML =
                'ENTER THE EXPERIENCE <span>↗</span>';

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    });

    // ARCHIVE FILTERS

    const filterButtons =
        document.querySelectorAll(".archive-filter");

    const archiveItems =
        document.querySelectorAll(".archive-item");

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            const selected = button.dataset.filter;

            filterButtons.forEach(filter => {
                filter.classList.remove("active");
            });

            button.classList.add("active");

            archiveItems.forEach(item => {

                const category = item.dataset.category;

                item.hidden =
                    selected !== "all" && category !== selected;

            });

        });

    });

    // PAGE 3 — OPEN LETTERS

    const letterOverlay = document.getElementById("letterOverlay");
    const modalLetter = document.getElementById("modalLetter");
    const modalEyebrow = document.getElementById("modalEyebrow");
    const closeLetter = document.getElementById("closeLetter");

    const letters = {
        me: {
            title: "A LETTER FROM ME",
            content: `Dear Ashu,

HAPPY BIRTHDAYYYY!!

First of all, congratulations on surviving another year of being you. Honestly, the dedication it takes to be this ridiculous deserves an award.

I don't think you realise how many little moments make a friendship special. The random conversations, the nonsense, the jokes that probably aren't even funny to anyone else, and all those moments that somehow become memories.

I hope this year brings you everything you've been quietly wishing for. New experiences, unexpected happiness, big achievements, tiny victories, and people who make life feel a little lighter.

And please, never stop being your wonderfully weird self. The world already has enough boring people.

I'm genuinely glad I got to know you, and I'm glad you're part of my story. I hope when you look back at this year, you find a hundred reasons to smile.

Here's to another year of questionable decisions, ridiculous conversations, unforgettable memories and me being an absolute nuisance.

Happy birthday, Ashu.

With love,
Your favourite nuisance ♡`
        },

        honey: {
            title: "A LETTER FROM HONEY",
            content: `Dear Ashu,

Happiest birthday, bro!!

Another year older, another year of memories, laughter and everything in between.

I hope this year turns out to be one of your best ones yet. May you achieve the things you work for, discover new things, meet good people and have countless reasons to be happy.

Keep being yourself, keep doing your thing, and don't let the little things get in the way of the bigger picture.

I'm glad to have you as a friend. Here's to more memories, more laughs and many more birthdays to celebrate.

Have an amazing day, and enjoy every bit of it!

Happy birthday, Ashu!

— Honey`
        }
    };

    document.querySelectorAll("[data-letter]").forEach(button => {
        button.addEventListener("click", () => {
            const letter = letters[button.dataset.letter];

            if (!letter) return;

            modalEyebrow.textContent = letter.title;
            modalLetter.textContent = letter.content;
            letterOverlay.classList.add("show");
        });
    });

    function closeLetterPopup() {
        letterOverlay.classList.remove("show");
    }

    if (closeLetter) {
        closeLetter.addEventListener("click", closeLetterPopup);
    }

    if (letterOverlay) {
        letterOverlay.addEventListener("click", event => {
            if (event.target === letterOverlay) {
                closeLetterPopup();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeLetterPopup();
        }
    });


});


function toggleLetter(id, button) {
    const letter = document.getElementById(id);

    if (letter.style.display === "block") {
        letter.style.display = "none";
        button.textContent = id === "myLetter"
            ? "Open my letter 💌"
            : "Open Honey's letter 💌";
    } else {
        letter.style.display = "block";
        button.textContent = "Close letter ↑";
    }
}


function revealSecret(id) {
    const message = document.getElementById(id);

    if (message.style.display === "block") {
        message.style.display = "none";
    } else {
        message.style.display = "block";
    }
}

/* BIRTHDAY CAKE */

let candlesBlown = false;
let micStream = null;
let audioContext = null;

function putOutCandles() {

    if (candlesBlown) return;

    candlesBlown = true;

    document.querySelectorAll('.flame').forEach(flame => {
        flame.classList.add('off');
    });

    document.getElementById('cake-instruction').textContent =
        "YOU DID ITTT!! 🎉";

    document.getElementById('cake-hint').textContent =
        "Wish made. Candles blown. Birthday unlocked.";

    document.getElementById('birthdayReveal').classList.add('show');

    document.querySelector('.cake-controls').style.display = 'none';

    stopMicrophone();
}

async function startBlowing() {

    if (candlesBlown) return;

    const hint = document.getElementById('cake-hint');

    try {
        micStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new AudioContext();

        const source = audioContext.createMediaStreamSource(micStream);
        const analyser = audioContext.createAnalyser();

        analyser.fftSize = 256;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);

        hint.textContent = "MIC ON! Now blow towards your screen! 🎤";

        function listenForBlow() {

            if (candlesBlown) return;

            analyser.getByteTimeDomainData(data);

            let sum = 0;

            for (let i = 0; i < data.length; i++) {
                const value = (data[i] - 128) / 128;
                sum += value * value;
            }

            const volume = Math.sqrt(sum / data.length);

            if (volume > 0.17) {
                putOutCandles();
                return;
            }

            requestAnimationFrame(listenForBlow);
        }

        listenForBlow();

    } catch (error) {
        hint.textContent =
            "Microphone unavailable? No worries, tap the candles below!";
    }
}

function stopMicrophone() {

    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
        micStream = null;
    }

    if (audioContext && audioContext.state !== "closed") {
        audioContext.close();
        audioContext = null;
    }
}
