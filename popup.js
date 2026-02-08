document.getElementById("start").addEventListener("click", () => {
    const minutes = Number(document.getElementById("interval").value);

    chrome.alarms.clearAll(() => {
        chrome.alarms.create("waterReminder", {
            periodInMinutes: minutes
        });
    });

    chrome.storage.sync.set({ interval: minutes });
    alert(`Reminder set for every ${minutes} minutes`);
});

document.getElementById("stop").addEventListener("click", () => {
    chrome.alarms.clearAll();
    alert("Water reminder stopped");
});