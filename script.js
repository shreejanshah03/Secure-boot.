
const $ = id => document.getElementById(id);

let current = -1;
let timer = null;
let paused = false;
let threats = 0;
let packets = 0;
let blocked = 0;
let authenticated = false;

const services = [
    {
        id: "secure",
        icon: "🔏",
        name: "Secure Boot Verification",
        desc: "Verifies the digital signatures of boot components before execution.",
        stage: 1
    },
    {
        id: "antivirus",
        icon: "🛡️",
        name: "Antivirus Engine",
        desc: "Initializes malware detection and real-time file protection.",
        stage: 4
    },
    {
        id: "firewall",
        icon: "🔥",
        name: "Firewall Service",
        desc: "Enables network filtering and connection control.",
        stage: 5
    },
    {
        id: "auth",
        icon: "🔐",
        name: "Authentication Service",
        desc: "Prepares user identity verification mechanisms.",
        stage: 6
    },
    {
        id: "access",
        icon: "🔑",
        name: "Access Control",
        desc: "Initializes user and application permissions.",
        stage: 7
    },
    {
        id: "monitor",
        icon: "📡",
        name: "Security Monitoring",
        desc: "Monitors security events and service health.",
        stage: 8
    }
];

const stages = [
    {
        title: "Power On",
        desc: "The computer receives power and the processor begins executing firmware instructions.",
        log: "Power supply initialized. CPU startup initiated.",
        percent: 8
    },
    {
        title: "BIOS / UEFI POST",
        desc: "Firmware performs a Power-On Self-Test and initializes memory, storage and hardware devices.",
        log: "POST completed. RAM and hardware checks passed.",
        percent: 18
    },
    {
        title: "Secure Boot Verification",
        desc: "The firmware checks trusted digital signatures of boot components to help prevent unauthorized boot code.",
        log: "Secure Boot verification passed. Trusted boot component accepted.",
        percent: 29
    },
    {
        title: "Bootloader and Kernel",
        desc: "The bootloader loads the operating system kernel, which begins initializing the system.",
        log: "Bootloader executed. Kernel loaded into memory.",
        percent: 40
    },
    {
        title: "Antivirus Initialization",
        desc: "The antivirus engine initializes its detection components and prepares real-time protection.",
        log: "Antivirus engine initialized. Protection engine ready.",
        percent: 51
    },
    {
        title: "Firewall Initialization",
        desc: "The firewall loads network filtering rules and prepares to control incoming and outgoing traffic.",
        log: "Firewall activated. Network filtering rules loaded.",
        percent: 62
    },
    {
        title: "Authentication Initialization",
        desc: "The operating system prepares the login process and identity verification mechanisms.",
        log: "Authentication subsystem initialized.",
        percent: 73
    },
    {
        title: "Access Control Initialization",
        desc: "The system prepares permission checks and resource access policies.",
        log: "Access control policies loaded.",
        percent: 83
    },
    {
        title: "Security Monitoring",
        desc: "Security monitoring starts checking system events, protection status and possible threats.",
        log: "Security monitoring initialized. Event collection active.",
        percent: 93
    },
    {
        title: "System Ready",
        desc: "The simulated boot sequence is complete. The system is ready to display its secure login screen.",
        log: "Startup completed. All simulated security components ready.",
        percent: 100
    }
];

// NAVIGATION

document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav").forEach(b =>
            b.classList.remove("active")
        );

        document.querySelectorAll(".page").forEach(p =>
            p.classList.remove("active")
        );

        button.classList.add("active");
        $(button.dataset.page).classList.add("active");
    });
});

// EVENT LOGS

function addLog(message, type = "good") {
    const time = new Date().toLocaleTimeString();

    const line = document.createElement("p");
    line.className = `log-line ${type}`;
    line.textContent = `[${time}] ${message}`;

    const logs = $("eventLogs");
    if (logs.querySelector(".muted")) {
        logs.innerHTML = "";
    }

    logs.appendChild(line);
    logs.scrollTop = logs.scrollHeight;
}

