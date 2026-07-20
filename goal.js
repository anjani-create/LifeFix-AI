
let lfxgGoals = JSON.parse(localStorage.getItem("lfxg_goals")) || [];
let lfxgXP = JSON.parse(localStorage.getItem("lfxg_xp")) || 0;
let lfxgChart;

if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
}

function lfxgSave() {
    localStorage.setItem("lfxg_goals", JSON.stringify(lfxgGoals));
    localStorage.setItem("lfxg_xp", lfxgXP);

}

function lfxgUpdateXP(p) {

    lfxgXP += p;
    lfxgSave();
    document.getElementById("lfxg-xp").innerText = lfxgXP;
    document.getElementById("lfxg-level").innerText =
        Math.floor(lfxgXP / 100) + 1;
}

function lfxgAdd() {
    const name = document.getElementById("lfxg-name").value;
    const date = document.getElementById("lfxg-date").value;
    const cat = document.getElementById("lfxg-cat").value;

    if (!name){

    alert("Please enter a goal.");

    return;

    }

    lfxgGoals.push({
        id: Date.now(),
        name,
        date,
        category: cat,
        progress: 0,
    });
    lfxgSave();
    lfxgRender();
    document.getElementById("lfxg-name").value = "";
    document.getElementById("lfxg-date").value = "";
    document.getElementById("lfxg-mood").value="";
}




function lfxgSuggest() {

    const mood = document.getElementById("lfxg-mood").value.toLowerCase();
    const category = document.getElementById("lfxg-cat").value;

    let suggestion = "";

    switch(category){

        case "Study":

            if(mood.includes("sad"))
                suggestion = "Revise one chapter";

            else if(mood.includes("happy"))
                suggestion = "Complete one practice test";

            else if(mood.includes("stress"))
                suggestion = "Study for 20 minutes";

            else
                suggestion = "Read for 30 minutes";

        break;


        case "Fitness":

            if(mood.includes("sad"))
                suggestion = "Take a 20-minute walk";

            else if(mood.includes("happy"))
                suggestion = "Complete a full workout";

            else if(mood.includes("stress"))
                suggestion = "Do 10 minutes yoga";

            else
                suggestion = "Stretch for 15 minutes";

        break;


        case "Startup":

            if(mood.includes("sad"))
                suggestion = "Write one new idea";

            else if(mood.includes("happy"))
                suggestion = "Build one feature";

            else if(mood.includes("stress"))
                suggestion = "Plan tomorrow's tasks";

            else
                suggestion = "Research one competitor";

        break;


        case "Personal":

            if(mood.includes("sad"))
                suggestion = "Call a close friend";

            else if(mood.includes("happy"))
                suggestion = "Learn a new hobby";

            else if(mood.includes("stress"))
                suggestion = "Meditate for 10 minutes";

            else
                suggestion = "Organize your room";

        break;

    }

    document.getElementById("lfxg-name").value = suggestion;

}

function lfxgRender() {
    const list = document.getElementById("lfxg-list");
    list.innerHTML = "";

    lfxgGoals.forEach((g) => {
        const d = document.createElement("div");
        d.className = "lfxg-card";

        const days = g.date
            ? Math.ceil(
                (new Date(g.date) - new Date()) /
                (1000 * 60 * 60 * 24)
            )
            : "No date";

        d.innerHTML = `
         <h3>${g.name}</h3>
         <small>${g.category} | ${days} days left </small>

          <div class="lfxg-progress">

        <div
        class="lfxg-fill"
        style="width:${g.progress}%">
        </div>

        </div>

        <p>${g.progress}% Completed</p>

          
        <div class="lfxg-action">
            <button class="lfxg-complete" onclick="lfxgProgress(${g.id})">+10%</button >
            <button class="lfxg-delete" onclick="lfxgDelete(${g.id})">Delete</button >
        </div>
        `;

        list.appendChild(d);
        lfxgReminder(g);
    });

    lfxgChartUpdate();
    document.getElementById("lfxg-xp").innerText = lfxgXP;
    document.getElementById("lfxg-level").innerText =
        Math.floor(lfxgXP / 100) + 1;

}


function lfxgProgress(id) {
    lfxgGoals = lfxgGoals.map((g) => {
        if (g.id === id) {
            g.progress = Math.min(g.progress + 10, 100);
            if(g.progress < 100){

            g.progress=Math.min(g.progress+10,100);

            lfxgUpdateXP(10);

            }
        }
        return g;
    });
    lfxgSave();
    lfxgRender();
}

function lfxgDelete(id) {
    if(confirm("Delete this goal?")){

    lfxgGoals=lfxgGoals.filter(g=>g.id!==id);

    lfxgSave();

    lfxgRender();

    }

}



function lfxgReminder(g){

    if(!("Notification" in window)) return;

    if(Notification.permission !== "granted") return;

    const today = new Date().toISOString().split("T")[0];

    if(g.date === today){

        new Notification("Reminder: " + g.name);

    }

}


function lfxgChartUpdate() {
    const labels = lfxgGoals.map((g) => g.name);
    const data = lfxgGoals.map(g => g.progress);

    if (lfxgChart) lfxgChart.destroy();

    lfxgChart = new Chart(document.getElementById("lfxg-chart"), {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label: "Progress %",
                    data: data,
                    fill:true,

                    borderWidth:3,

                    pointRadius:5,
                    tension: 0.4,
                }
            ],

        },
        options: { responsive: true, maintainAspectRatio: false },

    });
}


document.addEventListener("DOMContentLoaded",()=>{

lfxgRender();

});
