async function playSound() {
    const hasDoc = await chrome.offscreen.hasDocument();

    if (!hasDoc) {
        await chrome.offscreen.createDocument({
            url: "offscreen.html",
            reasons: ["AUDIO_PLAYBACK"],
            justification: "Play water reminder sound"
        });
    }
}

async function showBottomBar() {
    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab?.id) return;

    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
            if (document.getElementById("water-reminder-bar")) return;

            const bar = document.createElement("div");
            bar.id = "water-reminder-bar";

            // Injecting a small style tag for the animations
            const style = document.createElement('style');
            style.textContent = `
                @keyframes water-pulse {
                    0% { transform: scale(1); filter: drop-shadow(0 0 0px #38bdf8); }
                    50% { transform: scale(1.1); filter: drop-shadow(0 0 8px #38bdf8); }
                    100% { transform: scale(1); filter: drop-shadow(0 0 0px #38bdf8); }
                }
                @keyframes progress-drain {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `;
            document.head.appendChild(style);

            bar.innerHTML = `
                <div style="font-size: 24px; animation: water-pulse 2s infinite;">💧</div>
                <div style="display: flex; flex-direction: column; gap: 2px;">
                    <span style="font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 13px; letter-spacing: 0.5px; color: #fff;">
                        HYDRATION_REQUIRED
                    </span>
                    <span style="font-family: sans-serif; font-size: 12px; color: #94a3b8;">
                        Execute <code style="background: #1e293b; padding: 2px 4px; border-radius: 4px; color: #38bdf8;">drink()</code> to continue...
                    </span>
                </div>
                <button id="close-water-bar" style="background: none; border: none; color: #64748b; cursor: pointer; padding: 4px; margin-left: 8px; font-size: 16px;">&times;</button>
                <div style="position: absolute; bottom: 0; left: 0; height: 3px; background: #38bdf8; animation: progress-drain 4s linear forwards; border-radius: 0 0 16px 16px;"></div>
            `;

            // Professional Styles
            Object.assign(bar.style, {
                position: "fixed",
                bottom: "-100px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(15, 23, 42, 0.85)", // Semi-transparent Slate 900
                backdropFilter: "blur(12px)",
                webkitBackdropFilter: "blur(12px)",
                color: "#f8fafc",
                padding: "14px 24px",
                borderRadius: "16px",
                display: "flex",
                alignItems: "center",
                gap: "16px",
                zIndex: "2147483647", // Max z-index
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(56, 189, 248, 0.2)",
                transition: "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)", // Bouncy entrance
                minWidth: "300px"
            });

            document.body.appendChild(bar);

            // Close button logic
            const closeBtn = bar.querySelector("#close-water-bar");
            closeBtn.onclick = () => {
                bar.style.bottom = "-100px";
                bar.style.opacity = "0";
                setTimeout(() => bar.remove(), 8000);
            };

            // Slide up
            setTimeout(() => {
                bar.style.bottom = "32px";
            }, 100);

            // Auto-dismiss
            setTimeout(() => {
                if (document.body.contains(bar)) {
                    bar.style.bottom = "-100px";
                    bar.style.opacity = "0";
                    setTimeout(() => bar.remove(), 500);
                }
            }, 4100);
        }
    });
}

chrome.alarms.onAlarm.addListener(async () => {
    chrome.notifications.create({
        type: "basic",
        iconUrl: "icon.png",
        title: "Time to Drink Water",
        message: "Hydration check! Take a sip and keep coding."
    });

    await playSound();
    await showBottomBar();
});