function terminalLog(message, type = "good") {
    const line = document.createElement("p");
    line.className = `log-line ${type}`;
    line.textContent = `> ${message}`;

    const terminal = $("bootTerminal");

    if (terminal.querySelector(".muted")) {
        terminal.innerHTML = "";
    }

    terminal.appendChild(line);
    terminal.scrollTop = terminal.scrollHeight;
}

function notify(message) {
    $("toast").textContent = message;
    $("toast").style.display = "block";

    setTimeout(() => {
        $("toast").style.display = "none";
    }, 2500);
}

// RENDER SERVICES

function renderServices() {
    $("securityGrid").innerHTML = "";
    $("overviewServices").innerHTML = "";

    services.forEach(service => {
        const active = current >= service.stage;

        $("securityGrid").innerHTML += `
            <div class="security-card">
                <div class="symbol">${service.icon}</div>
                <h3>${service.name}</h3>
                <p>${service.desc}</p>
                <div class="service-footer">
                    <span>INITIALIZATION</span>
                    <b class="${active ? "on" : "off"}">
                        ${active ? "● ACTIVE" : "○ PENDING"}
                    </b>
                </div>
            </div>
        `;

        $("overviewServices").innerHTML += `
            <div class="overview-row">
                <span>${service.icon} ${service.name}</span>
                <b class="${active ? "on" : "off"}">
                    ${active ? "ACTIVE" : "PENDING"}
                </b>
            </div>
        `;
    });

    const count = services.filter(s => current >= s.stage).length;

    $("activeCount").textContent = `${count}/6`;

    $("sideStatus").textContent =
        current === 9 ? "READY" :
        current < 0 ? "OFFLINE" : "BOOTING";

    $("sideStatus").style.color =
        current === 9 ? "var(--green)" : "var(--yellow)";

    $("sideDot").style.background =
        current === 9 ? "var(--green)" : "var(--yellow)";

    $("sideMessage").textContent =
        current === 9 ? "System initialized" :
        current < 0 ? "Waiting for startup" : "Initializing services";
}

// BOOT TIMELINE

function renderTimeline() {
    $("timeline").innerHTML = "";

    stages.forEach((stage, index) => {
        const state =
            index < current ? "done" :
            index === current ? "current" : "";

        $("timeline").innerHTML += `
            <div class="timeline-item ${state}">
                <div class="timeline-dot"></div>
                <div>
                    <b>${stage.title}</b>
                    <p>${index < current ? "Completed" :
                        index === current ? "Currently running" :
                        "Waiting"}</p>
                </div>
            </div>
        `;
    });

    $("bootStages").innerHTML = stages.map((stage, index) => `
        <div class="stage-card ${index <= current ? "done" : ""}">
            <h4>${index + 1}. ${stage.title}</h4>
            <p>${stage.desc}</p>
        </div>
    `).join("");
}

// UPDATE DASHBOARD

function updateDashboard() {
    if (current < 0) return;

    const stage = stages[current];
    const percent = stage.percent;

    $("progress").textContent = percent + "%";
    $("metricProgress").textContent = percent + "%";
    $("progressBar").style.width = percent + "%";

    $("ring").style.background =
        `conic-gradient(var(--cyan) ${percent}%, #26394c ${percent}%)`;

    $("mainState").textContent = stage.title;
    $("bootDescription").textContent = stage.desc;
    $("stage").textContent = stage.title;
    $("stepNumber").textContent = `${current + 1} / 10`;

    $("systemClock").textContent =
        current === 9 ? "SYSTEM ONLINE" : "BOOT IN PROGRESS";

    $("networkStatus").textContent =
        current >= 5 ? "MONITORING" : "OFFLINE";

    $("networkBadge").textContent =
        current >= 5 ? "ACTIVE" : "OFFLINE";

    $("connection").textContent =
        current >= 5 ? "ACTIVE" : "OFFLINE";

    $("networkDescription").textContent =
        current >= 5
        ? "Firewall monitoring is active. Network traffic is being simulated."
        : "Network monitoring will become available during startup.";

    $("powerSymbol").textContent = "⏻";

    renderServices();
    renderTimeline();
    updateControls();

    if (current >= 5) {
        $("packets").textContent = packets;
    }
}

// STEP EXECUTION

function executeStep(index) {
    if (index < 0 || index >= stages.length) return;

    current = index;

    const stage = stages[index];

    updateDashboard();

    terminalLog(stage.log);
    addLog(stage.log);

    if (index === 2) {
        terminalLog("Checking trusted boot signature...", "warn");
    }

    if (index === 4) {
        terminalLog("Real-time scanning module ready.");
    }

    if (index === 5) {
        terminalLog("Incoming and outgoing traffic filtering enabled.");
    }

    if (index === 9) {
        stopAuto();
        $("startBtn").disabled = true;
        $("loginOverlay").style.display = "flex";

        addLog("System startup completed. Waiting for user authentication.");
        notify("Boot completed. Login verification required.");
    }
}

// PLAYBACK CONTROLS

function updateControls() {
    $("nextBtn").disabled = current < 0 || current >= 9;
    $("pauseBtn").disabled = current < 0 || current >= 9;
}

function nextStep() {
    if (current >= 0 && current < 9) {
        executeStep(current + 1);
    }
}

function startBoot() {
    if (current !== -1) return;

    $("startBtn").disabled = true;

    addLog("Boot sequence initiated.");
    terminalLog("SecureBoot educational simulation started.");

    executeStep(0);
    notify("System startup initiated.");
}

function pauseBoot() {
    if (timer) {
        stopAuto();
        paused = true;
        $("pauseBtn").textContent = "▶ RESUME";
        return;
    }

    if (paused) {
        paused = false;
        $("pauseBtn").textContent = "Ⅱ PAUSE";
        autoPlay();
    }
}

function autoPlay() {
    if (current < 0 || current >= 9) return;

    paused = false;
    $("pauseBtn").textContent = "Ⅱ PAUSE";

    stopAuto();

    timer = setInterval(() => {
        if (current < 9) {
            nextStep();
        } else {
            stopAuto();
        }
    }, 2300);
}

function stopAuto() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

// LOGIN SIMULATION

$("loginBtn").addEventListener("click", () => {
    const username = $("username").value.trim();
    const password = $("password").value;

    if (username === "admin" && password === "Secure123") {
        authenticated = true;

        $("loginMessage").textContent = "Identity verified successfully.";
        $("loginMessage").style.color = "var(--green)";

        addLog("User authentication successful.");
        addLog("Access permissions verified.");

        setTimeout(() => {
            $("loginOverlay").style.display = "none";
            $("successOverlay").style.display = "flex";
        }, 900);

    } else {
        $("loginMessage").textContent =
            "Access denied. Invalid username or password.";

        addLog("Authentication failed. Invalid credentials.", "bad");
    }
});

$("finishBtn").addEventListener("click", () => {
    if (!authenticated) return;

    $("successOverlay").style.display = "none";

    $("mainState").textContent = "Welcome, Administrator";
    $("bootDescription").textContent =
        "Authentication successful. The simulated system is ready.";

    $("sideMessage").textContent = "Administrator logged in";

    addLog("Administrator entered the simulated operating system.");

    notify("Welcome to SecureBoot!");
});

// THREAT SIMULATION

function threatResult(title, message) {
    const result = document.createElement("div");
    result.className = "result-item";

    const heading = document.createElement("b");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;

    result.append(heading, description);

    $("threatResults").prepend(result);

    threats++;
    $("threatCount").textContent = threats;
    $("threatBadge").textContent = threats + " EVENT(S)";
}

$("malwareBtn").addEventListener("click", () => {
    if (current < 9) {
        notify("Complete the boot sequence first.");
        return;
    }

    addLog("Suspicious file submitted to simulated antivirus.", "warn");

    notify("Scanning suspicious file...");

    $("malwareBtn").disabled = true;

    setTimeout(() => {
        threatResult(
            "⚠ MALWARE DETECTED",
            "The simulated antivirus engine identified suspicious_file.exe as a threat and moved it to a simulated quarantine."
        );

        addLog("Malware detected. Simulated quarantine action completed.", "bad");

        $("malwareBtn").disabled = false;
    }, 1400);
});

$("attackBtn").addEventListener("click", () => {
    if (current < 9) {
        notify("Complete the boot sequence first.");
        return;
    }

    addLog("Unauthorized incoming connection simulated.", "warn");

    notify("Firewall inspecting incoming connection...");

    $("attackBtn").disabled = true;

    setTimeout(() => {
        blocked++;
        packets++;

        $("blocked").textContent = blocked;
        $("packets").textContent = packets;

        threatResult(
            "🛡 CONNECTION BLOCKED",
            "The simulated firewall rejected an unauthorized incoming connection based on its configured security policy."
        );

        addLog("Firewall blocked simulated unauthorized connection.", "bad");

        $("attackBtn").disabled = false;
    }, 1400);
});

// RESET

function resetSimulation() {
    stopAuto();

    current = -1;
    paused = false;
    threats = 0;
    packets = 0;
    blocked = 0;
    authenticated = false;

    $("startBtn").disabled = false;
    $("pauseBtn").disabled = true;
    $("nextBtn").disabled = true;

    $("pauseBtn").textContent = "Ⅱ PAUSE";

    $("progress").textContent = "0%";
    $("metricProgress").textContent = "0%";
    $("progressBar").style.width = "0%";

    $("ring").style.background =
        "conic-gradient(var(--cyan) 0%, #26394c 0%)";

    $("mainState").textContent = "System Powered Off";
    $("bootDescription").textContent =
        "Press Start Boot to initialize the operating system.";

    $("stage").textContent = "Awaiting initialization";
    $("stepNumber").textContent = "0 / 10";

    $("systemClock").textContent = "SYSTEM OFFLINE";

    $("activeCount").textContent = "0/6";
    $("threatCount").textContent = "0";
    $("networkStatus").textContent = "OFFLINE";
    $("packets").textContent = "0";
    $("blocked").textContent = "0";
    $("connection").textContent = "OFFLINE";
    $("networkBadge").textContent = "OFFLINE";

    $("loginOverlay").style.display = "none";
    $("successOverlay").style.display = "none";

    $("loginMessage").textContent = "";
    $("password").value = "";

    $("threatResults").textContent =
        "No simulated threats detected.";

    $("threatBadge").textContent = "NO EVENTS";

    $("eventLogs").innerHTML =
        '<p class="muted">No events recorded.</p>';

    $("bootTerminal").innerHTML =
        '<p class="muted">Waiting for boot process...</p>';

    $("startBtn").disabled = false;

    renderServices();
    renderTimeline();
    updateControls();

    $("sideStatus").textContent = "OFFLINE";
    $("sideStatus").style.color = "var(--yellow)";
    $("sideDot").style.background = "var(--yellow)";
    $("sideMessage").textContent = "Waiting for startup";

    $("mainState").textContent = "System Powered Off";

    notify("Simulation reset successfully.");
}

// BUTTON EVENTS

$("startBtn").addEventListener("click", startBoot);
$("nextBtn").addEventListener("click", nextStep);
$("pauseBtn").addEventListener("click", pauseBoot);
$("resetBtn").addEventListener("click", resetSimulation);

$("clearLogs").addEventListener("click", () => {
    $("eventLogs").innerHTML =
        '<p class="muted">Logs cleared.</p>';

    notify("Event log display cleared.");
});

// INITIALIZATION

renderServices();
renderTimeline();

$("systemClock").textContent = "SYSTEM OFFLINE";
